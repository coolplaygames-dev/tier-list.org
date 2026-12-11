import { KEYWORDS, ALIAS_TO_SLUG, KEYWORD_BY_SLUG } from "../data/keywords.js";
import { PAGE_REDIRECTS } from "../data/curation.js";
import { canonicalTerm, displayNameFromTerm, normaliseTerm, shouldInclude, slugFromTerm } from "../lib/terms.js";
import { parseItems } from "../lib/validate.js";

const PUBLIC_COLUMNS =
  "id, slug, term, display_name, category, status, source, window, trend_score, previous_score, first_seen_at, last_seen_at, approved_at, reviewed_at, items_json, note";

export async function listByStatus(db, status, { limit = 200 } = {}) {
  return (
    await db
      .prepare(
        `SELECT ${PUBLIC_COLUMNS} FROM keywords WHERE status = ?
          ORDER BY trend_score DESC, last_seen_at DESC LIMIT ?`,
      )
      .bind(status, limit)
      .all()
  ).results;
}

export async function listApproved(db, { limit = 500 } = {}) {
  return listByStatus(db, "approved", { limit });
}

export async function findBySlug(db, slug) {
  return db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM keywords WHERE slug = ?`).bind(slug).first();
}

export async function findById(db, id) {
  return db.prepare(`SELECT ${PUBLIC_COLUMNS} FROM keywords WHERE id = ?`).bind(id).first();
}

export async function counts(db) {
  const rows = (
    await db.prepare("SELECT status, COUNT(*) AS n FROM keywords GROUP BY status").all()
  ).results;
  const result = { pending: 0, approved: 0, rejected: 0, total: 0 };
  for (const row of rows) {
    result[row.status] = Number(row.n);
    result.total += Number(row.n);
  }
  return result;
}

export async function approve(db, id, now = new Date().toISOString()) {
  await db
    .prepare(
      "UPDATE keywords SET status = 'approved', approved_at = COALESCE(approved_at, ?), reviewed_at = ? WHERE id = ?",
    )
    .bind(now, now, id)
    .run();
}

export async function reject(db, id, note, now = new Date().toISOString()) {
  await db
    .prepare("UPDATE keywords SET status = 'rejected', reviewed_at = ?, note = ? WHERE id = ?")
    .bind(now, note || null, id)
    .run();
}

export async function restore(db, id, now = new Date().toISOString()) {
  await db
    .prepare("UPDATE keywords SET status = 'pending', reviewed_at = ? WHERE id = ?")
    .bind(now, id)
    .run();
}

export async function updateReview(db, id, { displayName, category, items, note }, now = new Date().toISOString()) {
  const parsed = parseItems(items);
  await db
    .prepare(
      `UPDATE keywords
          SET display_name = COALESCE(?, display_name),
              category = COALESCE(?, category),
              items_json = ?,
              note = ?,
              reviewed_at = ?
        WHERE id = ?`,
    )
    .bind(displayName || null, category || null, JSON.stringify(parsed), note || null, now, id)
    .run();
}

export function itemsFor(row) {
  if (row?.items_json) {
    try {
      const parsed = JSON.parse(row.items_json);
      if (Array.isArray(parsed)) {
        return parsed
          .map((entry) => (typeof entry === "string" ? { name: entry } : entry))
          .filter((entry) => entry && entry.name);
      }
    } catch {
      // A malformed editorial list is treated as empty rather than crashing a
      // public page. The admin UI still shows the raw value so it can be fixed.
    }
  }
  return [];
}

// Ingest: fold aliases into one row, never resurrect a rejected term, and keep
// the observed score plus the previous one so /trending can show a delta.
export async function ingestObservation(
  db,
  { term, score, window, source, observedAt, autoPublish = false },
) {
  const cleaned = canonicalTerm(term);
  if (!shouldInclude(cleaned)) return { action: "skipped" };

  const curatedSlug = ALIAS_TO_SLUG.get(cleaned) || PAGE_REDIRECTS[slugFromTerm(cleaned)] || null;
  let row = curatedSlug ? await findBySlug(db, curatedSlug) : null;
  if (!row) {
    row = await db
      .prepare("SELECT id, slug, status, window FROM keywords WHERE term = ? COLLATE NOCASE")
      .bind(cleaned)
      .first();
  }

  if (row) {
    // keywords.trend_score is the default (7-day) score used on cards and the
    // home page. Other windows live in trend_observations only; overwriting the
    // card score with a 30-day value would make the default queue inconsistent.
    const primary = window === "now 7-d" || !row.window;
    const update = db
      .prepare(
        `UPDATE keywords
            SET previous_score = CASE WHEN ? THEN trend_score ELSE previous_score END,
                trend_score = CASE WHEN ? THEN ? ELSE trend_score END,
                window = CASE WHEN ? THEN ? ELSE window END,
                last_seen_at = MAX(last_seen_at, ?)
          WHERE id = ? AND NOT EXISTS (
            SELECT 1 FROM trend_observations WHERE keyword_id = ? AND window = ? AND observed_at >= ?
          )`,
      )
      .bind(primary ? 1 : 0, primary ? 1 : 0, Number(score) || 0, primary ? 1 : 0, window, observedAt, row.id, row.id, window, observedAt);
    const observation = db
      .prepare(
        `INSERT INTO trend_observations (keyword_id, window, score, observed_at)
         SELECT ?, ?, ?, ? WHERE NOT EXISTS (
           SELECT 1 FROM trend_observations WHERE keyword_id = ? AND window = ? AND observed_at >= ?
         )`,
      )
      .bind(row.id, window, Number(score) || 0, observedAt, row.id, window, observedAt);
    // D1 batches are atomic: a replay cannot reset previous_score or append the
    // same cached observation twice, including concurrent collector retries.
    const results = await db.batch([update, observation]);
    if (!results[1].meta?.changes) return { action: "skipped", id: row.id };
    if (row.status === "pending" && autoPublish && KEYWORD_BY_SLUG.has(row.slug)) {
      await approve(db, row.id, observedAt);
      return { action: "approved", id: row.id };
    }
    return { action: "updated", id: row.id };
  }

  const slug = curatedSlug || (await uniqueSlug(db, slugFromTerm(cleaned) || "tier-list"));
  const displayName = displayNameFromTerm(cleaned);
  // Only a curated page may publish itself. A brand-new Trends term waits in
  // the admin queue; auto-approving it would recreate approved-empty pages on
  // every daily ingest run and undo the curation pass.
  const approved = Boolean(autoPublish) && KEYWORD_BY_SLUG.has(slug);
  const insert = await db
    .prepare(
      `INSERT INTO keywords
         (slug, term, display_name, category, status, source, window, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      slug,
      cleaned,
      displayName,
      guessCategory(cleaned),
      approved ? "approved" : "pending",
      source,
      window,
      Number(score) || 0,
      observedAt,
      observedAt,
      approved ? observedAt : null,
      approved ? observedAt : null,
    )
    .run();
  const id = insert.meta?.last_row_id;
  if (id) {
    await db
      .prepare(
        "INSERT INTO trend_observations (keyword_id, window, score, observed_at) VALUES (?, ?, ?, ?)",
      )
      .bind(id, window, Number(score) || 0, observedAt)
      .run();
  }
  return { action: "inserted", id };
}

export async function uniqueSlug(db, base) {
  let candidate = base;
  for (let index = 2; index < 50; index += 1) {
    const existing = await findBySlug(db, candidate);
    if (!existing) return candidate;
    candidate = `${base}-${index}`;
  }
  return `${base}-${Date.now().toString(36)}`;
}

export async function trending(db, { window, limit = 30 } = {}) {
  if (window) {
    // Each window is normalised by Google separately, so a keyword's score must
    // come from that window's latest observation. Reading keywords.trend_score
    // would mix a 30-day score into a one-hour view.
    return (
      await db
        .prepare(
          `SELECT k.id, k.slug, k.term, k.display_name, k.category, k.status, k.source,
                  k.first_seen_at, k.last_seen_at, k.approved_at, k.reviewed_at,
                  k.items_json, k.note,
                  o.score AS trend_score,
                  (SELECT p.score FROM trend_observations p
                    WHERE p.keyword_id = k.id AND p.window = ?
                    ORDER BY p.id DESC LIMIT 1 OFFSET 1) AS previous_score
             FROM keywords k
             JOIN trend_observations o ON o.id = (
               SELECT MAX(id) FROM trend_observations
                WHERE keyword_id = k.id AND window = ?
             )
            WHERE k.status IN ('approved', 'pending')
            ORDER BY o.score DESC, o.id DESC LIMIT ?`,
        )
        .bind(window, window, limit)
        .all()
    ).results;
  }
  return (
    await db
      .prepare(
        `SELECT id, slug, term, display_name, category, status, source, window,
                trend_score, previous_score, first_seen_at, last_seen_at,
                approved_at, reviewed_at, items_json, note
           FROM keywords
          WHERE status IN ('approved', 'pending')
          ORDER BY trend_score DESC, last_seen_at DESC LIMIT ?`,
      )
      .bind(limit)
      .all()
  ).results;
}

export async function recentlyApproved(db, limit = 8) {
  return (
    await db
      .prepare(
        `SELECT ${PUBLIC_COLUMNS} FROM keywords
          WHERE status = 'approved'
          ORDER BY COALESCE(approved_at, last_seen_at) DESC LIMIT ?`,
      )
      .bind(limit)
      .all()
  ).results;
}

// Seeding is idempotent: a row is only rewritten when its name or category
// actually changed. sitemap lastmod is read from reviewed_at, so a seed that
// stamped every row would make all 148 boards claim to have changed on each
// run and leave Google with no usable recrawl priority.
const SEED_SQL = `INSERT INTO keywords
     (slug, term, display_name, category, status, source, trend_score, first_seen_at, last_seen_at, approved_at, reviewed_at)
   VALUES (?, ?, ?, ?, 'approved', 'editorial', ?, ?, ?, ?, ?)
   ON CONFLICT(slug) DO UPDATE SET
     display_name = excluded.display_name,
     category = excluded.category,
     source = 'editorial',
     reviewed_at = excluded.reviewed_at
   WHERE keywords.display_name IS NOT excluded.display_name
      OR keywords.category IS NOT excluded.category
      OR keywords.source IS NOT 'editorial'`;

// No caller reached this before 2026-10-27: it referenced normaliseTerm without
// importing it, so every call threw ReferenceError.
export async function seedCurated(db, now = new Date().toISOString()) {
  let inserted = 0;
  for (const keyword of KEYWORDS) {
    const result = await db
      .prepare(SEED_SQL)
      .bind(
        keyword.slug,
        normaliseTerm(keyword.term),
        keyword.name,
        keyword.category,
        Number(keyword.score) || 0,
        now,
        now,
        now,
        now,
      )
      .run();
    inserted += Number(result.meta?.changes || 0);
  }
  return inserted;
}

export async function appendPageUpdate(db, keywordId, note, now = new Date().toISOString()) {
  await db
    .prepare("INSERT INTO page_updates (keyword_id, note, created_at) VALUES (?, ?, ?)")
    .bind(keywordId, note, now)
    .run();
}

export async function pageUpdates(db, keywordId, limit = 6) {
  return (
    await db
      .prepare(
        "SELECT note, created_at FROM page_updates WHERE keyword_id = ? ORDER BY id DESC LIMIT ?",
      )
      .bind(keywordId, limit)
      .all()
  ).results;
}

function guessCategory(term) {
  // Roblox / gacha-game names often contain "anime". They are games, not
  // anime series; the series category must only catch actual shows.
  if (/\b(adventures|vanguards|dimensions|simulator|defense|roblox|rpg|survivor|pokebonk|sols rng|fortress saga|clover)\b/.test(term)) return "gaming";
  if (/\b(anime|manga|jujutsu|naruto|one piece|blue lock)\b/.test(term)) return "anime-manga";
  if (/\b(movie|film|tv|series|mcu|marvel|horror|christmas)\b/.test(term)) return "movies-tv";
  if (/\b(kpop|rap|album|song|music|artist)\b/.test(term)) return "music";
  if (/\b(food|pizza|burger|fast food|snack|drink)\b/.test(term)) return "food-drink";
  if (/\b(nba|nfl|football|soccer|sport|league)\b/.test(term)) return "sports";
  if (/\b(language|programming|code|coding|ai|tool)\b/.test(term)) return "tech";
  if (/\b(meme|brainrot|internet)\b/.test(term)) return "internet";
  return "gaming";
}
