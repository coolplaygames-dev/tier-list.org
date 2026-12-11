#!/usr/bin/env node
// Automated checks cannot attest that a human watched a show or played a game.
// Report the whole catalogue; fail new/changed high-risk content closed. Never
// unpublish legacy pages as a side effect of running this read-only audit.
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { posix, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { KEYWORDS, rosterOf } from "../src/data/keywords.js";

const ROOT = fileURLToPath(new URL("../", import.meta.url));
const normalize = (value) => String(value || "").normalize("NFKC").trim().toLowerCase();

export function contentFingerprint(page) {
  const fields = ["slug", "name", "category", "about", "angle", "roster", "sources", "faqs", "seoTitle", "seoDescription", "contentUpdatedAt"];
  return createHash("sha256").update(JSON.stringify(Object.fromEntries(fields.map((key) => [key, page[key] ?? null])))).digest("hex");
}

export function validHumanReview(review, hash, now = Date.now()) {
  const date = Date.parse(review?.reviewedAt);
  return Boolean(review?.status === "approved" && review.actorType === "human"
    && typeof review.reviewer === "string" && review.reviewer.trim().length >= 2
    && !/^(ai|agent|bot|codex|claude|chatgpt|unknown)$/i.test(review.reviewer.trim())
    && typeof review.evidence === "string" && review.evidence.trim().length >= 10
    && review.contentHash === hash && Number.isFinite(date) && date <= now);
}

export function inspectContent(page, previous, review, { now = Date.now() } = {}) {
  const fingerprint = contentFingerprint(page);
  const changed = !previous || contentFingerprint(previous) !== fingerprint;
  const roster = rosterOf(page);
  const previousRoster = previous ? rosterOf(previous) : [];
  const previousNames = new Set(previousRoster.map((item) => normalize(item.name)));
  const previousRanks = new Map(previousRoster.map((item) => [normalize(item.name), item.starter || null]));
  const findings = [];
  const add = (code, message, blocking = true) => findings.push({ code, message, blocking: changed && blocking });
  if (roster.length < 10) add("short-roster", "Fewer than ten named items; not eligible for an indexed public board.");
  if (new Set(roster.map((item) => normalize(item.name))).size !== roster.length) add("duplicate-name", "Duplicate roster names need disambiguation.");
  if (roster.some((item) => !item.name?.trim())) add("empty-name", "An item has no name.");
  const newNames = roster.filter((item) => !previousNames.has(normalize(item.name))).map((item) => item.name);
  const newRanks = roster.filter((item) => item.starter && previousRanks.get(normalize(item.name)) !== item.starter).map((item) => item.name);
  const requiresHumanReview = !previous || newNames.length > 0 || newRanks.length > 0;
  const contentDate = Math.max(0, ...[page.contentUpdatedAt, ...(page.sources || []).map((source) => source.checkedAt)].map((value) => Date.parse(value) || 0));
  const reviewed = validHumanReview(review, fingerprint, now) && Date.parse(review.reviewedAt) >= contentDate;
  if (changed && requiresHumanReview && !reviewed) add("human-review-required", "New topics, roster additions or new tier assignments need a named human review bound to this content hash.");
  if (review?.status === "approved" && !reviewed) add("invalid-review", "The claimed review is missing evidence, stale, future-dated or belongs to another content hash.");
  if (!page.sources?.length) add("missing-source", "No public roster source is recorded.");
  for (const source of page.sources || []) {
    let url;
    try { url = new URL(source.url); } catch { /* Report below. */ }
    if (!url || url.protocol !== "https:" || url.username || url.password) add("invalid-source-url", "A source needs a credential-free HTTPS URL.");
    const date = Date.parse(source.checkedAt);
    if (!Number.isFinite(date) || date > now) add("invalid-source-date", "Source check date is missing, invalid or in the future.");
    else if (now - date > 90 * 86400000) add("stale-source", "Source check is more than 90 days old; recheck versions and names.", false);
  }
  const copy = [page.about, page.angle, ...(page.faqs || []).flat(), ...roster.map((item) => item.detail)].filter(Boolean).join("\n");
  if (/licensed cast|official strongest|guaranteed (?:win|best)|verified win rate/i.test(copy)) add("unsupported-authority", "Authority, licensing or measured-performance claim requires explicit evidence and editorial correction.");
  if (!["gaming", "tabletop-tcg"].includes(page.category) && /next run lasts longer|next match|damage numbers|DPS|cooldowns/i.test(copy)) add("wrong-context", "Game-mechanics copy appears on a non-game subject.");
  if (roster.some((item) => item.starter && !item.detail)) add("rank-without-reason", "Some starting tiers have no per-item explanation; retain as a legacy warning until individually reviewed.", Boolean(newRanks.length));
  return { slug: page.slug, fingerprint, changed, rosterCount: roster.length, rankedCount: roster.filter((item) => item.starter).length, newNames, newRanks, requiresHumanReview, humanReview: reviewed ? { status: "approved", reviewer: review.reviewer, reviewedAt: review.reviewedAt, evidence: review.evidence } : { status: "pending" }, findings, allowed: !findings.some((finding) => finding.blocking) };
}

// Read the exact base revision, including imported rosters. Looking only at a
// changed expansion filename would flag every unrelated page in that file.
export async function keywordsAtRevision(revision) {
  const sha = execFileSync("git", ["rev-parse", "--verify", `${revision}^{commit}`], { cwd: ROOT, encoding: "utf8" }).trim();
  const cache = new Map();
  function moduleUrl(file) {
    if (cache.has(file)) return cache.get(file);
    if (!file.startsWith("src/") || !file.endsWith(".js")) throw new Error(`Unsupported content import: ${file}`);
    let source = execFileSync("git", ["show", `${sha}:${file}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 8 * 1024 * 1024 });
    for (const match of [...source.matchAll(/\bfrom\s+["'](\.[^"']+)["']/g)]) {
      const dependency = posix.normalize(posix.join(posix.dirname(file), match[1]));
      source = source.replace(match[0], `from "${moduleUrl(dependency)}"`);
    }
    const url = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`;
    cache.set(file, url);
    return url;
  }
  return { sha, keywords: (await import(moduleUrl("src/data/keywords.js"))).KEYWORDS };
}

async function sourceAvailability(url) {
  let status = 0, errorCode = null;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(15000), redirect: "follow" });
      status = response.status;
      await response.body?.cancel();
      errorCode = null;
      if (status < 500 && status !== 429) break;
    } catch (error) {
      errorCode = error.cause?.code || error.code || error.name || "network-error";
    }
    if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 400));
  }
  return { url, status, errorCode, checkedAt: new Date().toISOString() };
}

async function main() {
  const args = process.argv.slice(2);
  const arg = (key, fallback) => args.includes(key) ? args[args.indexOf(key) + 1] : fallback;
  const base = await keywordsAtRevision(arg("--base", "origin/main"));
  const previous = new Map(base.keywords.map((page) => [page.slug, page]));
  const reviewPath = arg("--reviews", null);
  const reviews = reviewPath ? JSON.parse(await readFile(resolve(reviewPath), "utf8")) : {};
  const rows = KEYWORDS.map((page) => inspectContent(page, previous.get(page.slug), reviews[page.slug]));
  const sources = [];
  if (args.includes("--check-sources")) {
    const urls = [...new Set(KEYWORDS.filter((page) => rows.find((row) => row.slug === page.slug)?.changed).flatMap((page) => (page.sources || []).map((source) => source.url)))];
    for (const url of urls) {
      const observation = await sourceAvailability(url);
      const { status } = observation;
      sources.push(observation);
      if (status < 200 || status >= 300) for (const page of KEYWORDS.filter((page) => page.sources?.some((source) => source.url === url))) {
        const row = rows.find((entry) => entry.slug === page.slug);
        row.findings.push({ code: "source-unavailable", message: `Source returned ${status || "network failure"}; manually reconcile before publishing.`, blocking: row.changed });
        if (row.changed) row.allowed = false;
      }
    }
  }
  const paragraphs = new Map();
  for (const page of KEYWORDS) for (const text of [page.about, page.angle].filter((copy) => copy?.length >= 100)) {
    const key = normalize(text);
    paragraphs.set(key, [...(paragraphs.get(key) || []), page.slug]);
  }
  const duplicateParagraphs = [...paragraphs.values()].filter((slugs) => new Set(slugs).size > 1);
  for (const slugs of duplicateParagraphs) for (const slug of new Set(slugs)) {
    const row = rows.find((entry) => entry.slug === slug);
    row.findings.push({ code: "duplicate-paragraph", message: `An entire paragraph is also used by ${slugs.filter((value) => value !== slug).join(", ")}.`, blocking: row.changed });
    if (row.changed) row.allowed = false;
  }
  const report = { generatedAt: new Date().toISOString(), baseSha: base.sha, pages: rows.length, changed: rows.filter((row) => row.changed).length, blocked: rows.filter((row) => !row.allowed).length, humanReviewed: rows.filter((row) => row.humanReview.status === "approved").length, sourceChecks: sources, duplicateParagraphs, limitations: ["Static checks cannot prove gameplay, character identity, licensing or subjective quality.", "Unchanged legacy findings are reported without unpublishing pages.", "HTTP success verifies availability, not source accuracy. Human approval is never generated by this script."], rows };
  const out = resolve(arg("--out", "artifacts/content-qa"));
  await mkdir(out, { recursive: true });
  await writeFile(`${out}/report.json`, JSON.stringify(report, null, 2) + "\n");
  await writeFile(`${out}/report.md`, `# Content QA\n\n${report.pages} pages; ${report.changed} changed; ${report.blocked} blocked; ${report.humanReviewed} recorded human reviews.\n\n| Page | Changed | Automated gate | Human review | Findings |\n|---|---|---|---|---|\n${rows.map((row) => `| ${row.slug} | ${row.changed} | ${row.allowed ? "PASS" : "BLOCKED"} | ${row.humanReview.status} | ${row.findings.map((finding) => finding.code).join(", ") || "—"} |`).join("\n")}\n\n${report.limitations.join("\n\n")}\n`);
  console.log(JSON.stringify({ pages: report.pages, changed: report.changed, blocked: report.blocked, humanReviewed: report.humanReviewed, report: `${out}/report.json` }));
  process.exitCode = report.blocked ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) main().catch((error) => { console.error(`Content QA blocked: ${error.message}`); process.exitCode = 1; });
