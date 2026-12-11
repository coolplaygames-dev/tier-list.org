import test from "node:test";
import assert from "node:assert/strict";
import { ALIAS_TO_SLUG, KEYWORDS, KEYWORD_BY_SLUG, relatedKeywords, rosterOf } from "../src/data/keywords.js";
import { canonicalTerm } from "../src/lib/terms.js";
import { hydrate, relatedFor } from "../src/content/pages.js";
import { renderKeyword } from "../src/pages/keyword.js";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";

const site = { origin: "https://tier-list.org", name: "Tier List", host: "tier-list.org" };

test("accented and plural PokeSurvivor searches find the same starter page", () => {
  for (const query of ["tier list pokémon survivor", "tier list pokésurvivor", "poke survivors tier list", "tierlist pokesurvivors"]) {
    assert.equal(ALIAS_TO_SLUG.get(canonicalTerm(query)), "pokemon-survivor", query);
  }
  assert.notEqual(canonicalTerm("poke survivor move tier list"), canonicalTerm("poke survivor tier list"));
});

test("the comparison is on screen before the editor", () => {
  for (const slug of ["pokemon-survivor", "one-piece-arcs"]) {
    const page = hydrate({ slug, status: "approved" });
    const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], trending: [] });
    assert.ok(view.body.indexOf('id="board"') < view.body.indexOf('id="maker"'), slug);
    assert.match(view.meta.title, slug === "pokemon-survivor" ? /29 Starters/ : /One Piece Arc Tier List/);
  }
});

test("an unranked board answers the query before the editor and links to nearby rosters", () => {
  const keyword = KEYWORD_BY_SLUG.get("pokebonk");
  const neighbors = relatedKeywords(keyword, 8).map((entry) => entry.slug);
  assert.ok(neighbors.some((slug) => slug.startsWith("pokemon")), neighbors.join(","));
  assert.equal(neighbors.slice(0, 3).includes("genshin-impact"), false);
  const page = hydrate({ slug: "pokebonk", status: "approved" });
  const published = ["pokebonk", "pokemon-go", "pokemon-survivor", "genshin-impact"].map((slug) => hydrate({ slug, status: "approved" }));
  const related = relatedFor(page, published, 8);
  assert.deepEqual(related.map((entry) => entry.slug), ["pokemon-survivor", "pokemon-go", "genshin-impact"]);
  const view = renderKeyword({ site, page, counts: new Map(), updates: [], related, trending: [] });
  assert.ok(view.body.indexOf('id="answer"') < view.body.indexOf('id="board"'));
  assert.ok(view.body.indexOf('id="board"') < view.body.indexOf('id="maker"'));
  const about = view.body.slice(view.body.indexOf('id="about"'), view.body.indexOf('id="tiers"'));
  assert.equal(about.includes(keyword.angle), false);
  // The rule used to be reprinted verbatim under the heading, which made the
  // first thing on the page a paragraph repeating itself. It now appears once,
  // in the FAQ answer, while the answer block leads with a verdict instead.
  assert.equal(view.body.split(keyword.angle).length - 1, 1);
  const block = view.body.slice(view.body.indexOf('id="answer"'), view.body.indexOf('id="board"'));
  assert.match(block, /holds 79 items/);
  assert.match(view.body, /href="\/tier-list\/pokemon-go"/);
  assert.match(view.body, /data-reading-article/);
  const partners = rosterOf(keyword);
  assert.equal(partners.length, 79);
  assert.equal(partners.every((item) => !item.starter), true);
  assert.equal(partners.find((item) => item.name === "Bulbasaur").role, "Healer");
  assert.equal(partners.find((item) => item.name === "Mew").unlock, "Capture the other League members.");
  assert.ok(view.body.indexOf('id="roles"') < view.body.indexOf('id="board"'));
  assert.match(view.body, /grass \/ poison/);
});

test("an unranked roster is listed before the editor without invented tiers", () => {
  for (const slug of ["aba", "pokemon-survivor", "pokemon-survivor-kanto", "pokemon-survivor-moves"]) {
    const page = hydrate({ slug, status: "approved" });
    assert.equal(page.roster.every((item) => !item.starter), true, slug);
    const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], trending: [] });
    assert.ok(view.body.indexOf('id="roster"') < view.body.indexOf('id="board"'), slug);
    assert.ok(view.body.indexOf('id="board"') < view.body.indexOf('id="maker"'), slug);
  }
  const starters = renderKeyword({
    site,
    page: hydrate({ slug: "pokemon-survivor", status: "approved" }),
    counts: new Map(),
    updates: [],
    related: [],
    trending: [],
  });
  const roster = starters.body.slice(starters.body.indexOf('id="roster"'), starters.body.indexOf('id="board"'));
  assert.match(roster, /Bulbasaur/);
  assert.match(roster, /grass \/ poison/);
  assert.match(roster, /Summon band/);
  assert.doesNotMatch(roster, /<td>S<\/td>/);
  const moves = renderKeyword({
    site,
    page: hydrate({ slug: "pokemon-survivor-moves", status: "approved" }),
    counts: new Map(),
    updates: [],
    related: [],
    trending: [],
  });
  assert.match(moves.body, /Tackle/);
  assert.match(moves.body, /melee/);
});

test("an empty tier row does not rank the first roster item", () => {
  const source = readFileSync(new URL("../public/maker.js", import.meta.url), "utf8");
  assert.match(source, /Tap an item in the tray, then tap the tier/);
  assert.equal(source.includes("Pick a chip below to choose a different item"), false);
});

test("new game pages use distinct official rosters without fabricated strength ranks", () => {
  for (const [slug, count, host] of [["bleach-mirrors-high", 13, "bleach-mh.bn-ent.net"], ["arknights-endfield", 34, "endfield.gryphline.com"]]) {
    const keyword = KEYWORD_BY_SLUG.get(slug);
    assert.ok(keyword, slug);
    const roster = rosterOf(keyword);
    assert.equal(roster.length, count);
    assert.equal(new Set(roster.map((item) => item.name)).size, count);
    assert.ok(roster.every((item) => !item.starter));
    assert.ok(keyword.sources.some((source) => new URL(source.url).hostname === host));
    assert.equal(hydrate({ slug, status: "rejected" }).indexable, false);
  }
});

test("reviewed roster migration is repeatable and preserves manual or rejected decisions", () => {
  const migration = readFileSync(new URL("../migrations/0019_verified_launch_rosters.sql", import.meta.url), "utf8");
  for (const [status, source, items, reviewed, expected] of [
    ["pending", "trends-seed", null, null, "approved"],
    ["rejected", "trends-seed", null, null, "rejected"],
    ["pending", "editorial", null, null, "pending"],
    ["pending", "trends-seed", '["My operator"]', null, "pending"],
    ["pending", "trends-seed", null, "2026-10-28", "pending"],
  ]) {
    const db = new DatabaseSync(":memory:");
    try {
      db.exec(readFileSync(new URL("../migrations/0001_init.sql", import.meta.url), "utf8"));
      db.prepare("INSERT INTO keywords (slug, term, display_name, status, source, items_json, reviewed_at, first_seen_at, last_seen_at) VALUES ('arknights-endfield', 'tier list arknights endfield', 'Arknights: Endfield', ?, ?, ?, ?, '2026-10-01', '2026-10-28')").run(status, source, items, reviewed);
      db.exec(migration);
      const first = db.prepare("SELECT * FROM keywords ORDER BY slug").all();
      db.exec(migration);
      assert.deepEqual(db.prepare("SELECT * FROM keywords ORDER BY slug").all(), first);
      const row = first.find((entry) => entry.slug === "arknights-endfield");
      assert.equal(row.status, expected);
      assert.equal(row.items_json, items);
      assert.equal(row.last_seen_at, "2026-10-28");
      assert.equal(first.find((entry) => entry.slug === "bleach-mirrors-high").status, "approved");
    } finally { db.close(); }
  }
});

test("the site-wide shelf rotates through the catalogue instead of repeating eight boards", () => {
  const published = KEYWORDS.slice(0, 40).map((entry) => hydrate({ slug: entry.slug, status: "approved" }));
  const shelfOf = (page) => {
    const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], allPages: published });
    return [...view.body.matchAll(/<span class="chip"><a href="\/tier-list\/([^"]+)">([^<]+)<\/a>/g)].map((match) => ({ slug: match[1], text: match[2] }));
  };
  const first = shelfOf(published[0]);
  const second = shelfOf(published[7]);
  assert.equal(first.length, 8);
  assert.notDeepEqual(first.map((entry) => entry.slug), second.map((entry) => entry.slug));
  for (const entry of first) assert.match(entry.text, /tier list$/, entry.text);
  const covered = new Set(published.flatMap((page) => shelfOf(page).map((entry) => entry.slug)));
  for (const page of published) assert.ok(covered.has(page.slug), `${page.slug} is linked from no other board`);
  assert.equal(first.some((entry) => entry.slug === published[0].slug), false, "a board never links to itself");
});

test("the trend score sits outside the anchor so the link text stays a clean tier list phrase", () => {
  const page = hydrate({ slug: "pokemon-survivor", status: "approved" });
  const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], allPages: KEYWORDS.map((entry) => hydrate({ slug: entry.slug, status: "approved" })) });
  assert.match(view.body, /<span class="chip"><a href="\/tier-list\/[^"]+">[^<]+ tier list<\/a><span class="n">\d+<\/span><\/span>/);
  assert.doesNotMatch(view.body, />[^<]* tier list <span class="n">/);
});

test("the two thin rosters are complete for their stated scope and cite where the names came from", () => {
  const cases = [
    { slug: "warframe", total: 66, sources: 1, mustHave: ["Mag", "Nyx", "Valkyr", "Wukong", "Sirius & Orion", "Cyte-09"] },
    { slug: "battle-cats", total: 27, sources: 2, mustHave: ["Superfeline", "Crazed Cat", "Crazed Titan Cat"] },
  ];
  for (const item of cases) {
    const page = KEYWORD_BY_SLUG.get(item.slug);
    assert.ok(page, `${item.slug} exists`);
    const roster = rosterOf(page);
    assert.equal(roster.length, item.total, `${item.slug} roster size`);
    const names = roster.map((entry) => entry.name);
    assert.equal(new Set(names).size, names.length, `${item.slug} has no duplicate names`);
    for (const name of item.mustHave) assert.ok(names.includes(name), `${item.slug} is missing ${name}`);
    assert.equal(page.sources.length, item.sources, `${item.slug} source count`);
    for (const source of page.sources) {
      assert.match(source.url, /^https:\/\//, `${item.slug} source url`);
      assert.match(source.checkedAt, /^\d{4}-\d{2}-\d{2}$/, `${item.slug} checkedAt`);
      assert.match(source.label, /names only, no (ranking|tier order)/i, `${item.slug} source label admits it ships no ranking`);
    }
    assert.equal(page.contentUpdatedAt, "2026-11-05", `${item.slug} content date`);
    // The pre-existing ranked core survives the expansion.
    assert.ok(roster.some((entry) => entry.starter), `${item.slug} still has ranked entries`);
  }
  // An unreleased frame would pad the count without giving anyone something to rank.
  assert.equal(rosterOf(KEYWORD_BY_SLUG.get("warframe")).some((entry) => entry.name === "Brysko"), false);
  // Manic Eraser is Crazed Tank Cat's true form, so the unit appears once rather than twice.
  const battleCats = rosterOf(KEYWORD_BY_SLUG.get("battle-cats")).map((entry) => entry.name);
  assert.ok(battleCats.includes("Manic Eraser"));
  assert.equal(battleCats.includes("Crazed Tank Cat"), false);
});

test("a subject spelled five ways collapses to one board instead of competing with itself", () => {
  const families = [
    ["monster hunter outlanders", ["mh outlander", "mh outlanders", "monster hunter outlander", "monster hunter outlanders"]],
    ["epic seven", ["e7", "epic 7", "epic seven"]],
    ["brawl stars", ["brawl star", "brawl stars"]],
    ["bleach mirrors high", ["bleach mirror high", "bleach mirrors high"]],
  ];
  for (const [expected, spellings] of families) {
    for (const spelling of spellings) {
      assert.equal(canonicalTerm(`tier list ${spelling}`), `tier list ${expected}`, spelling);
    }
  }
  assert.notEqual(canonicalTerm("tier list monster hunter outlanders weapons"), canonicalTerm("tier list monster hunter outlanders"));
});
