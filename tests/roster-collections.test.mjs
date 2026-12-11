import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import fs from "node:fs";
import worker from "../src/worker.js";
import { isCuratedBoardSlug } from "../src/seo/index-curation.js";
import { KEYWORD_BY_SLUG, rosterOf } from "../src/data/keywords.js";
import { EXPANSION13_KEYWORDS, SURVIVOR_REGIONS } from "../src/data/expansion13.js";
import { hydrate } from "../src/content/pages.js";

test("the verified game dex is split into nine usable boards, never silently truncated", () => {
  assert.equal(EXPANSION13_KEYWORDS.length, 11);
  assert.equal(SURVIVOR_REGIONS.length, 9);
  const all = SURVIVOR_REGIONS.flatMap((region) => region.roster);
  assert.equal(all.length, 966);
  assert.equal(new Set(all).size, 966);
  for (const keyword of EXPANSION13_KEYWORDS) {
    const roster = rosterOf(keyword);
    assert.ok(roster.length >= 10 && roster.length <= 200, keyword.slug);
    assert.equal(new Set(roster.map((x) => x.name)).size, roster.length);
    assert.ok(roster.every((x) => x.starter === null));
    assert.ok(keyword.sources.length > 0);
    assert.equal(/\p{Script=Han}/u.test(JSON.stringify(keyword)), false);
    assert.ok(hydrate({ slug: keyword.slug, status: "approved" }).indexable);
  }
  assert.equal(rosterOf(KEYWORD_BY_SLUG.get("pokemon-survivor")).length, 29);
  assert.equal(rosterOf(KEYWORD_BY_SLUG.get("pokemon-survivor-moves")).length, 103);
  assert.equal(rosterOf(KEYWORD_BY_SLUG.get("chaos-zero-nightmare")).length, 20);
  assert.equal(rosterOf(KEYWORD_BY_SLUG.get("stella-sora")).length, 29);
});

test("starter and regional pages expose only published collection destinations", async () => {
  const DB = { prepare() { return { bind() { return this; }, async first() { return null; }, async all() { throw new Error("Explicit offline fallback fixture"); }, async run() { return { success: true }; } }; } };
  const env = { DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };
  for (const slug of ["pokemon-survivor", ...EXPANSION13_KEYWORDS.map((x) => x.slug)]) {
    const response = await worker.fetch(new Request(`https://tier-list.org/tier-list/${slug}`), env, { waitUntil() {} });
    assert.equal(response.status, 200, slug);
    const html = await response.text();
    assert.match(html, /data-maker(?:\s|>)/);
    if (isCuratedBoardSlug(slug)) {
      assert.doesNotMatch(html, /name="robots" content="noindex/, slug);
    } else {
      assert.match(html, /name="robots" content="noindex,follow"/, slug);
    }
    if (slug.startsWith("pokemon-survivor")) {
      assert.match(html, /data-roster-collection/);
      assert.ok(html.includes('href="/tier-list/pokemon-survivor-moves"'));
      for (const region of SURVIVOR_REGIONS) {
        if (slug !== `pokemon-survivor-${region.slug}`) assert.ok(html.includes(`href="/tier-list/pokemon-survivor-${region.slug}"`), region.slug);
      }
    }
  }
});

test("new publication migration is idempotent and preserves reviewed, rejected and edited rows", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8"));
    const insert = db.prepare("INSERT INTO keywords (slug,term,display_name,status,source,items_json,first_seen_at,last_seen_at) VALUES (?,?,?,?,?,?,?,?)");
    insert.run("chaos-zero-nightmare", "tier list chaos zero nightmare", "Keep manual title", "pending", "trends-seed", '["Manual entry"]', "2026-01-01", "2026-01-01");
    insert.run("stella-sora", "tier list stella sora", "Stella Sora", "pending", "trends-seed", null, "2026-01-01", "2026-01-01");
    insert.run("pokemon-survivor-kanto", "tier list pokemon survivor kanto", "Rejected Kanto", "rejected", "manual", null, "2026-01-01", "2026-01-01");
    const before = db.prepare("SELECT * FROM keywords WHERE slug IN ('chaos-zero-nightmare','pokemon-survivor-kanto') ORDER BY slug").all();
    const migration = fs.readFileSync(new URL("../migrations/0020_survivor_collections.sql", import.meta.url), "utf8");
    db.exec(migration); db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE slug IN ('chaos-zero-nightmare','pokemon-survivor-kanto') ORDER BY slug").all(), before);
    assert.equal(db.prepare("SELECT status FROM keywords WHERE slug='stella-sora'").get().status, "approved");
    assert.equal(db.prepare("SELECT COUNT(*) AS n FROM keywords").get().n, 11);
  } finally { db.close(); }
});
