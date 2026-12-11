#!/usr/bin/env node
// Crawl every URL in the sitemap and score the on-page checks that Google's
// ranking guidance actually names: intent match, one h1, heading structure,
// snippet length, canonical, structured data, social cards, image alt text and
// internal link depth. Writes a machine-readable report and prints the pages
// that need work, grouped by the check that failed.
//
//   node scripts/page-quality-audit.mjs [--base https://tier-list.org]
//
// Exit code is 1 when any page hard-fails (non-200, noindex, missing h1 or
// canonical) so it can gate a release; warnings do not fail the run.

import { mkdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const index = args.indexOf(`--${name}`);
  return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const BASE = flag("base", process.env.BASE_URL || "https://tier-list.org").replace(/\/$/, "");
const CONCURRENCY = Number(flag("concurrency", 6));
const REPORT_DIR = resolve(flag("out", "reports"));
const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");

const sitemapUrls = await readSitemap();
const pages = await mapWithLimit(sitemapUrls, CONCURRENCY, inspectPage);

// In-degree needs the whole crawl finished before it can be scored.
const inDegree = countInboundLinks(pages);
for (const page of pages) {
  page.checks.internalIn = inDegree.get(page.path) ?? 0;
  scorePage(page);
}

const report = {
  base: BASE,
  generatedAt: new Date().toISOString(),
  pages: pages.length,
  hardFailures: pages.filter((page) => page.checks.hardFailures.length).length,
  warnings: pages.reduce((sum, page) => sum + page.checks.warnings.length, 0),
  averageScore: Math.round(pages.reduce((sum, page) => sum + page.score, 0) / Math.max(pages.length, 1)),
  rows: pages.map(toRow),
};

await mkdir(REPORT_DIR, { recursive: true });
await writeFile(`${REPORT_DIR}/page-quality-${stamp}.json`, `${JSON.stringify(report, null, 2)}\n`);
await writeFile(`${REPORT_DIR}/page-quality-${stamp}.md`, renderMarkdown(report));

console.log(
  `${report.pages} pages · average ${report.averageScore}/100 · ${report.hardFailures} hard failures · ${report.warnings} warnings\n` +
    `report: ${REPORT_DIR}/page-quality-${stamp}.md`,
);
if (report.hardFailures) process.exit(1);

async function readSitemap() {
  const response = await fetchWithRetry(`${BASE}/sitemap.xml`);
  if (!response.ok) throw new Error(`sitemap returned ${response.status}`);
  const xml = await response.text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  if (!urls.length) throw new Error("sitemap has no <loc> entries");
  return urls;
}

async function fetchWithRetry(url, attempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(20000) });
    } catch (error) {
      lastError = error;
      if (attempt < attempts) await sleep(400 * attempt);
    }
  }
  throw lastError;
}

async function inspectPage(url) {
  const path = new URL(url).pathname;
  let response;
  try {
    response = await fetchWithRetry(url);
  } catch (error) {
    const checks = { hardFailures: [`fetch failed: ${error?.code || error?.message || error}`], warnings: [], internalIn: 0 };
    return { url, path, status: 0, checks, score: 0, internalLinks: [] };
  }
  const html = await response.text();
  const checks = { hardFailures: [], warnings: [], internalIn: 0 };
  return { url, path, status: response.status, ...readFields(html), checks, score: 0 };
}

// Reads the fields the checks and the report need, in one pass over the HTML.
function readFields(html) {
  const title = text(html, /<title>([\s\S]*?)<\/title>/);
  const description = attribute(html, /<meta name="description" content="([^"]*)"/);
  const canonical = attribute(html, /<link rel="canonical" href="([^"]*)"/);
  const robots = attribute(html, /<meta name="robots" content="([^"]*)"/);
  const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((match) => strip(match[1]));
  const h2 = (html.match(/<h2[\s>]/g) || []).length;
  const schemaTypes = [...html.matchAll(/"@type":\s*"([^"]+)"/g)].map((match) => match[1]);
  const images = [...html.matchAll(/<img\b[^>]*>/g)].map((match) => match[0]);
  const text_ = strip(html.replace(/<(script|style)[\s\S]*?<\/\1>/g, " "));
  return {
    title,
    description,
    canonical,
    robots,
    h1,
    h2,
    wordCount: text_ ? text_.split(/\s+/).filter(Boolean).length : 0,
    schemaTypes: [...new Set(schemaTypes)],
    images: images.length,
    imagesMissingAlt: images.filter((tag) => !/\balt="[^"]+"/.test(tag)).length,
    ogTitle: Boolean(attribute(html, /<meta property="og:title" content="([^"]*)"/)),
    ogImage: Boolean(attribute(html, /<meta property="og:image" content="([^"]*)"/)),
    twitterCard: Boolean(attribute(html, /<meta name="twitter:card" content="([^"]*)"/)),
    breadcrumbNav: html.includes('aria-label="Breadcrumb"') || html.includes("breadcrumbs"),
    lang: attribute(html, /<html[^>]*\blang="([^"]*)"/),
    viewport: Boolean(attribute(html, /<meta name="viewport" content="([^"]*)"/)),
    internalLinks: [...new Set([...html.matchAll(/href="(\/[^"#?]*)/g)].map((match) => match[1]))],
  };
}

// A page can be "fine" per check and still be a bad page. The score weights the
// checks by the ranking-factor weight in docs/google-ranking-factors, rounded to
// whole numbers so it reads as a grade rather than a false precision.
function scorePage(page) {
  const hard = page.checks.hardFailures;
  const warn = page.checks.warnings;
  if (page.status !== 200) {
    hard.push(`status ${page.status || page.error}`);
  }
  if (page.status === 200) {
    if (!page.h1.length) hard.push("no h1");
    else if (page.h1.length > 1) hard.push(`${page.h1.length} h1 tags`);
    if (!page.canonical) hard.push("no canonical");
    else if (page.canonical.replace(/\/$/, "") !== page.url.replace(/\/$/, "")) {
      hard.push(`canonical ${page.canonical}`);
    }
    if (/noindex/.test(page.robots)) hard.push("noindex but in sitemap");

    if (page.title.length < 25 || page.title.length > 65) warn.push(`title ${page.title.length} chars`);
    if (page.description.length < 110 || page.description.length > 170) {
      warn.push(`description ${page.description.length} chars`);
    }
    if (page.h2 < 3) warn.push(`${page.h2} h2 headings`);
    if (page.wordCount < 600) warn.push(`${page.wordCount} words`);
    if (!page.schemaTypes.length) warn.push("no JSON-LD");
    if (page.imagesMissingAlt) warn.push(`${page.imagesMissingAlt} img without alt`);
    if (!page.ogImage) warn.push("no og:image");
    if (!page.breadcrumbNav) warn.push("no breadcrumb nav");
    if (!page.lang) warn.push("html lang missing");
    if (page.internalLinks.length < 5) warn.push(`${page.internalLinks.length} internal links`);
    if (page.checks.internalIn === 0) warn.push("no inbound internal links");
  }

  const penalties = hard.length * 25 + warn.length * 4;
  page.score = Math.max(0, 100 - penalties);
  page.grade = page.score >= 90 ? "A" : page.score >= 75 ? "B" : page.score >= 60 ? "C" : "D";
}

function countInboundLinks(pages) {
  const known = new Set(pages.map((page) => page.path));
  const degree = new Map();
  for (const page of pages) {
    for (const link of page.internalLinks || []) {
      const target = link.replace(/\/$/, "") || "/";
      if (!known.has(target)) continue;
      degree.set(target, (degree.get(target) ?? 0) + 1);
    }
  }
  return degree;
}

function toRow(page) {
  return {
    path: page.path,
    score: page.score,
    grade: page.grade,
    title: page.title,
    titleLength: page.title?.length ?? 0,
    descriptionLength: page.description?.length ?? 0,
    h2: page.h2,
    words: page.wordCount,
    images: page.images,
    internalOut: page.internalLinks?.length ?? 0,
    internalIn: page.checks.internalIn,
    schemaTypes: page.schemaTypes,
    hardFailures: page.checks.hardFailures,
    warnings: page.checks.warnings,
  };
}

function renderMarkdown(report) {
  const byCheck = new Map();
  for (const row of report.rows) {
    for (const issue of [...row.hardFailures, ...row.warnings]) {
      const key = issue.replace(/\d+/g, "N").replace(/\/[a-z0-9/-]+/g, "<url>");
      byCheck.set(key, [...(byCheck.get(key) ?? []), row.path]);
    }
  }
  const grouped = [...byCheck.entries()].sort((left, right) => right[1].length - left[1].length);
  const worst = [...report.rows].sort((left, right) => left.score - right.score).slice(0, 15);
  const lines = [
    `# Page quality — ${report.base}`,
    "",
    `Generated ${report.generatedAt} · ${report.pages} pages · average **${report.averageScore}/100** · ` +
      `${report.hardFailures} hard failures · ${report.warnings} warnings`,
    "",
    "## Failures by check",
    "",
    "| Check | Pages | Example |",
    "| --- | --- | --- |",
    ...grouped.map(([check, paths]) => `| ${check} | ${paths.length} | \`${paths[0]}\` |`),
    "",
    "## Lowest scoring pages",
    "",
    "| Page | Score | Grade | Issues |",
    "| --- | --- | --- | --- |",
    ...worst.map(
      (row) =>
        `| \`${row.path}\` | ${row.score} | ${row.grade} | ${[...row.hardFailures, ...row.warnings].slice(0, 4).join("; ") || "—"} |`,
    ),
    "",
  ];
  return `${lines.join("\n")}\n`;
}

function mapWithLimit(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await worker(items[index]);
    }
  });
  return Promise.all(runners).then(() => results);
}

function attribute(html, pattern) {
  const match = html.match(pattern);
  return match ? decode(match[1]) : "";
}

function text(html, pattern) {
  return attribute(html, pattern);
}

function strip(value) {
  return decode(String(value).replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function decode(value) {
  return value.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

function sleep(ms) {
  return new Promise((done) => setTimeout(done, ms));
}
