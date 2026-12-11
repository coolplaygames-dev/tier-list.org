// The join between D1 (what is published, and its live trend score) and the
// curated file (what a human wrote). D1 owns publication state; the file owns
// editorial copy and rosters. Neither silently overrides the other.

import {
  CATEGORIES,
  CATEGORY_BY_SLUG,
  KEYWORDS,
  KEYWORD_BY_SLUG,
  relatedKeywords,
  rosterOf,
} from "../data/keywords.js";
import { findBySlug, itemsFor, listApproved, pageUpdates } from "../db/keywords.js";
import { requireDb } from "../lib/validate.js";
import { asBoard, itemKey } from "../ui/components.js";

export async function loadPublished(env) {
  let rows;
  try {
    rows = await listApproved(requireDb(env));
  } catch (error) {
    // A deliberately empty table is a valid state: it means nothing is
    // published. Only an unavailable database may fall back, and only when a
    // local dev flag says so. Falling back on an empty result would resurrect
    // rejected pages and defeat the approval gate.
    if (String(env?.FALLBACK_KEYWORDS || "") !== "true") throw error;
    rows = KEYWORDS.map((keyword) => ({
      slug: keyword.slug,
      display_name: keyword.name,
      category: keyword.category,
      status: "approved",
      trend_score: keyword.score,
      reviewed_at: null,
      last_seen_at: null,
      items_json: null,
    }));
  }
  return rows
    .map((row) => hydrate(row))
    .filter((page) => page.status === "approved" && page.roster.length >= MIN_ITEMS);
}

export async function pageForSlug(env, slug, { includePending = false } = {}) {
  const curated = KEYWORD_BY_SLUG.get(slug);
  let row = null;
  try {
    row = await findBySlug(requireDb(env), slug);
  } catch (error) {
    if (String(env?.FALLBACK_KEYWORDS || "") !== "true") throw error;
    row = null;
  }
  if (!row) {
    if (!curated || String(env?.FALLBACK_KEYWORDS || "") !== "true") return null;
    return hydrate({
      slug: curated.slug,
      display_name: curated.name,
      category: curated.category,
      status: "approved",
      trend_score: curated.score,
      reviewed_at: null,
      last_seen_at: null,
      items_json: null,
    });
  }
  if (row.status !== "approved" && !includePending) return null;
  return hydrate(row);
}

export const MIN_ITEMS = 10;

export function canPublish(page) {
  return Boolean(page) && Array.isArray(page.roster) && page.roster.length >= MIN_ITEMS;
}

export async function pageById(env, id) {
  const db = requireDb(env);
  const row = await db
    .prepare(
      "SELECT id, slug, term, display_name, category, status, source, window, trend_score, previous_score, first_seen_at, last_seen_at, approved_at, reviewed_at, items_json, note FROM keywords WHERE id = ?",
    )
    .bind(id)
    .first();
  return row ? hydrate(row) : null;
}

export function sourcesFromNote(note) {
  const text = String(note || "");
  const citation = text.match(/(?:^|\. )Cited from (Wikipedia|Fandom \(CC BY-SA\)|wiki\.gg \(CC BY-SA\))\. (https:\/\/[^\s]+) checked /);
  if (!citation) return [];
  let url;
  try { url = new URL(citation[2]); } catch { return []; }
  const allowed = citation[1] === "Wikipedia"
    ? url.hostname === "en.wikipedia.org"
    : citation[1] === "Fandom (CC BY-SA)"
      ? /^[a-z0-9][a-z0-9-]*\.fandom\.com$/.test(url.hostname)
      : /^[a-z0-9][a-z0-9-]*\.wiki\.gg$/.test(url.hostname);
  if (!allowed || url.username || url.password || !url.pathname.startsWith("/wiki/")) return [];
  const checked = text.match(/checked (\d{4}-\d{2}-\d{2})/);
  const label = citation[1] === "Wikipedia"
    ? "Wikipedia extract"
    : citation[1] === "Fandom (CC BY-SA)"
      ? "Fandom community wiki (CC BY-SA)"
      : "wiki.gg community wiki (CC BY-SA)";
  return [{ label, url: url.href, checkedAt: checked?.[1] || "" }];
}

// Automatic collection, approval and source checks are not a human review.
// This marker is written only by the reviewed-candidate import, with its
// reviewer and evidence retained in the candidate artifact.
export function humanReviewFromNote(note) {
  const match = String(note || "").match(/^Human reviewed (\d{4}-\d{2}-\d{2}(?:T[^ ]+)?) by ([^.\n]{1,80})\. Cited from /);
  const time = match && Date.parse(match[1]);
  if (!match || !Number.isFinite(time) || time > Date.now()) return { status: "pending" };
  return { status: "approved", reviewedAt: match[1], reviewer: match[2] };
}

export function hydrate(row) {
  const curated = KEYWORD_BY_SLUG.get(row.slug) || null;
  const name = row.display_name || curated?.name || titleFromTerm(row.term);
  const category = row.category || curated?.category || "gaming";
  const dbItems = itemsFor(row);
  const roster = dbItems.length ? dbItems : curated ? rosterOf(curated) : [];
  const sources = curated?.sources?.length ? curated.sources : sourcesFromNote(row.note);
  const starters = new Map();
  for (const item of roster) if (item.starter) starters.set(item.name, item.starter);
  const board = asBoard(roster, starters);
  const page = {
    id: row.id || null,
    slug: row.slug,
    term: row.term || curated?.term || name,
    name,
    category,
    collection: curated?.collection || null,
    status: row.status,
    score: Number(row.trend_score || curated?.score || 0),
    previousScore: Number(row.previous_score || 0),
    window: row.window || null,
    source: row.source || "editorial",
    firstSeenAt: row.first_seen_at || null,
    lastSeenAt: row.last_seen_at || null,
    // Kept as reviewedAt for the existing sitemap/schema contract; it means
    // content revision, never an independent human-review attestation.
    reviewedAt: (!dbItems.length && curated?.contentUpdatedAt) || (/^roster-skip:/.test(row.note || "") ? null : row.reviewed_at) || null,
    sourceCheckedAt: sources.map((source) => source.checkedAt).filter((date) => date && Number.isFinite(Date.parse(date)) && Date.parse(date) <= Date.now()).sort().at(-1) || null,
    humanReview: humanReviewFromNote(row.note),
    note: row.note || "",
    curated: Boolean(curated),
    about:
      curated?.about ||
      (sources.length
        ? `${name} lists names copied from one cited page. Compare them by your own criterion. Community votes stay separate from that roster.`
        : `${name} has an editable tier-list roster. Compare the named items, choose your own criterion, and share a personal board. Community votes are shown separately.`),
    angle:
      curated?.angle ||
      (sources.length
        ? "Names were copied from the cited page and left unranked. Inclusion is not a ranking, and the source does not endorse this site."
        : "The starter board is deliberately short. It is a starting point for the community vote rather than a claim that one ranking is final."),
    roster,
    board,
    customFaqs: curated?.faqs || [],
    sources,
    seoTitle: !dbItems.length ? curated?.seoTitle : undefined,
    seoDescription: !dbItems.length ? curated?.seoDescription : undefined,
    seoH1: !dbItems.length ? curated?.seoH1 : undefined,
    path: `/tier-list/${row.slug}`,
  };
  page.indexable = page.status === "approved" && page.roster.length >= MIN_ITEMS;
  page.faqs = faqsForPage(page);
  return page;
}

export function faqsForPage(page) {
  const generated = [
    [
      `What is the best ${page.name} tier list?`,
      `There is no single authority. This page separates the starting roster from community votes. Some rosters begin unranked; check the stated scope before treating a board as a recommendation. The maker lets you share your own criteria and choices.`,
    ],
    [
      `How is this ${page.name} tier list ranked?`,
      `${page.angle} A community tier appears after at least three votes on an item. An unranked starting roster does not imply strength, and neither personal boards nor votes are official publisher rankings.`,
    ],
    [
      `How often is the ${page.name} tier list updated?`,
      `Three scheduled checks each day collect related searches from Google Trends and record successful observations. A trend refresh does not review a roster. Source reviews and community votes are shown separately, so search activity is never presented as proof of game strength.`,
    ],
    [
      `Can I make my own ${page.name} tier list?`,
      `Yes. Open the tier list maker, pick this roster or add your own items, drag them into S through F, then share a link or download a PNG. No account is required to export an image.`,
    ],
    [
      "What do S, A, B, C, D and F mean?",
      "S is the top band: the picks you would recommend without hesitation. A is excellent, B is solid, C is average, D is below average, and F is the bottom band. The letters are a convention, not a scientific scale.",
    ],
    [
      `Is this ${page.name} tier list free?`,
      "Yes. Browsing, voting and using the maker are free. There is no paywall on the board and no account wall on the PNG export.",
    ],
    [
      "How do I share a tier list?",
      "Save the board in the maker, then copy the share link. Anyone with the link sees the ranking without needing an account. You can also download a high-resolution PNG for a group chat or social post.",
    ],
    [
      "Why do community votes differ from the starter board?",
      "The page labels editorial choices and community votes separately. A community tier needs at least three recorded votes per item. Votes are limited by network, not verified identity, so shared networks and network changes can affect the result.",
    ],
  ];
  const custom = page.customFaqs.map(([question, answer]) => [question, answer]);
  const seen = new Set();
  return [...custom, ...generated]
    .filter(([question]) => {
      const key = question.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 8);
}

export function pageItems(page) {
  return page.roster.map((item) => ({ ...item, key: itemKey(item.name) }));
}

export function relatedFor(page, published, limit = 8) {
  const source = KEYWORD_BY_SLUG.get(page.slug) || page;
  const publishedBySlug = new Map(published.map((entry) => [entry.slug, entry]));
  const ranked = relatedKeywords(source, KEYWORDS.length)
    .map((candidate) => publishedBySlug.get(candidate.slug))
    .filter(Boolean);
  if (ranked.length >= limit) return ranked.slice(0, limit);
  const seen = new Set([page.slug, ...ranked.map((entry) => entry.slug)]);
  const rest = published.filter((entry) => !seen.has(entry.slug));
  return [...ranked, ...rest].slice(0, limit);
}

export function categoriesWithCounts(published) {
  return CATEGORIES.map((category) => ({
    ...category,
    count: published.filter((page) => page.category === category.slug).length,
    pages: published
      .filter((page) => page.category === category.slug)
      .sort((a, b) => b.score - a.score),
  }));
}

export function categoryBySlug(slug) {
  return CATEGORY_BY_SLUG.get(slug) || null;
}

export async function updatesFor(env, page, limit = 5) {
  if (!page.id) return [];
  try {
    return await pageUpdates(requireDb(env), page.id, limit);
  } catch {
    return [];
  }
}

function titleFromTerm(term) {
  return String(term || "Tier list")
    .replace(/\btier\s*lists?\b/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Tier list";
}
