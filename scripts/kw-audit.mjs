#!/usr/bin/env node
// Audits curated coverage; --live checks publication, never Google indexing.
// Usage: node scripts/kw-audit.mjs [--live] <batchDir> [<batchDir> ...]
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { canonicalTerm, shouldInclude, slugFromTerm } from "../src/lib/terms.js";
import { KEYWORDS, ALIAS_TO_SLUG, rosterOf } from "../src/data/keywords.js";
import { PAGE_REDIRECTS, RETIRED_PAGES, PENDING_PAGES } from "../src/data/curation.js";

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let q = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (q) {
      if (c === '"') {
        if (text[i + 1] === '"') { cell += '"'; i += 1; } else { q = false; }
      } else cell += c;
    } else if (c === '"') q = true;
    else if (c === ",") { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  if (q) throw new Error("CSV contains an unterminated quoted field");
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

const args = process.argv.slice(2);
const live = args.includes("--live");
const batches = [...new Set(args.filter((arg) => arg !== "--live").map((dir) => path.resolve(dir)))];
if (!batches.length) {
  console.error("usage: kw-audit.mjs <batchDir>...");
  process.exit(2);
}

const terms = new Map();
const inputFiles = [];
function add(raw, { interest = 0, visitors = 0, breakout = false, file, batch }) {
  if (!raw) return;
  const term = canonicalTerm(raw);
  if (!term) return;
  const cur = terms.get(term) || {
    term, slug: slugFromTerm(term), count: 0, interest: 0, visitors: 0,
    breakout: false, raws: new Set(), batches: new Set(), files: new Set(),
  };
  cur.count += 1;
  cur.interest = Math.max(cur.interest, interest);
  cur.visitors = Math.max(cur.visitors, visitors);
  cur.breakout = cur.breakout || breakout;
  cur.raws.add(String(raw).toLowerCase().trim());
  cur.batches.add(batch);
  cur.files.add(path.resolve(file));
  terms.set(term, cur);
}

for (const dir of batches) {
  const batch = path.basename(dir);
  for (const name of fs.readdirSync(dir)) {
    if (!name.endsWith(".csv")) continue;
    const file = path.join(dir, name);
    const text = fs.readFileSync(file, "utf8").replace(/^﻿/, "");
    const rows = parseCsv(text);
    const recognized = /^(searched_with_|relatedQueries|tier list_)/.test(name);
    inputFiles.push({ file: path.resolve(file), batch, recognized, sha256: createHash("sha256").update(text).digest("hex") });
    if (name.startsWith("searched_with_")) {
      for (const r of rows.slice(1)) {
        if (!r[0]) continue;
        const interest = Number(r[1]) || 0;
        const rise = (r[2] || "").toLowerCase();
        add(r[0], { interest, breakout: rise === "breakout", file, batch });
      }
    } else if (name.startsWith("relatedQueries")) {
      for (const r of rows) {
        if (r.length < 2 || !r[0]) continue;
        if (/^(Category|"tier list|TOP|RISING)/i.test(r[0])) continue;
        const label = String(r[1]).trim();
        const breakout = /^breakout$/i.test(label);
        const growth = /^\+?[\d,.]+%$/.test(label);
        const score = /^\d+(?:\.\d+)?$/.test(label) ? Number(label) : 0;
        if (!breakout && !growth && !/^\d+(?:\.\d+)?$/.test(label)) continue;
        add(r[0], { interest: score, breakout, file, batch });
      }
    } else if (name.startsWith("tier list_")) {
      const header = rows[0] || [];
      const iKw = header.findIndex((h) => h.includes("原始关键词"));
      const iHeat = header.findIndex((h) => h.includes("热度数据"));
      const iVis = header.findIndex((h) => h.includes("月访客"));
      if (iKw < 0) throw new Error(`${file}: missing 原始关键词 column`);
      for (const r of rows.slice(1)) {
        if (!r[iKw]) continue;
        const heat = r[iHeat] || "";
        add(r[iKw], {
          visitors: Number(r[iVis]) || 0,
          breakout: /^breakout$/i.test(heat.trim()),
          file, batch,
        });
      }
    }
  }
}

// Pending and retired subjects are decisions, not completed pages. A curated
// source roster can still be pending/rejected in D1, so "curated" is deliberately
// not called "live". Pair this report with a current D1 inventory and sitemap.
const coveredSlugs = new Set(KEYWORDS.filter((keyword) => rosterOf(keyword).length >= 10).map((keyword) => keyword.slug));
// These queries are intentionally excluded from new board ingestion because
// the site's existing tools already answer them. Excluded ingestion is not
// the same thing as missing search coverage.
const STATIC_TARGETS = new Map([
  ["tier list", "/"], ["tier list maker", "/tier-list-maker"],
  ["tier maker", "/tier-list-maker"], ["tier list template", "/templates"],
]);

function resolve(term) {
  if (STATIC_TARGETS.has(term)) return { slug: null, path: STATIC_TARGETS.get(term), how: "existing-tool", covered: true };
  const slug = slugFromTerm(term);
  if (PENDING_PAGES[slug]) return { slug, how: "pending", covered: false };
  if (RETIRED_PAGES[slug]) return { slug, how: "retired", covered: false };
  const viaAlias = ALIAS_TO_SLUG.get(term);
  if (viaAlias && coveredSlugs.has(viaAlias)) return { slug: viaAlias, how: "alias", covered: true };
  if (coveredSlugs.has(slug)) return { slug, how: "slug", covered: true };
  // Exact subject aliases can also arrive without the phrase "tier list".
  // Do not turn codes, release dates or other distinct intents into a board.
  if (!term.startsWith("tier list ") && !/\b(codes?|release date|reroll|builds?)\b/.test(term)) {
    const subjectAlias = ALIAS_TO_SLUG.get(canonicalTerm(`${term} tier list`));
    if (subjectAlias && coveredSlugs.has(subjectAlias)) return { slug: subjectAlias, how: "subject-alias", covered: true };
  }
  const redirect = PAGE_REDIRECTS[slug];
  if (redirect && coveredSlugs.has(redirect)) return { slug: redirect, how: "redirect", covered: true };
  return { slug, how: shouldInclude(term) ? "missing" : "excluded", covered: false };
}

const all = [...terms.values()].sort((a, b) => b.visitors - a.visitors || b.interest - a.interest || b.count - a.count);
for (const t of all) {
  const hit = resolve(t.term);
  t.covered = hit.covered;
  t.target = hit.slug;
  t.path = hit.path || (hit.covered ? `/tier-list/${hit.slug}` : null);
  t.how = hit.how;
  t.status = hit.covered ? "curated" : hit.how;
  t.taskId = hit.covered ? null : `T-KW-${t.status.toUpperCase()}-${hit.slug.toUpperCase()}`;
  t.reason = hit.covered ? "An existing tool or named roster serves this query; publication is checked separately."
    : hit.how === "pending" ? `Verified roster or game-specific evidence is still required: ${PENDING_PAGES[hit.slug]}.`
    : hit.how === "retired" ? RETIRED_PAGES[hit.slug]
    : /\bcodes?\b/.test(t.term) ? "Redeem-code intent requires a maintained, verified code source; a ranking board does not answer it."
    : !shouldInclude(t.term) ? "Navigation, generic or non-ranking intent; do not publish an unrelated roster to claim coverage."
    : "No matching verified roster/tool yet; confirm the exact subject and requested mode before building a page.";
  t.action = hit.covered ? "Maintain this canonical destination and measure real use."
    : hit.how === "retired" ? "Keep the recorded decision; reconsider only when the stated evidence gap is resolved."
    : hit.how === "excluded" ? "Do not create a duplicate or mismatched ranking page; revisit only with distinct supported user demand."
    : "Research the named subject, cite the original source and publish a usable scoped tool when verified.";
}
const publication = new Map();
let liveEvidence = null;
if (live) {
  const origin = new URL(process.env.BASE_URL || "https://tier-list.org").origin;
  const fetchText = async (url) => {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    return { status: response.status, url: response.url, text: await response.text() };
  };
  const sitemap = await fetchText(`${origin}/sitemap.xml`);
  if (sitemap.status !== 200) throw new Error(`Sitemap returned HTTP ${sitemap.status}`);
  const listed = new Set([...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => new URL(match[1]).pathname));
  if (!listed.size) throw new Error("Sitemap contained no URLs; live coverage cannot be established");
  const paths = [...new Set(all.filter((t) => t.covered).map((t) => t.path))];
  let cursor = 0;
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (cursor < paths.length) {
      const pathname = paths[cursor++];
      try {
        const response = await fetchText(origin + pathname);
        const noindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(response.text);
        const canonical = response.text.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)/i)?.[1];
        const canonicalMatches = canonical === origin + pathname;
        publication.set(pathname, { status: response.status, inSitemap: listed.has(pathname), noindex, canonical: canonical || null, canonicalMatches, live: response.status === 200 && listed.has(pathname) && !noindex && canonicalMatches });
      } catch (error) {
        publication.set(pathname, { live: false, error: error.name === "TimeoutError" ? "request_timeout" : "request_failed" });
      }
    }
  }));
  liveEvidence = { checkedAt: new Date().toISOString(), origin, sitemapUrls: listed.size, destinationsChecked: paths.length };
}
const uncovered = all.filter((t) => !t.covered);
const statusCounts = (rows) => Object.fromEntries([...new Set(rows.map((t) => t.status))].sort().map((status) => [status, rows.filter((t) => t.status === status).length]));
const rowOf = (t) => ({ term: t.term, slug: t.slug, covered: t.covered, status: t.status, target: t.target, path: t.path, how: t.how, taskId: t.taskId, reason: t.reason, action: t.action, publication: publication.get(t.path) || null, count: t.count, interest: t.interest, visitors: t.visitors, breakout: t.breakout, batches: [...t.batches], raws: [...t.raws], files: [...t.files] });
const out = {
  evidence: { sourceCoverage: true, livePublication: live ? liveEvidence : "not_checked", googleIndexing: "not_checked" },
  metricNotes: {
    interest: "Relative Google Trends score, not search volume.",
    visitors: "Site traffic estimate from the export, not keyword search volume.",
    count: "Occurrences across overlapping exports, not independent demand.",
  },
  batches: batches.map((b) => path.basename(b)),
  totalCanonical: all.length,
  totalRawQueries: new Set(all.flatMap((t) => [...t.raws])).size,
  coveredKnown: all.length - uncovered.length,
  liveCovered: live ? all.filter((t) => publication.get(t.path)?.live).length : null,
  statusCounts: statusCounts(all),
  inputFiles,
  byBatch: batches.map((dir) => {
    const batch = path.basename(dir);
    const rows = all.filter((t) => t.batches.has(batch));
    return { batch, csvFiles: inputFiles.filter((file) => file.batch === batch).length, canonicalQueries: rows.length, coveredKnown: rows.filter((t) => t.covered).length, liveCovered: live ? rows.filter((t) => publication.get(t.path)?.live).length : null, statusCounts: statusCounts(rows) };
  }),
  uncovered: uncovered.map(rowOf),
  all: all.map(rowOf),
};
console.log(JSON.stringify(out, null, 2));
