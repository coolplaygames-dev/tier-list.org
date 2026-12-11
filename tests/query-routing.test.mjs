import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { KEYWORD_BY_SLUG } from "../src/data/keywords.js";

// The fixture answers every read with nothing and never throws, so a redirect
// assertion is decided by the routing table alone. Requests that reach a real
// board are not exercised here; roster-collections covers those.
const DB = {
  prepare() {
    return {
      bind() { return this; },
      async first() { return null; },
      async all() { return []; },
      async run() { return { success: true }; },
    };
  },
};
const env = { DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };

async function statusOf(path) {
  const response = await worker.fetch(new Request(`https://tier-list.org${path}`), env, { waitUntil() {} });
  await response.body?.cancel();
  return response;
}

// Query order puts "tier list" last ("hsr tier list"), board order puts it
// first. Both must land on the one canonical board for the subject.
const SHORT_FORMS = {
  lol: "/tier-list/league-of-legends",
  hsr: "/tier-list/honkai-star-rail",
  "star-rail": "/tier-list/honkai-star-rail",
  wuwa: "/tier-list/wuthering-waves",
  zzz: "/tier-list/zenless-zone-zero",
  smash: "/tier-list/smash-ultimate",
  limbus: "/tier-list/limbus-company",
  endfield: "/tier-list/arknights-endfield",
  pokesurvivor: "/tier-list/pokemon-survivor",
  aa: "/tier-list/anime-adventures",
  ror2: "/tier-list/risk-of-rain-2",
  ow: "/tier-list/overwatch-2",
  vanguards: "/tier-list/anime-vanguards",
};

test("a short-form board path redirects to the one canonical board", async () => {
  for (const [short, target] of Object.entries(SHORT_FORMS)) {
    const response = await statusOf(`/tier-list/${short}`);
    assert.equal(response.status, 301, short);
    assert.equal(response.headers.get("location"), target, short);
  }
});

test("a short form never steals a page that actually exists", async () => {
  // "anime" is both a board slug and the short form of "anime tier list".
  for (const slug of ["anime", "fruit", "cheese", "valorant", "tft"]) {
    assert.ok(KEYWORD_BY_SLUG.has(slug), `${slug} must be a real board for this test to mean anything`);
    const response = await statusOf(`/tier-list/${slug}`);
    assert.notEqual(response.status, 301, slug);
  }
});

// "<board> tier list maker" reaches us as "<board>-maker". The board page
// already carries that roster and the editor, so the suffix resolves to the
// board; the query cluster is Breakout in gefei trends_rising (2026-11-05).
const MAKER_FORMS = {
  "hsr-maker": "/tier-list/honkai-star-rail",
  "honkai-star-rail-maker": "/tier-list/honkai-star-rail",
  "honkai-star-rail-tier-list-maker": "/tier-list/honkai-star-rail",
  "wuwa-maker": "/templates/wuwa-tier-list-maker",
  "aion-2-maker": "/aion-2-tier-list-maker",
  "aion-2-tier-list": "/aion-2-tier-list-maker",
  "tier-list-aion-2": "/aion-2-tier-list-maker",
  "wow-forever-maker": "/wow-forever-tier-list-maker",
  "forever-tier-list-maker": "/wow-forever-tier-list-maker",
  "anime-zero-maker": "/anime-zero-tier-list-maker",
  "deadlock-maker": "/deadlock-tier-list-maker",
  "jjk-maker": "/tier-list/jujutsu-kaisen",
  "tekken-8-maker": "/tier-list/tekken-8",
};

test("a maker-suffixed path redirects to the board that owns the roster", async () => {
  for (const [path, target] of Object.entries(MAKER_FORMS)) {
    const response = await statusOf(`/tier-list/${path}`);
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get("location"), target, path);
  }
});

test("a maker suffix never invents a board", async () => {
  // No roster, no redirect: a 301 into a 404 is worse than the honest 404.
  for (const path of ["/tier-list/nba-maker", "/tier-list/strikeborn-maker", "/tier-list/zzzz-maker"]) {
    assert.equal((await statusOf(path)).status, 404, path);
  }
});

test("an unknown short form still 404s instead of guessing", async () => {
  for (const path of ["/tier-list/dps", "/tier-list/zzzz", "/tier-list/tier-list"]) {
    const response = await statusOf(path);
    assert.equal(response.status, 404, path);
  }
});

test("gefei worth query paths and directory searches resolve to published boards or preset makers", async () => {
  const typedQueries = {
    "forever-tier-list": "/tier-list/wow-forever",
    "tier-list-wow-forever": "/tier-list/wow-forever",
    "wow-forever-class-tier-list": "/tier-list/wow-forever",
    "tier-list-anime-zero": "/tier-list/anime-zero",
    "anime-zero-tier-list": "/tier-list/anime-zero",
    "tier-list-deadlock": "/tier-list/deadlock",
    "deadlock-hero-tier-list": "/tier-list/deadlock",
  };
  for (const [slug, target] of Object.entries(typedQueries)) {
    const response = await statusOf(`/tier-list/${slug}`);
    assert.equal(response.status, 301, slug);
    assert.equal(response.headers.get("location"), target, slug);
  }

  const fallbackEnv = {
    DB: { prepare() { throw new Error("Offline database fixture"); } },
    SITE_ORIGIN: "https://tier-list.org",
    FALLBACK_KEYWORDS: "true",
  };
  const searchRes = await worker.fetch(new Request("https://tier-list.org/tier-lists?q=aion+2+tier+list"), fallbackEnv, { waitUntil() {} });
  const searchHtml = await searchRes.text();
  assert.equal(searchRes.status, 200);
  assert.match(searchHtml, /href="\/aion-2-tier-list-maker"/);
});

test("Street Fighter 6 root and board-path aliases 301 to canonical /tier-list/sf6 without cannibalization", async () => {
  for (const path of [
    "/street-fighter-6-tier-list",
    "/street-fighter-6-tier-list/",
    "/tier-list/street-fighter-6-tier-list",
  ]) {
    const response = await statusOf(path);
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get("location"), "/tier-list/sf6", path);
  }
});

test("gaming and anime-manga category hubs render differentiated editorial comparison tables, methodology, and matching FAQPage schema", async () => {
  const fallbackEnv = {
    DB: { prepare() { throw new Error("Offline database fixture"); } },
    SITE_ORIGIN: "https://tier-list.org",
    FALLBACK_KEYWORDS: "true",
  };
  for (const [path, expectedHeading] of [
    ["/tier-lists/gaming", "Key gaming boards side by side"],
    ["/tier-lists/anime-manga", "Highlighted anime &amp; manga boards at a glance"],
  ]) {
    const res = await worker.fetch(new Request(`https://tier-list.org${path}`), fallbackEnv, { waitUntil() {} });
    const html = await res.text();
    assert.equal(res.status, 200, path);
    assert.match(html, /id="category-compare"/, path);
    assert.match(html, /id="category-method"/, path);
    assert.ok(html.includes(expectedHeading), `${path} missing ${expectedHeading}`);
    assert.ok(!html.includes('style="'), `${path} must not emit inline style`);
    const detailsCount = (html.match(/<div class="faq">[\s\S]*?<\/div>\s*<\/div><\/section>/)?.[0].match(/<details>/g) || []).length;
    assert.equal(detailsCount, 5, `${path} expected 5 category-specific FAQ items`);
    assert.match(html, /"@type":"FAQPage"/, path);
  }
});
