const WEIGHT = { S: 5, A: 4, B: 3, C: 2, D: 1, F: 0 };

export async function upsertVote(db, { keywordId, itemKey, tier, voterHash, now }) {
  await db
    .prepare(
      `INSERT INTO votes (keyword_id, item_key, tier, voter_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(keyword_id, item_key, voter_hash)
       DO UPDATE SET tier = excluded.tier, updated_at = excluded.updated_at`,
    )
    .bind(keywordId, itemKey, tier, voterHash, now, now)
    .run();
}

export async function aggregates(db, keywordId) {
  const rows = (
    await db
      .prepare(
        `SELECT item_key, tier, COUNT(*) AS n
           FROM votes WHERE keyword_id = ?
          GROUP BY item_key, tier`,
      )
      .bind(keywordId)
      .all()
  ).results;
  const map = new Map();
  for (const row of rows) {
    const key = row.item_key;
    if (!map.has(key)) map.set(key, { total: 0, tiers: {}, score: 0 });
    const entry = map.get(key);
    const count = Number(row.n);
    entry.tiers[row.tier] = count;
    entry.total += count;
    entry.score += (WEIGHT[row.tier] ?? 0) * count;
  }
  for (const entry of map.values()) {
    entry.average = entry.total ? entry.score / entry.total : null;
    entry.communityTier = entry.total >= 3 ? nearestTier(entry.average) : null;
  }
  return map;
}

export async function voteCount(db, keywordId) {
  const row = await db
    .prepare("SELECT COUNT(*) AS n FROM votes WHERE keyword_id = ?")
    .bind(keywordId)
    .first();
  return Number(row?.n || 0);
}

export async function totalVotes(db) {
  const row = await db.prepare("SELECT COUNT(*) AS n FROM votes").first();
  return Number(row?.n || 0);
}

export function nearestTier(average) {
  if (average == null) return null;
  if (average >= 4.5) return "S";
  if (average >= 3.5) return "A";
  if (average >= 2.5) return "B";
  if (average >= 1.5) return "C";
  if (average >= 0.5) return "D";
  return "F";
}

export function itemKey(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
