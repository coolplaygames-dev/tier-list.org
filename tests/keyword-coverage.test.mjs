import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync, spawnSync } from "node:child_process";
import { DatabaseSync } from "node:sqlite";
import worker from "../src/worker.js";
import { isCuratedBoardSlug } from "../src/seo/index-curation.js";
import { ALIAS_TO_SLUG, KEYWORDS, KEYWORD_BY_SLUG, rosterOf } from "../src/data/keywords.js";
import { EXPANSION11_KEYWORDS } from "../src/data/expansion11.js";
import { EXPANSION14_KEYWORDS } from "../src/data/expansion14.js";
import { EXPANSION15_KEYWORDS } from "../src/data/expansion15.js";
import { EXPANSION16_KEYWORDS } from "../src/data/expansion16.js";
import { EXPANSION17_KEYWORDS } from "../src/data/expansion17.js";
import { EXPANSION18_KEYWORDS } from "../src/data/expansion18.js";
import { EXPANSION19_KEYWORDS } from "../src/data/expansion19.js";
import { EXPANSION20_KEYWORDS } from "../src/data/expansion20.js";
import { EXPANSION21_KEYWORDS } from "../src/data/expansion21.js";
import { EXPANSION23_KEYWORDS } from "../src/data/expansion23.js";
import { EXPANSION24_KEYWORDS } from "../src/data/expansion24.js";
import { PAGE_REDIRECTS, PENDING_PAGES } from "../src/data/curation.js";
import { canonicalTerm } from "../src/lib/terms.js";
import { hydrate, canPublish } from "../src/content/pages.js";

const root = fileURLToPath(new URL("../", import.meta.url));

test("distinct query intents keep their own board or stay pending", () => {
  for (const [query, target] of [
    ["manga tier list", "manga"], ["anime characters tier list", "anime-characters"],
    ["tier list of foods", "food-and-drink"], ["food teir list", "food-and-drink"],
    ["cheese tier list maker", "cheese"], ["blue archive striker tier list", "blue-archive-strikers"],
    ["azur lane submarine tier list", "azur-lane-submarines"], ["poke survivor move tier list", "pokemon-survivor-moves"],
    ["clash of lords 2 tier list", "clash-of-lords-2"], ["anime piece tier list", "anime-piece-fruits"],
    ["dbfz tier list", "dragon-ball-fighterz"], ["raid tier list", "raid-shadow-legends"], ["tierlist arc one piece", "one-piece-arcs"],
    ["tier list arcs one piece", "one-piece-arcs"], ["tier list pokemonsurvivor", "pokemon-survivor"],
    ["pokemon survivor ranking", "pokemon-survivor"], ["elden ring weapon ranking", "elden-ring-weapons"],
    ["smashtierlist", "smash-ultimate"], ["deltarune teir list", "deltarune"],
    ["pokemon champions tier list", "pokemon-champions"],
    ["one piece treasure cruise tier list", "one-piece-treasure-cruise"],
    ["warframe incarnon tier list", "warframe-incarnon-evolutions"],
    ["warframe weapon tier list", "warframe-weapons"],
    ["hearthstone arena tier list", "hearthstone-arena-classes"],
    ["riftbound tier list", "riftbound"], ["nte tier list", "neverness-to-everness-characters"],
    ["tier list anime dimensions", "anime-dimensions"],
    ["monster hunter outlander tier list", "monster-hunter-outlanders"],
    ["mh outlanders tier list", "monster-hunter-outlanders"],
    ["fire emblem fortunes weave tier list", "fortunes-weave"],
    ["dungeon lootr class tier list", "dungeon-lootr"],
    ["slayers 2 clan tier list", "project-slayers-2"],
    ["cookie run crumble tier list", "cookie-run-crumble"],
    // Uncovered trends that the 2026-11-01 content pass turned into boards. The
    // query the audit saw and the slug the page uses are not always the same
    // string, which is what the alias table is for.
    ["anime mysterious tier list", "anime-mysterious"],
    ["anime last stand tier list", "anime-last-stand"],
    ["anime origins tier list", "anime-origins"],
    ["anime expeditions tier list", "anime-expeditions"],
    ["pokemon tcg pocket tier list", "pokemon-tcg-pocket"],
    ["hearthstone battlegrounds tier list", "hearthstone-battlegrounds"],
    ["aram mayhem tier list", "aram-mayhem"],
    ["astd tier list", "all-star-tower-defense"],
    ["project diablo 2 tier list", "pd2-season-14"],
    ["ff resonance tier list", "ff-resonance"],
    // The five subjects the 2026-11-01 pass closed last. Each one names a
    // different game, so no alias may fold them into the same board.
    ["fire emblem tier list", "fire-emblem"],
    ["fire emblem games tier list", "fire-emblem"],
    ["fire emblem heroes tier list", "fire-emblem-heroes"],
    ["feh tier list", "fire-emblem-heroes"],
    ["animal crossing tier list", "animal-crossing"],
    ["acnh villager tier list", "animal-crossing"],
    ["idle heroes tier list", "idle-heroes"],
    ["shindo life tier list", "shindo-life"],
    ["shindo life bloodline tier list", "shindo-life"],
    ["animal crossing villager tier list", "animal-crossing"],
    // The page shipped weeks ago; the query just never resolved to it.
    ["jujutsu kaisen phantom parade tier list", "jjk-phantom-parade"],
    // 2026-11-04: shorthand and word-order variants of boards that already publish.
    ["forever tier list", "wow-forever"],
    ["class tier list wow forever", "wow-forever"],
    ["dps tier list wow forever", "wow-forever"],
    ["healer tier list wow forever", "wow-forever"],
    ["wow forever pve tier list", "wow-forever"],
    ["wow forever leveling tier list", "wow-forever"],
    ["e7 tier list", "epic-seven"],
    ["fe heroes tier list", "fire-emblem-heroes"],
    ["mho tier list", "monster-hunter-outlanders"],
    ["mh outlander tier list", "monster-hunter-outlanders"],
    ["tatari tier list", "clash-of-critters"],
    ["battle cat tier list", "battle-cats"],
    ["genshin meta tier list", "genshin-impact"],
    ["zzz tier list maker", "zenless-zone-zero"],
    ["slayer 2 tier list", "project-slayers-2"],
    ["wow midnight dps tier list", "wow-midnight-dps"],
    ["midnight dps tier list", "wow-midnight-dps"],
    ["dps tier list midnight", "wow-midnight-dps"],
    ["sailor piece clan tier list", "sailor-piece-clan"],
    ["phantom blade weapon tier list", "phantom-blade-zero"],
    ["sword x staff tier list", "sword-x-staff"],
    ["where winds meet tier list", "where-winds-meet"],
  ]) assert.equal(ALIAS_TO_SLUG.get(canonicalTerm(query)), target, query);
  for (const query of [
    // Trade values are a price list, not a power ranking, and the game behind
    // this one ended service in 2021.
    "anime adventures trade tier list", "naruto blazing tier list",
    // The board carries Adventurers, not weapons: folding a weapon query into it
    // would send a reader to a roster that cannot answer them.
    "monster hunter outlanders weapon tier list",
  ]) assert.equal(ALIAS_TO_SLUG.has(canonicalTerm(query)), false, `${query} must not resolve to a different subject`);
  for (const slug of ["anime-adventures-trade"]) {
    assert.equal(PAGE_REDIRECTS[slug], undefined);
    assert.ok(PENDING_PAGES[slug]);
  }
});

test("new rosters are substantial, sourced, English and explicitly unranked", () => {
  assert.equal(EXPANSION11_KEYWORDS.length, 11);
  assert.equal(EXPANSION14_KEYWORDS.length, 28);
  assert.equal(EXPANSION15_KEYWORDS.length, 3);
  assert.equal(EXPANSION16_KEYWORDS.length, 1);
  assert.equal(EXPANSION16_KEYWORDS[0].roster.length, 87);
  assert.equal(EXPANSION17_KEYWORDS.length, 9);
  assert.equal(EXPANSION18_KEYWORDS.length, 8);
  assert.equal(EXPANSION19_KEYWORDS.length, 28);
  assert.equal(EXPANSION20_KEYWORDS.length, 5);
  assert.equal(new Set(KEYWORDS.map((keyword) => keyword.slug)).size, KEYWORDS.length);
  for (const keyword of [
    ...EXPANSION11_KEYWORDS,
    ...EXPANSION14_KEYWORDS,
    ...EXPANSION15_KEYWORDS,
    ...EXPANSION16_KEYWORDS,
    ...EXPANSION17_KEYWORDS,
    ...EXPANSION18_KEYWORDS,
    ...EXPANSION19_KEYWORDS,
    ...EXPANSION20_KEYWORDS,
    ...EXPANSION21_KEYWORDS,
    ...EXPANSION23_KEYWORDS,
    ...EXPANSION24_KEYWORDS,
  ]) {
    const roster = rosterOf(keyword);
    assert.ok(roster.length >= 10, keyword.slug);
    assert.equal(new Set(roster.map((item) => item.name.toLowerCase())).size, roster.length, keyword.slug);
    assert.ok(roster.every((item) => item.name.trim() && item.starter === null), keyword.slug);
    assert.ok(keyword.sources.length > 0, keyword.slug);
    for (const source of keyword.sources) {
      assert.equal(new URL(source.url).protocol, "https:");
      assert.ok(source.label.length > 10);
      assert.match(source.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
    }
    assert.equal(/\p{Script=Han}/u.test(JSON.stringify(keyword)), false);
    assert.ok(canPublish(hydrate({ slug: keyword.slug, status: "approved" })));
    assert.equal(hydrate({ slug: keyword.slug, status: "pending" }).indexable, false);
    assert.equal(hydrate({ slug: keyword.slug, status: "rejected" }).indexable, false);
  }
});

test("the five closed subjects carry the full roster their source prints", () => {
  const size = (slug) => KEYWORD_BY_SLUG.get(slug).roster.length;
  // A main-series table, not a franchise list: remakes and spin-offs stay out.
  assert.equal(size("fire-emblem"), 15);
  // 1,469 wiki unit pages collapse to 706 distinct characters; the board ranks
  // characters, so the alt outfits must not come back as separate entries.
  assert.equal(size("fire-emblem-heroes"), 706);
  assert.equal(size("animal-crossing"), 417);
  assert.equal(size("idle-heroes"), 108);
  assert.equal(size("shindo-life"), 164);
  // Every one of these is bigger than the old 240-item save cap, which is why
  // the cap moved. If a future edit trims a roster to fit that cap, this fails
  // and the page's "all N" title has to change with it.
  for (const slug of ["fire-emblem-heroes", "animal-crossing"]) {
    assert.ok(KEYWORD_BY_SLUG.get(slug).roster.length > 240, slug);
  }
  const names = (slug) => rosterOf(KEYWORD_BY_SLUG.get(slug)).map((item) => item.name);
  assert.ok(names("fire-emblem").includes("Fire Emblem: Fortune's Weave"));
  assert.ok(!names("fire-emblem").includes("Fire Emblem Warriors"));
  assert.ok(names("fire-emblem-heroes").includes("Þjazi"));
  assert.ok(names("animal-crossing").includes("O'Hare"));
  assert.ok(names("idle-heroes").includes("Star Alchemist – Holmes Young"));
  assert.match(KEYWORD_BY_SLUG.get("fire-emblem-heroes").seoTitle, /706/);
  assert.match(KEYWORD_BY_SLUG.get("animal-crossing").seoTitle, /417/);
});

test("the 2026-11-01 batch ships its own copy and never an empty FAQ block", () => {
  const batch = [
    ...EXPANSION17_KEYWORDS,
    ...EXPANSION18_KEYWORDS,
    ...EXPANSION19_KEYWORDS,
    ...EXPANSION20_KEYWORDS,
  ];
  assert.equal(batch.length, 50);
  for (const keyword of batch) {
    // keywordSchema always emits a FAQPage node; an empty one is a structured
    // data defect, so every board in this batch carries answers of its own.
    assert.ok(keyword.faqs.length >= 3, keyword.slug);
    for (const [question, answer] of keyword.faqs) {
      assert.ok(question.trim().endsWith("?"), `${keyword.slug}: ${question}`);
      assert.ok(answer.trim().length >= 40, `${keyword.slug}: answer too short`);
      assert.notEqual(answer, keyword.angle, keyword.slug);
    }
    assert.ok(keyword.seoTitle.length >= 40 && keyword.seoTitle.length <= 60, `${keyword.slug}: ${keyword.seoTitle.length}`);
    assert.ok(keyword.seoTitle.toLowerCase().includes("tier list"), keyword.slug);
    assert.ok(
      keyword.seoDescription.length >= 100 && keyword.seoDescription.length <= 158,
      `${keyword.slug}: ${keyword.seoDescription.length}`,
    );
  }
  const rosterSize = (slug) => KEYWORD_BY_SLUG.get(slug).roster.length;
  // Three entries on the Crumble wiki list are costume titles, not Cookies.
  assert.equal(rosterSize("cookie-run-crumble"), 79);
  // One row of the Evomon dex is a table label, not a creature.
  assert.equal(rosterSize("evomon"), 100);
  // Only the chickens the catalogue calls confirmed are published.
  assert.equal(rosterSize("grow-a-chicken-fighter"), 19);
  // Bizarre Lineage was removed from Roblox and its source stopped ranking it,
  // so the keyword stays uncovered rather than becoming a board nobody can use.
  assert.equal(KEYWORD_BY_SLUG.has("bizarre-lineage"), false);
  // Two boards are deliberately narrower than their game, and the copy says so
  // instead of padding the roster to look complete.
  assert.equal(rosterSize("pokemon-tcg-pocket"), 13);
  assert.match(KEYWORD_BY_SLUG.get("pokemon-tcg-pocket").seoTitle, /Dual Fusion/);
  assert.equal(rosterSize("horizon-walker"), 13);
  assert.match(KEYWORD_BY_SLUG.get("horizon-walker").seoTitle, /Vanguards/i);
  assert.equal(rosterSize("mw4"), 33);
  assert.equal(rosterSize("ff-resonance"), 16);
  // Still waiting for a verified roster or distinct non-trade subject.
  for (const slug of ["anime-adventures-trade", "strikeborn"]) {
    assert.equal(KEYWORD_BY_SLUG.has(slug), false, slug);
    assert.ok(PENDING_PAGES[slug], slug);
  }
  // Wave 3 (expansion23) published verified rosters for aion-2 and azeroth-survivors.
  for (const slug of ["aion-2", "azeroth-survivors"]) {
    assert.equal(KEYWORD_BY_SLUG.has(slug), true, slug);
    assert.equal(PENDING_PAGES[slug], undefined, slug);
  }
  // Naruto Blazing ended service in 2021; a board would rank units nobody can
  // play. The only living counterpart is the fan revival, whose page says so,
  // so the dead slug redirects there instead of returning a 410 nobody can act on.
  assert.equal(KEYWORD_BY_SLUG.has("naruto-blazing"), false);
  assert.equal(PAGE_REDIRECTS["naruto-blazing"], "naruto-blazing-revival");
  assert.ok(KEYWORD_BY_SLUG.has("naruto-blazing-revival"));
});

test("corrected game rosters exclude placeholders and unreleased bosses", () => {
  const names = (slug) => rosterOf(KEYWORD_BY_SLUG.get(slug)).map((item) => item.name);
  assert.ok(!names("azur-lane").includes("Noship"));
  assert.ok(!names("risk-of-rain-2-bosses").includes("Ancient Wisp"));
  assert.ok(!names("risk-of-rain-2-bosses").includes("Colossus"));
  assert.ok(names("risk-of-rain-2-bosses").includes("Solus Wing"));
  assert.equal(names("pokemon-survivor").length, 29);
  assert.ok(names("pokemon-survivor").includes("Sprigatito"));
  assert.ok(!names("pokemon-survivor").includes("Mewtwo"));
  assert.ok(names("pokemon-survivor-moves").includes("Petal Blizzard"));
  assert.ok(!names("blue-archive-strikers").includes("Serina"));
  assert.ok(!names("azur-lane-submarines").includes("I-13"));
});

test("DPS, season and regional queries stay separate from general class and student boards", async () => {
  const midnight = KEYWORD_BY_SLUG.get("wow-midnight");
  assert.equal(rosterOf(midnight).length, 13);
  assert.ok(rosterOf(midnight).some((item) => item.name === "Death Knight"));
  assert.ok(rosterOf(midnight).every((item) => item.starter === null));
  assert.doesNotMatch(midnight.about, /next World of Warcraft expansion|launch-window/);
  assert.match(midnight.angle, /unranked/i);
  assert.ok(midnight.sources.every((source) => new URL(source.url).hostname === "news.blizzard.com"));

  const queries = [
    "wow midnight season 2 tier list", "midnight season 2 tier list",
    "blue archive tier list jp", "blue archive jp tier list",
    // The query-shaped path is not the board slug, so it stays a 404.
    "wow midnight dps tier list", "midnight dps tier list", "dps tier list midnight",
  ];
  for (const query of ["wow midnight season 2 tier list", "midnight season 2 tier list", "blue archive tier list jp", "blue archive jp tier list"]) {
    assert.equal(ALIAS_TO_SLUG.has(canonicalTerm(query)), false, query);
  }
  for (const query of ["wow midnight dps tier list", "midnight dps tier list", "dps tier list midnight"]) {
    assert.equal(ALIAS_TO_SLUG.get(canonicalTerm(query)), "wow-midnight-dps", query);
  }

  const DB = { prepare() { return { bind() { return this; }, async first() { return null; }, async all() { return { results: [] }; }, async run() { return { success: true }; } }; } };
  const env = { DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };
  for (const query of queries) {
    const response = await worker.fetch(new Request(`https://tier-list.org/tier-list/${query.replaceAll(" ", "-")}`), env, { waitUntil() {} });
    assert.equal(response.status, 404, query);
    assert.equal(response.headers.get("location"), null, query);
  }
  const response = await worker.fetch(new Request("https://tier-list.org/tier-list/wow-midnight"), env, { waitUntil() {} });
  assert.equal(response.status, 200);
  const html = await response.text();
  assert.match(html, /Death Knight/);
  assert.match(html, /data-maker(?:\s|>)/);
  assert.match(html, /unranked/i);
  assert.doesNotMatch(html, /next World of Warcraft expansion/);
  assert.doesNotMatch(html, /Devourer Demon Hunter/);

  const dps = await worker.fetch(new Request("https://tier-list.org/tier-list/wow-midnight-dps"), env, { waitUntil() {} });
  assert.equal(dps.status, 200);
  const dpsHtml = await dps.text();
  assert.match(dpsHtml, /Devourer Demon Hunter/);
  assert.doesNotMatch(dpsHtml, /Protection Warrior/);
  const folded = await worker.fetch(new Request("https://tier-list.org/tier-list/dps-midnight"), env, { waitUntil() {} });
  assert.equal(folded.status, 301);
  assert.equal(folded.headers.get("location"), "/tier-list/wow-midnight-dps");
});

test("the 2026-11-04 boards cite a roster and leave the short lists pending", async () => {
  assert.equal(EXPANSION21_KEYWORDS.length, 5);
  const size = (slug) => KEYWORD_BY_SLUG.get(slug).roster.length;
  assert.equal(size("wow-midnight-dps"), 27);
  assert.equal(size("sailor-piece-clan"), 19);
  assert.equal(size("phantom-blade-zero"), 49);
  assert.equal(size("sword-x-staff"), 14);
  assert.equal(size("where-winds-meet"), 22);
  const names = (slug) => rosterOf(KEYWORD_BY_SLUG.get(slug)).map((item) => item.name);
  assert.ok(names("wow-midnight-dps").includes("Devourer Demon Hunter"));
  assert.ok(!names("wow-midnight-dps").includes("Protection Warrior"));
  assert.ok(!names("wow-midnight-dps").includes("Holy Paladin"));
  assert.ok(!names("sailor-piece-clan").includes("Mugiwara"));
  assert.ok(names("sailor-piece-clan").includes("Kuchiki"));
  assert.ok(names("phantom-blade-zero").includes("White Serpent & Crimson Viper"));
  assert.ok(names("sword-x-staff").includes("Dominator"));
  assert.ok(names("where-winds-meet").includes("Splitcurrent"));
  assert.equal(ALIAS_TO_SLUG.has(canonicalTerm("monster hunter outlanders weapon tier list")), false);
  assert.equal(ALIAS_TO_SLUG.has(canonicalTerm("wow forever race tier list")), false);
  assert.equal(ALIAS_TO_SLUG.has(canonicalTerm("wow midnight season 2 tier list")), false);
  assert.ok(PENDING_PAGES["monster-hunter-outlanders-weapon"]);
  assert.equal(PAGE_REDIRECTS["monster-hunter-outlanders-weapon"], undefined);
  assert.equal(PAGE_REDIRECTS["dps-midnight"], "wow-midnight-dps");
  assert.equal(PAGE_REDIRECTS.forever, "wow-forever");
  for (const keyword of EXPANSION21_KEYWORDS) {
    assert.ok(keyword.seoTitle.length >= 40 && keyword.seoTitle.length <= 60, keyword.slug);
    assert.ok(keyword.seoDescription.length >= 100 && keyword.seoDescription.length <= 158, keyword.slug);
    assert.ok(keyword.faqs.length >= 3, keyword.slug);
  }

  const DB = { prepare() { return { bind() { return this; }, async first() { return null; }, async all() { return { results: [] }; }, async run() { return { success: true }; } }; } };
  const env = { DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };
  for (const keyword of EXPANSION21_KEYWORDS) {
    const response = await worker.fetch(new Request(`https://tier-list.org/tier-list/${keyword.slug}`), env, { waitUntil() {} });
    assert.equal(response.status, 200, keyword.slug);
    const html = await response.text();
    assert.match(html, /data-maker(?:\s|>)/);
    assert.ok(html.includes(keyword.roster[0].replaceAll("&", "&amp;")), keyword.slug);
    if (isCuratedBoardSlug(keyword.slug)) {
      assert.doesNotMatch(html, /name="robots" content="noindex/, keyword.slug);
    } else {
      assert.match(html, /name="robots" content="noindex,follow"/, keyword.slug);
    }
  }
});

test("expansion 21 promotes only untouched trend rows and survives a second run", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const insert = db.prepare(
      "INSERT INTO keywords (slug, term, display_name, status, source, items_json, first_seen_at, last_seen_at, approved_at, reviewed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    insert.run("sword-x-staff", "tier list sword x staff", "Sword X Staff", "pending", "trends-seed", null, "2026-11-04", "2026-11-04", null, null, null);
    insert.run("where-winds-meet", "tier list where winds meet", "Where Winds Meet", "pending", "trends-seed", "[]", "2026-11-04", "2026-11-04", null, null, null);
    insert.run(
      "phantom-blade-zero",
      "tier list phantom blade zero",
      "Phantom Blade Zero",
      "rejected",
      "editorial",
      '["Manual roster"]',
      "2026-11-01",
      "2026-11-01",
      "2026-11-02",
      "2026-11-02",
      "human said no",
    );
    const untouched = db.prepare("SELECT * FROM keywords WHERE slug='phantom-blade-zero'").get();
    const migration = fs.readFileSync(path.join(root, "migrations/0029_expansion21_pages.sql"), "utf8");
    db.exec(migration);
    db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE slug='phantom-blade-zero'").get(), untouched);
    assert.equal(db.prepare("SELECT status FROM keywords WHERE slug='sword-x-staff'").get().status, "approved");
    assert.equal(db.prepare("SELECT source FROM keywords WHERE slug='where-winds-meet'").get().source, "editorial");
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords").get().total, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords WHERE status='approved'").get().total, 4);
    const identity = fs.readFileSync(path.join(root, "migrations/0030_expansion21_identity.sql"), "utf8");
    db.exec(identity);
    db.exec(identity);
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='sword-x-staff'").get().display_name, "Sword x Staff");
    assert.equal(db.prepare("SELECT note FROM keywords WHERE slug='phantom-blade-zero'").get().note, "human said no");
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='wow-midnight-dps'").get().display_name, "WoW Midnight DPS");
    const followUp = fs.readFileSync(path.join(root, "migrations/0031_phantom_blade_zero_approve.sql"), "utf8");
    db.exec(followUp);
    db.exec(followUp);
    assert.equal(db.prepare("SELECT status FROM keywords WHERE slug='phantom-blade-zero'").get().status, "rejected");
    assert.equal(db.prepare("SELECT note FROM keywords WHERE slug='phantom-blade-zero'").get().note, "human said no");
  } finally {
    db.close();
  }
});

test("phantom blade zero publishes only while the pending row is untouched", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const insert = db.prepare(
      "INSERT INTO keywords (slug, term, display_name, status, source, items_json, first_seen_at, last_seen_at, approved_at, reviewed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    insert.run(
      "phantom-blade-zero",
      "tier list phantom blade zero",
      "Phantom Blade Zero",
      "pending",
      "editorial",
      null,
      "2026-11-04",
      "2026-11-04",
      null,
      null,
      "49 names verified against beebom.com. Unranked template; no tested meta claim.",
    );
    const followUp = fs.readFileSync(path.join(root, "migrations/0031_phantom_blade_zero_approve.sql"), "utf8");
    db.exec(followUp);
    db.exec(followUp);
    const row = db.prepare("SELECT status, source, approved_at, reviewed_at FROM keywords WHERE slug='phantom-blade-zero'").get();
    assert.equal(row.status, "approved");
    assert.equal(row.source, "editorial");
    assert.equal(row.approved_at, "2026-11-04T12:10:00.000Z");
    assert.equal(row.reviewed_at, "2026-11-04T12:10:00.000Z");
  } finally {
    db.close();
  }
});

test("new public boards render server-side names and a usable maker", async () => {
  const DB = { prepare() { return { bind() { return this; }, async first() { return null; }, async all() { return { results: [] }; }, async run() { return { success: true }; } }; } };
  const env = { DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };
  for (const keyword of EXPANSION11_KEYWORDS) {
    const response = await worker.fetch(new Request(`https://tier-list.org/tier-list/${keyword.slug}`), env, { waitUntil() {} });
    assert.equal(response.status, 200, keyword.slug);
    const html = await response.text();
    assert.match(html, new RegExp(`<link rel="canonical" href="https://tier-list.org/tier-list/${keyword.slug}"`));
    assert.match(html, /data-maker(?:\s|>)/);
    assert.match(html, /<h1[ >]/);
    assert.ok(html.includes(String(keyword.roster[0]).replaceAll("&", "&amp;")), keyword.slug);
    if (isCuratedBoardSlug(keyword.slug)) {
      assert.doesNotMatch(html, /name="robots" content="noindex/, keyword.slug);
    } else {
      assert.match(html, /name="robots" content="noindex,follow"/, keyword.slug);
    }
  }
});

test("the new migration is idempotent and preserves manual decisions on either unique key", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const insert = db.prepare("INSERT INTO keywords (slug, term, display_name, status, items_json, first_seen_at, last_seen_at) VALUES (?, ?, ?, ?, ?, ?, ?)");
    insert.run("manga", "manual manga", "Reviewed manga title", "rejected", '["Manual roster"]', "2026-01-01", "2026-01-01");
    insert.run("cheese", "manual cheese", "Pending cheese title", "pending", '["Keep this"]', "2026-01-01", "2026-01-01");
    insert.run("manual-db-fighterz", "tier list dragon ball fighterz", "Manual FighterZ", "pending", '["Keep term collision"]', "2026-01-01", "2026-01-01");
    const before = db.prepare("SELECT * FROM keywords ORDER BY id").all();
    const migration = fs.readFileSync(path.join(root, "migrations/0018_verified_query_subjects.sql"), "utf8");
    db.exec(migration);
    db.exec(migration);
    for (const row of before) assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE id=?").get(row.id), row);
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords").get().total, 11);
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords WHERE status='approved'").get().total, 8);
    assert.equal(db.prepare("SELECT * FROM keywords WHERE slug='dragon-ball-fighterz'").get(), undefined);
  } finally { db.close(); }
});

test("expansion 17 promotes only untouched trend rows and survives a second run", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const insert = db.prepare(
      "INSERT INTO keywords (slug, term, display_name, status, source, items_json, first_seen_at, last_seen_at, approved_at, reviewed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    // A queued trend row the ingest created and nobody has touched: promotable.
    insert.run("evomon", "tier list evomon", "Evomon", "pending", "trends-seed", null, "2026-10-28", "2026-10-30", null, null, null);
    // A row a human already decided: the migration must not move it.
    insert.run(
      "clash-of-critters",
      "tier list clash of critters",
      "Clash of Critters",
      "rejected",
      "editorial",
      '["Manual roster"]',
      "2026-10-20",
      "2026-10-20",
      "2026-10-21",
      "2026-10-21",
      "human said no",
    );
    const untouched = db.prepare("SELECT * FROM keywords WHERE slug='clash-of-critters'").get();
    const migration = fs.readFileSync(path.join(root, "migrations/0024_expansion17_pages.sql"), "utf8");
    db.exec(migration);
    db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE slug='clash-of-critters'").get(), untouched);
    assert.equal(db.prepare("SELECT status FROM keywords WHERE slug='evomon'").get().status, "approved");
    assert.equal(db.prepare("SELECT source FROM keywords WHERE slug='evomon'").get().source, "editorial");
    // 17 slugs in all: the promoted row, the row a human rejected, and 15 inserts.
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords").get().total, 17);
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords WHERE status='approved'").get().total, 16);
    assert.equal(db.prepare("SELECT * FROM keywords WHERE slug='bizarre-lineage'").get(), undefined);
  } finally {
    db.close();
  }
});

test("expansion 19 promotes only untouched trend rows and survives a second run", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const insert = db.prepare(
      "INSERT INTO keywords (slug, term, display_name, status, source, items_json, first_seen_at, last_seen_at, approved_at, reviewed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    // A queued trend row nobody has touched: promotable.
    insert.run("aniimo", "tier list aniimo", "Aniimo", "pending", "trends-seed", null, "2026-10-28", "2026-10-30", null, null, null);
    // An empty items_json is still untouched, so the promotion is allowed.
    insert.run("pokebonk", "tier list pokebonk", "Pokebonk", "pending", "trends-seed", "[]", "2026-10-28", "2026-10-30", null, null, null);
    // A row a human already rejected: the migration must not move it.
    insert.run(
      "fellowship",
      "tier list fellowship",
      "Fellowship",
      "rejected",
      "editorial",
      '["Manual roster"]',
      "2026-10-20",
      "2026-10-20",
      "2026-10-21",
      "2026-10-21",
      "human said no",
    );
    const untouched = db.prepare("SELECT * FROM keywords WHERE slug='fellowship'").get();
    const migration = fs.readFileSync(path.join(root, "migrations/0025_expansion19_pages.sql"), "utf8");
    db.exec(migration);
    db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE slug='fellowship'").get(), untouched);
    assert.equal(db.prepare("SELECT status FROM keywords WHERE slug='aniimo'").get().status, "approved");
    assert.equal(db.prepare("SELECT source FROM keywords WHERE slug='pokebonk'").get().source, "editorial");
    // 28 slugs in all: two promoted rows, the row a human rejected, and 25 inserts.
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords").get().total, 28);
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords WHERE status='approved'").get().total, 27);
    assert.equal(db.prepare("SELECT * FROM keywords WHERE slug='naruto-blazing'").get(), undefined);
    // The identity sync runs after the promotion and is idempotent too: the
    // H1 uses display_name, so a seeded "Mw4" would leak into the page title.
    const identity = fs.readFileSync(path.join(root, "migrations/0026_expansion19_identity.sql"), "utf8");
    db.exec(identity);
    db.exec(identity);
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='mw4'").get().display_name, "Call of Duty: Modern Warfare 4");
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='aniimo'").get().display_name, "Aniimo");
    assert.equal(db.prepare("SELECT source FROM keywords WHERE slug='mw4'").get().source, "editorial");
    // A rejected row keeps the name and the note a human gave it.
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='fellowship'").get().display_name, "Fellowship");
    assert.equal(db.prepare("SELECT note FROM keywords WHERE slug='fellowship'").get().note, "human said no");
  } finally {
    db.close();
  }
});

test("expansion 20 promotes only untouched trend rows and survives a second run", () => {
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const insert = db.prepare(
      "INSERT INTO keywords (slug, term, display_name, status, source, items_json, first_seen_at, last_seen_at, approved_at, reviewed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    // Queued trends rows, one per subject, none touched by an editor.
    insert.run("fire-emblem", "tier list fire emblem", "Fire Emblem", "pending", "trends-seed", null, "2026-10-28", "2026-10-30", null, null, null);
    insert.run("animal-crossing", "tier list animal crossing", "Animal Crossing", "pending", "trends-seed", "[]", "2026-10-28", "2026-10-30", null, null, null);
    // A row a human rejected keeps its decision, its name and its note.
    insert.run(
      "fire-emblem-heroes",
      "tier list fire emblem heroes",
      "Fire Emblem Heroes",
      "rejected",
      "editorial",
      '["Manual roster"]',
      "2026-10-20",
      "2026-10-20",
      "2026-10-21",
      "2026-10-21",
      "human said no",
    );
    const untouched = db.prepare("SELECT * FROM keywords WHERE slug='fire-emblem-heroes'").get();
    const migration = fs.readFileSync(path.join(root, "migrations/0027_expansion20_pages.sql"), "utf8");
    db.exec(migration);
    db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE slug='fire-emblem-heroes'").get(), untouched);
    assert.equal(db.prepare("SELECT status FROM keywords WHERE slug='fire-emblem'").get().status, "approved");
    assert.equal(db.prepare("SELECT source FROM keywords WHERE slug='animal-crossing'").get().source, "editorial");
    // Five slugs in all: two promoted rows, the row a human rejected, and two inserts.
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords").get().total, 5);
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords WHERE status='approved'").get().total, 4);
    const identity = fs.readFileSync(path.join(root, "migrations/0028_expansion20_identity.sql"), "utf8");
    db.exec(identity);
    db.exec(identity);
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='shindo-life'").get().display_name, "Shindo Life");
    assert.equal(db.prepare("SELECT source FROM keywords WHERE slug='idle-heroes'").get().source, "editorial");
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='fire-emblem-heroes'").get().display_name, "Fire Emblem Heroes");
    assert.equal(db.prepare("SELECT note FROM keywords WHERE slug='fire-emblem-heroes'").get().note, "human said no");
  } finally {
    db.close();
  }
});

test("CSV audit keeps Breakout rows and does not count pending or retired subjects as covered", (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tier-coverage-test-"));
  context.after(() => fs.rmSync(directory, { recursive: true }));
  const file = path.join(directory, "relatedQueries.csv");
  fs.writeFileSync(file, 'Category: All categories\nTOP\nanime tier list,100\nRISING\nanime adventures trade tier list,Breakout\ncs2 chicken tier list,250%\nbrand new game tier list,Breakout\n');
  const report = JSON.parse(execFileSync(process.execPath, [path.join(root, "scripts/kw-audit.mjs"), directory], { encoding: "utf8" }));
  assert.equal(report.totalRawQueries, 4);
  assert.equal(report.coveredKnown, 1);
  assert.equal(report.evidence.livePublication, "not_checked");
  assert.equal(report.evidence.googleIndexing, "not_checked");
  assert.match(report.metricNotes.visitors, /not keyword search volume/);
  const pending = report.all.find((row) => row.slug === "anime-adventures-trade");
  assert.equal(pending.status, "pending");
  assert.equal(pending.covered, false);
  assert.equal(pending.breakout, true);
  assert.deepEqual(pending.files, [file]);
  assert.match(pending.taskId, /^T-KW-PENDING-/);
  const retired = report.all.find((row) => row.slug === "cs2-chicken");
  assert.equal(retired.status, "retired");
  assert.equal(retired.covered, false);
  assert.equal(retired.breakout, false, "A percentage is not necessarily Breakout");
  assert.equal(report.uncovered.length, 3);
});

test("CSV audit follows a fold-in redirect once its target publishes", (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tier-coverage-redirect-"));
  context.after(() => fs.rmSync(directory, { recursive: true }));
  const file = path.join(directory, "relatedQueries.csv");
  // These were 410 while their targets waited for a roster. Both targets now
  // publish, so the same queries resolve through the redirect instead.
  fs.writeFileSync(file, 'Category: All categories\nTOP\nff resonance visions tier list,250%\nclover rpg magic tier list,120%\n');
  const report = JSON.parse(execFileSync(process.execPath, [path.join(root, "scripts/kw-audit.mjs"), directory], { encoding: "utf8" }));
  // The row keeps the query's own slug; only the destination moves.
  const visions = report.all.find((row) => row.slug === "ff-resonance-visions");
  assert.equal(visions.how, "redirect");
  assert.equal(visions.covered, true);
  assert.equal(visions.path, "/tier-list/ff-resonance");
  const magic = report.all.find((row) => row.slug === "clover-rpg-magic");
  assert.equal(magic.covered, true);
  assert.equal(magic.path, "/tier-list/clover-rpg");
  assert.equal(report.uncovered.length, 0);
});

test("expansion 23 wave publishes 15 sourced unranked gaming boards with clean SEO, Blind Rank support, and idempotent SQL", async () => {
  assert.equal(EXPANSION23_KEYWORDS.length, 15);
  const DB = { prepare() { return { bind() { return this; }, async first() { return null; }, async all() { return { results: [] }; }, async run() { return { success: true }; } }; } };
  const env = { DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };
  for (const keyword of EXPANSION23_KEYWORDS) {
    assert.ok(keyword.roster.length >= 12 && keyword.roster.length <= 18, `${keyword.slug}: ${keyword.roster.length}`);
    assert.ok(keyword.seoTitle.length >= 40 && keyword.seoTitle.length <= 60, `${keyword.slug}: title ${keyword.seoTitle.length}`);
    assert.ok(keyword.seoDescription.length >= 120 && keyword.seoDescription.length <= 155, `${keyword.slug}: desc ${keyword.seoDescription.length}`);
    assert.ok(keyword.sources.length >= 2, `${keyword.slug}: need >= 2 sources`);
    assert.equal(keyword.faqs.length, 4, `${keyword.slug}: need 4 FAQs`);
    const response = await worker.fetch(new Request(`https://tier-list.org/tier-list/${keyword.slug}`), env, { waitUntil() {} });
    assert.equal(response.status, 200, keyword.slug);
    const html = await response.text();
    assert.match(html, /data-maker(?:\s|>)/, keyword.slug);
    if (isCuratedBoardSlug(keyword.slug)) {
      assert.doesNotMatch(html, /name="robots" content="noindex/, keyword.slug);
    } else {
      assert.match(html, /name="robots" content="noindex,follow"/, keyword.slug);
    }
    assert.equal(/\p{Script=Han}/u.test(html), false, keyword.slug);
  }
  for (const slug of ["aion-2", "pokemon-go-dynamax", "dunk-city-dynasty"]) {
    const blindRes = await worker.fetch(new Request(`https://tier-list.org/blind-rank?topic=${slug}`), env, { waitUntil() {} });
    assert.equal(blindRes.status, 200, `blind-rank ${slug}`);
    await blindRes.body?.cancel();
  }
  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const insert = db.prepare(
      "INSERT INTO keywords (slug, term, display_name, status, source, items_json, first_seen_at, last_seen_at, approved_at, reviewed_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    );
    insert.run("glorybound", "tier list glorybound", "Glorybound", "approved", "google-trends", null, "2026-11-23", "2026-11-24", "2026-11-24", "2026-11-24", "roster-skip:2026-11-23:no-source");
    insert.run("stand-out", "tier list stand out", "Stand Out", "approved", "editorial", '["Manual Pick"]', "2026-11-20", "2026-11-20", "2026-11-20", "2026-11-20", "human edited");
    const untouched = db.prepare("SELECT * FROM keywords WHERE slug='stand-out'").get();
    const migration = fs.readFileSync(path.join(root, "migrations/0035_expansion23_pages.sql"), "utf8");
    db.exec(migration);
    db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE slug='stand-out'").get(), untouched);
    assert.equal(db.prepare("SELECT display_name FROM keywords WHERE slug='glorybound'").get().display_name, "GloryBound");
    assert.equal(db.prepare("SELECT source FROM keywords WHERE slug='glorybound'").get().source, "editorial");
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords WHERE status='approved'").get().total, 15);
  } finally {
    db.close();
  }
});

test("expansion 24 publishes Anime Reborn with verified unranked roster, curated indexation, sitemap inclusion, Blind Rank, and idempotent SQL", async () => {
  assert.equal(EXPANSION24_KEYWORDS.length, 1);
  const keyword = EXPANSION24_KEYWORDS[0];
  assert.equal(keyword.slug, "anime-reborn");
  assert.ok(keyword.roster.length >= 16 && keyword.roster.length <= 24, `roster=${keyword.roster.length}`);
  assert.ok(keyword.seoTitle.length >= 40 && keyword.seoTitle.length <= 60, `title=${keyword.seoTitle.length}`);
  assert.ok(keyword.seoDescription.length >= 120 && keyword.seoDescription.length <= 155, `desc=${keyword.seoDescription.length}`);
  assert.ok(keyword.sources.length >= 2);
  assert.equal(keyword.faqs.length, 4);
  assert.equal(isCuratedBoardSlug("anime-reborn"), true);

  for (const query of [
    "anime reborn tier list",
    "anime reborn units tier list",
    "anime reborn traits tier list",
    "tier list anime reborn",
    "anime reborn roblox tier list",
  ]) {
    assert.equal(ALIAS_TO_SLUG.get(canonicalTerm(query)), "anime-reborn", query);
  }

  const DB = {
    prepare() {
      return {
        bind() { return this; },
        async first() { return null; },
        async all() { return { results: [] }; },
        async run() { return { success: true }; },
      };
    },
  };
  const env = { DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };
  const response = await worker.fetch(new Request("https://tier-list.org/tier-list/anime-reborn"), env, { waitUntil() {} });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("x-robots-tag"), null);
  const html = await response.text();
  assert.match(html, /<link rel="canonical" href="https:\/\/tier-list\.org\/tier-list\/anime-reborn"/);
  assert.match(html, /data-maker(?:\s|>)/);
  assert.doesNotMatch(html, /name="robots" content="noindex/);
  assert.equal(html.includes('style="'), false, "must not emit inline style");
  assert.equal(/\p{Script=Han}/u.test(html), false);
  assert.ok(html.includes("Dragon Emperor (Hybrid)"));
  assert.ok(html.includes("Speedcart"));

  const aliasRes = await worker.fetch(new Request("https://tier-list.org/tier-list/anime-reborn-tier-list"), env, { waitUntil() {} });
  assert.equal(aliasRes.status, 301);
  assert.equal(aliasRes.headers.get("location"), "/tier-list/anime-reborn");
  await aliasRes.body?.cancel();

  const blindRes = await worker.fetch(new Request("https://tier-list.org/blind-rank?topic=anime-reborn"), env, { waitUntil() {} });
  assert.equal(blindRes.status, 200);
  await blindRes.body?.cancel();

  const offlineEnv = {
    DB: { prepare() { throw new Error("Offline database fixture"); } },
    SITE_ORIGIN: "https://tier-list.org",
    FALLBACK_KEYWORDS: "true",
  };
  const sitemapRes = await worker.fetch(new Request("https://tier-list.org/sitemap.xml"), offlineEnv, { waitUntil() {} });
  assert.equal(sitemapRes.status, 200);
  const sitemapXml = await sitemapRes.text();
  assert.ok(sitemapXml.includes("<loc>https://tier-list.org/tier-list/anime-reborn</loc>"), "anime-reborn missing from sitemap.xml");

  const db = new DatabaseSync(":memory:");
  try {
    db.exec(fs.readFileSync(path.join(root, "migrations/0001_init.sql"), "utf8"));
    const migration = fs.readFileSync(path.join(root, "migrations/0036_anime_reborn_tier_list.sql"), "utf8");
    db.exec(migration);
    db.exec(migration);
    const row = db.prepare("SELECT slug, term, display_name, category, status, source, trend_score FROM keywords WHERE slug='anime-reborn'").get();
    assert.equal(row.slug, "anime-reborn");
    assert.equal(row.term, "tier list anime reborn");
    assert.equal(row.display_name, "Anime Reborn");
    assert.equal(row.category, "gaming");
    assert.equal(row.status, "approved");
    assert.equal(row.source, "editorial");
    assert.equal(row.trend_score, 88);
    assert.equal(db.prepare("SELECT COUNT(*) AS total FROM keywords WHERE slug='anime-reborn'").get().total, 1);

    db.prepare("UPDATE keywords SET status='rejected', items_json='[\"Manual Pick\"]', note='human rejected' WHERE slug='anime-reborn'").run();
    const untouched = db.prepare("SELECT * FROM keywords WHERE slug='anime-reborn'").get();
    db.exec(migration);
    assert.deepEqual(db.prepare("SELECT * FROM keywords WHERE slug='anime-reborn'").get(), untouched);
  } finally {
    db.close();
  }
});

test("CSV audit fails visibly for a malformed export", (context) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "tier-coverage-malformed-"));
  context.after(() => fs.rmSync(directory, { recursive: true }));
  fs.writeFileSync(path.join(directory, "relatedQueries.csv"), '"unterminated,Breakout');
  const result = spawnSync(process.execPath, [path.join(root, "scripts/kw-audit.mjs"), directory], { encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /unterminated quoted field/);
});
