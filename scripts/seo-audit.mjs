#!/usr/bin/env node
// Crawl the sitemap and assert the things a search engine checks first:
// one h1, a unique title, a description, a self-canonical, JSON-LD and no
// inline styles that CSP would drop. Also probes each internal link once.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const BASE = (process.env.BASE_URL || "https://tier-list.org").replace(/\/$/, "");

const sitemap = await get(`${BASE}/sitemap.xml`);
if (!sitemap.ok) {
  console.error(`sitemap returned ${sitemap.status}`);
  process.exit(1);
}
const xml = await sitemap.text();
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
if (!urls.length) {
  console.error("sitemap has no URLs");
  process.exit(1);
}

const failures = [];
const internal = new Set();
let checked = 0;

await pool(urls, async (url) => {
  const response = await get(url);
  const body = await response.text();
  checked += 1;
  const path = new URL(url).pathname;
  if (response.status !== 200) fail(path, `status ${response.status}`);
  const title = first(body, /<title>([\s\S]*?)<\/title>/);
  const description = first(body, /<meta name="description" content="([^"]*)"/);
  const canonical = first(body, /<link rel="canonical" href="([^"]*)"/);
  const h1 = (body.match(/<h1[\s>]/g) || []).length;
  const jsonLd = (body.match(/application\/ld\+json/g) || []).length;
  // These are this project's copy budgets, not guaranteed Google snippet
  // limits. Google can rewrite snippets regardless of their character count.
  if (!title || title.length < 18 || title.length > 60) fail(path, `title length ${title?.length || 0}`);
  if (!description || description.length < 120 || description.length > 158) {
    fail(path, `description length ${description?.length || 0}`);
  }
  if (description?.endsWith("…")) fail(path, "description ships a truncation ellipsis");
  if (!canonical) fail(path, "missing canonical");
  else if (canonical.replace(/\/$/, "") !== url.replace(/\/$/, "")) fail(path, `canonical ${canonical}`);
  if (h1 !== 1) fail(path, `${h1} h1 tags`);
  if (jsonLd < 1) fail(path, "no JSON-LD");
  checkProducts(path, body);
  if (body.includes('style="')) fail(path, "inline style attribute");
  for (const href of body.matchAll(/href="(\/[^"#?]*)"/g)) {
    internal.add(href[1]);
  }
});

// Search Console reported /pricing twice in one hour on 2026-10-30, and the
// only one of those that mattered was a Product with no image — Google drops
// the merchant listing outright for that, while the other two are suggestions
// that cannot be answered honestly for a download (no reviews exist yet, and
// nothing ships). So: a Product must carry an image, a single priced offer and
// a stated return policy, and it must never claim a rating.
function checkProducts(path, body) {
  for (const block of body.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    let node;
    try {
      // The layout escapes `<` as <, which JSON.parse undoes on its own.
      node = JSON.parse(block[1]);
    } catch {
      fail(path, "JSON-LD is not valid JSON");
      continue;
    }
    for (const entry of [].concat(node)) {
      if (entry?.["@type"] !== "Product") continue;
      const images = [].concat(entry.image || []);
      if (!images.length) fail(path, "Product without image (merchant listing is dropped)");
      if (images.some((url) => !/^https?:\/\//.test(String(url)))) fail(path, "Product image is not absolute");
      if ("aggregateRating" in entry || "review" in entry) fail(path, "Product claims a rating or review");
      const offers = [].concat(entry.offers || []);
      if (!offers.length) fail(path, "Product without offers");
      for (const offer of offers) {
        if (!(Number(offer.price) > 0)) fail(path, "Product offer without a positive price");
        if (!offer.priceCurrency) fail(path, "Product offer without priceCurrency");
        if (!offer.hasMerchantReturnPolicy) fail(path, "Product offer without a return policy");
      }
    }
  }
}

let links = 0;
await pool([...internal].sort().slice(0, 300), async (path) => {
  if (path.startsWith("/api/") || path.startsWith("/admin") || path.startsWith("/t/")) return;
  const response = await get(`${BASE}${path}`);
  links += 1;
  if (response.status !== 200) fail(path, `internal link ${response.status}`);
});

if (process.env.SEO_REPORT) {
  mkdirSync(dirname(process.env.SEO_REPORT), { recursive: true });
  writeFileSync(process.env.SEO_REPORT, JSON.stringify({ checkedAt: new Date().toISOString(), base: BASE, pages: checked, links, failures }, null, 2) + "\n");
}

if (failures.length) {
  console.error(`FAIL — ${checked} pages, ${links} links\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`PASS — ${checked} pages, ${links} internal links, canonical/title/description/JSON-LD/CSP clean`);

// Bounded concurrency and per-request deadlines keep a stalled origin from
// hanging the entire audit. Network failure remains a failure, never a pass.
async function pool(values, visit) {
  const pending = values.values();
  await Promise.all(Array.from({ length: 4 }, async () => {
    for (const value of pending) await visit(value);
  }));
}

async function get(url) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      return await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
    } catch {
      if (attempt === 0) await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
  return new Response("", { status: 599, statusText: "Network request failed after retry" });
}

function first(text, pattern) {
  const match = text.match(pattern);
  return match ? decodeEntities(match[1]) : "";
}

// Snippet length is measured on the rendered text: "King&#39;s" costs one
// character to a reader, not five to the wire. Counting the escaped form
// would flag a page that fits and hide a page that does not.
function decodeEntities(value) {
  return value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([0-9a-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function fail(path, message) {
  failures.push(`${path} — ${message}`);
}
