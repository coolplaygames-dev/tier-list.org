import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

import { ALIAS_TO_SLUG, KEYWORDS, KEYWORD_BY_SLUG, TIERS } from "../src/data/keywords.js";
import { PAGE_REDIRECTS, PENDING_PAGES, RETIRED_PAGES } from "../src/data/curation.js";
import { QUERY_ALIASES } from "../src/data/query-aliases.js";
import { ALIGNMENT_PRESETS } from "../src/data/alignments.js";
import { blankAlignmentCells, normaliseAlignment } from "../src/lib/alignment.js";
import { renderAlignmentChart, renderAlignmentMaker } from "../src/pages/alignment.js";
import { renderBlindRank, resolveBlindTopic } from "../src/pages/blind-rank.js";
import { canonicalTerm, shouldInclude, slugFromQuery, slugFromTerm } from "../src/lib/terms.js";
import { MAX_ITEMS, normaliseListData, listTitle } from "../src/lib/list-data.js";
import { parseItems } from "../src/lib/validate.js";
import { buildDigestCard } from "../src/notify/feishu.js";
import { approveAllPending, digestDecisionLinks } from "../src/db/decisions.js";
import { ingestObservation, seedCurated } from "../src/db/keywords.js";
import { itemKey, nearestTier } from "../src/db/votes.js";
import { llmsFullTxt, llmsTxt, robotsTxt, sitemapXml } from "../src/seo/files.js";
import { boardTitle, DESCRIPTION_MAX, pageMeta, TITLE_MAX, withBrand } from "../src/seo/meta.js";
import { articleSchema, webSiteSchema } from "../src/seo/schema.js";
import { createSiteConfig } from "../src/config/site.js";
import { sameOrigin } from "../src/lib/http.js";
import { renderDocument } from "../src/ui/layout.js";
import { renderMaker } from "../src/ui/maker.js";
import { topPicks } from "../src/ui/components.js";
import { renderShared } from "../src/pages/shared.js";
import { renderKeyword } from "../src/pages/keyword.js";
import { canPublish, hydrate, MIN_ITEMS, sourcesFromNote } from "../src/content/pages.js";
import { parseWidgetPayload, scoreFor } from "../src/trends/google-trends.js";
import { BLOG_POSTS } from "../src/content/blog.js";
import { renderBlogPost } from "../src/pages/blog.js";
import { renderTemplates } from "../src/pages/templates.js";
import { renderMakerPage } from "../src/pages/maker.js";
import { renderEmbed } from "../src/pages/embed.js";
import { categoryAnswer, renderCategory } from "../src/pages/directory.js";
import worker from "../src/worker.js";

const site = createSiteConfig({
  SITE_ORIGIN: "https://tier-list.org",
  SESSION_SECRET: "test-secret-that-is-long-enough-for-the-check",
});

test("canonical terms fold token order, year suffixes and subject aliases", () => {
  assert.equal(canonicalTerm("anime adventures tier list"), "tier list anime adventures");
  assert.equal(canonicalTerm("tier list anime adventures 2026"), "tier list anime adventures");
  assert.equal(canonicalTerm("TierList  Anime Adventures"), "tier list anime adventures");
  assert.equal(canonicalTerm("tier list anime vanguard"), "tier list anime vanguards");
  assert.equal(canonicalTerm("czn tier list"), "tier list chaos zero nightmare");
  assert.equal(slugFromTerm("tier list anime adventures"), "anime-adventures");
  assert.equal(ALIAS_TO_SLUG.get(canonicalTerm("wow tier list")), "world-of-warcraft");
  // WoW Forever is a separate classic-style project, not retail WoW.
  assert.equal(ALIAS_TO_SLUG.get(canonicalTerm("wow forever tier list")), "wow-forever");
});

test("intent filter rejects codes, wiki and bare tool queries", () => {
  assert.equal(shouldInclude("tier list anime adventures"), true);
  assert.equal(shouldInclude("anime adventures codes"), false);
  assert.equal(shouldInclude("tier list maker"), false);
  assert.equal(shouldInclude("tier list"), false);
  assert.equal(shouldInclude("tier list 2026"), false);
  assert.equal(shouldInclude("tier list anime wiki"), false);
});

test("list data is capped and normalised", () => {
  const huge = {
    rows: Array.from({ length: 30 }, (_, row) => ({
      label: "X".repeat(100),
      items: Array.from({ length: 40 }, (_, item) => ({ name: `  Item ${row}-${item}  ` })),
    })),
    pool: [{ name: "  extra   item  " }],
  };
  const data = normaliseListData(huge);
  assert.ok(data.rows.length <= 12);
  assert.ok(data.rows.reduce((sum, row) => sum + row.items.length, 0) + data.pool.length <= MAX_ITEMS);
  assert.equal(data.rows[0].label.length, 24);
  const small = normaliseListData({ rows: [], pool: [{ name: "  extra   item  " }] });
  assert.equal(small.pool[0].name, "extra item");
  assert.equal(listTitle("   "), "Untitled tier list");
});

test("the largest published board saves without losing a single item", () => {
  // 706 heroes is the biggest roster on the site. A 240-item cap used to cut
  // the pool in half on the first save, which looked to the reader like the
  // maker had deleted two thirds of the game.
  const biggest = KEYWORDS.reduce((max, keyword) => Math.max(max, keyword.roster?.length || 0), 0);
  assert.ok(biggest > 240, "the regression this guards against needs a roster over the old cap");
  const pool = Array.from({ length: biggest }, (_, index) => ({ name: `Hero ${index}` }));
  const data = normaliseListData({ rows: [{ label: "S", items: [] }], pool });
  assert.equal(data.pool.length, biggest);
  assert.equal(data.pool.at(-1).name, `Hero ${biggest - 1}`);
});

test("tier colours survive save normalisation and reject arbitrary values", () => {
  const data = normaliseListData({
    rows: [
      { label: "S", color: "c", items: [{ name: "Good" }] },
      { label: "X", color: "red", items: [] },
    ],
    pool: [],
  });
  assert.equal(data.rows[0].color, "c");
  assert.equal(data.rows[1].color, undefined);
});

test("maker exposes tier settings, row controls and a login prompt", () => {
  const html = renderMaker({
    title: "Test list",
    rows: [{ label: "S", color: "c", items: [{ name: "Alpha" }] }],
    pool: [{ name: "Beta" }],
    signedIn: false,
  });
  assert.match(html, /data-tier-dialog/);
  assert.match(html, /data-row-settings/);
  assert.match(html, /data-row-action="up"/);
  assert.match(html, /tier-label t-c/);
  assert.match(html, /data-maker-names/);
  assert.match(html, /data-maker-compact/);
  assert.match(html, /data-maker-remove/);
  assert.match(html, /data-maker-selection-bar/);
  assert.match(html, /data-maker-signup/);
  assert.match(html, /data-maker-unranked-count>1</);
  assert.doesNotMatch(html, /style="/);
});

// GA4: 103 activations produced 6 exports or shares in the week to 2026-11-03.
// The first placement is the only moment the visitor owns something worth
// keeping, so the two ways to keep it are offered there.
test("the first placement offers a share link and a PNG", () => {
  const html = renderMaker({
    title: "Test list",
    rows: [{ label: "S", color: "c", items: [{ name: "Alpha" }] }],
    pool: [{ name: "Beta" }],
  });
  assert.match(html, /data-maker-next[^>]*role="status"[^>]*hidden/);
  assert.match(html, /data-next-action="share"/);
  assert.match(html, /data-next-action="png"/);
  assert.match(html, /data-next-action="dismiss"/);
});

// The paid export has nothing to be measured against until a free PNG exists.
// So the offer ships hidden and the client reveals it from the export callback,
// never on load. The price and the three entitlements live in the markup so the
// claim cannot drift away from what /pricing actually sells.
test("the maker carries an export upsell that starts hidden", () => {
  const html = renderMaker({ title: "Test list", rows: [], pool: [{ name: "Beta" }] });
  assert.match(html, /data-maker-upsell[^>]*hidden/);
  assert.match(html, /href="\/pricing#creator_lifetime" data-maker-upsell-link/);
  assert.match(html, /data-maker-upsell-close/);
  assert.match(html, /3850 px/);
  assert.match(html, /One-time packs from \$19/);
  assert.doesNotMatch(html, /style="/);
});

// Answer engines quote a paragraph, not a card grid. The block has to stay in
// the 134-167 word window a citability scorer calls ideal, and it has to sit
// above the FAQ so it is the first prose a crawler reaches on the page. Real
// categories measured 150-159 words on 2026-11-05; board names move the count
// by a few words either way, so the window has room on both ends.
test("category pages open with a self-contained answer block", () => {
  const category = { slug: "games", name: "Games", emoji: "🎮", intro: "Games.", blurb: "Games." };
  const pages = ["Alpha", "Beta", "Gamma", "Delta"].map((name) => ({
    name,
    slug: name.toLowerCase(),
    path: `/tier-list/${name.toLowerCase()}`,
    category: "games",
    about: `${name} roster`,
    roster: [{ name: `${name} One` }, { name: `${name} Two` }],
    board: { S: [{ name: `${name} One` }], A: [{ name: `${name} Two` }] },
    score: 3,
  }));
  const answer = categoryAnswer(category, pages);
  const words = answer.trim().split(/\s+/).length;
  assert.ok(words >= 134 && words <= 167, `answer block is ${words} words`);
  const view = renderCategory({ site, category, pages, categories: [category] });
  assert.match(view.body, /data-answer-block/);
  assert.ok(
    view.body.indexOf("data-answer-block") < view.body.indexOf('class="faq"'),
    "answer block sits above the FAQ",
  );
});

test("shared boards keep a saved tier colour", () => {
  const view = renderShared({
    site,
    list: {
      id: "tl_color",
      title: "Colour board",
      created_at: "2026-10-27T00:00:00.000Z",
      data: JSON.stringify({
        rows: [{ label: "S", color: "c", items: [{ name: "Alpha" }] }],
        pool: [],
      }),
    },
  });
  assert.match(view.body, /tier-label t-c/);
});

test("admin item text preserves an optional starter tier", () => {
  const items = parseItems(["Pikachu | S", "Charizard | a", "Bulbasaur", "Pikachu | B"]);
  assert.deepEqual(items, [
    { name: "Pikachu", starter: "S" },
    { name: "Charizard", starter: "A" },
    { name: "Bulbasaur" },
  ]);
});

test("saved lists keep only Worker-hosted images", () => {
  const data = normaliseListData({
    rows: [
      {
        label: "S",
        items: [
          { name: "Good", image: "/api/images/u_abcd1234.png" },
          { name: "Bad", image: "https://evil.example/x.png" },
        ],
      },
    ],
    pool: [{ name: "Pool", image: "/api/images/u_wxyz9876.jpg" }],
  });
  assert.deepEqual(data.rows[0].items, [
    { name: "Good", image: "/api/images/u_abcd1234.png" },
    { name: "Bad" },
  ]);
  assert.deepEqual(data.pool[0], { name: "Pool", image: "/api/images/u_wxyz9876.jpg" });
});

test("a cited extract becomes the public source and stays unranked", () => {
  const names = Array.from({ length: 10 }, (_, index) => ({ name: `Item ${index + 1}` }));
  const page = hydrate({
    slug: "cited-probe",
    term: "cited probe tier list",
    display_name: "Cited Probe",
    category: "gaming",
    status: "approved",
    trend_score: 40,
    items_json: JSON.stringify(names),
    note: "Cited from Wikipedia. https://en.wikipedia.org/wiki/Cited_Probe checked 2026-11-04.",
  });
  assert.equal(page.roster.length, 10);
  assert.equal(page.roster.some((item) => item.starter), false);
  assert.deepEqual(page.sources, sourcesFromNote(page.note));
  assert.equal(page.sources[0].url, "https://en.wikipedia.org/wiki/Cited_Probe");
  assert.equal(page.indexable, true);
  const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], trending: [] });
  assert.match(view.body, /Wikipedia extract/);
  assert.match(view.body, /left unranked/);
});

test("auto-approved pages without a roster stay noindex with a notice", () => {
  const page = hydrate({
    slug: "empty-probe",
    term: "tier list empty probe",
    display_name: "Empty Probe",
    category: "gaming",
    status: "approved",
    trend_score: 90,
    items_json: "[]",
    first_seen_at: "2026-10-26T00:00:00.000Z",
    last_seen_at: "2026-10-26T00:00:00.000Z",
    reviewed_at: "2026-10-26T00:00:00.000Z",
  });
  assert.equal(page.roster.length, 0);
  const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], trending: [] });
  assert.match(view.meta.robots, /^noindex/);
  assert.match(view.body, /Auto-published, waiting for a roster/);
});

test("Feishu digest lists new pages with URL and how they were made", () => {
  const card = buildDigestCard(site, {
    totalPages: 64,
    newPages: [{
      slug: "apex-legends",
      display_name: "Apex Legends",
      source: "trends-seed",
      window: "now 7-d",
      item_count: 24,
      trend_score: 47,
    }],
  });
  const text = JSON.stringify(card);
  assert.match(text, /https:\/\/tier-list\.org\/tier-list\/apex-legends/);
  assert.match(text, /How: Trends seed/);
  assert.match(text, /24 items/);
  assert.doesNotMatch(text, /Approve all/);
  assert.doesNotMatch(text, /pending/i);
});

test("Feishu digest exposes one-click approval buttons when work is waiting", () => {
  const card = buildDigestCard(
    site,
    {
      totalPages: 64,
      pendingCount: 2,
      topPending: [
        { slug: "apex-legends", display_name: "Apex Legends" },
        { slug: "temtem", display_name: "Temtem" },
      ],
    },
    {
      approveAll: "https://tier-list.org/d/all-token",
      items: [{ name: "Apex Legends", url: "https://tier-list.org/d/apex-token" }],
    },
  );
  const text = JSON.stringify(card);
  assert.match(text, /Pending approval/);
  assert.match(text, /Waiting for review/);
  assert.match(text, /Approve all pending/);
  assert.match(text, /https:\/\/tier-list\.org\/d\/all-token/);
  assert.match(text, /Approve Apex Legends/);
  assert.match(text, /https:\/\/tier-list\.org\/d\/apex-token/);
});

test("Feishu digest suppresses false INGEST STALE alarm when auto-ingest is intentionally paused", () => {
  const card = buildDigestCard(site, {
    totalPages: 298,
    newPages: [],
    lastRun: { ran_at: "2026-11-25T22:30:05.000Z", source: "google-trends" },
    stale: false,
    ingestPaused: true,
    ageHours: 240,
  });
  const text = JSON.stringify(card);
  assert.doesNotMatch(text, /INGEST STALE/);
  assert.doesNotMatch(text, /ingest is stale/);
  assert.match(text, /auto-ingest paused/);
});

test("digestDecisionLinks issues one all token and one token per pending item", async () => {
  const inserts = [];
  const db = {
    prepare(sql) {
      assert.match(sql, /INSERT INTO decision_tokens/);
      return {
        bind(...args) {
          inserts.push(args);
          return { run: async () => ({ success: true }) };
        },
      };
    },
  };
  const links = await digestDecisionLinks(db, "https://tier-list.org/", [
    { id: 7, display_name: "Apex" },
    { id: 8, slug: "temtem" },
  ]);
  assert.equal(inserts.length, 3);
  assert.match(links.approveAll, /^https:\/\/tier-list\.org\/d\//);
  assert.equal(links.items.length, 2);
  assert.match(links.items[0].url, /^https:\/\/tier-list\.org\/d\//);
  assert.match(links.items[1].url, /^https:\/\/tier-list\.org\/d\//);
});

test("approve-all reports the pre-update pending count, not D1 meta.changes", async () => {
  let updated = false;
  const db = {
    prepare(sql) {
      if (sql.startsWith("SELECT COUNT(*)")) {
        return { first: async () => ({ n: 147 }) };
      }
      return {
        bind: () => ({
          run: async () => {
            updated = true;
            return { meta: { changes: 134 } };
          },
        }),
      };
    },
  };
  const count = await approveAllPending(db, new Date("2026-10-26T00:00:00Z"));
  assert.equal(count, 147);
  assert.equal(updated, true);
});

test("seeding does not rewrite reviewed_at when nothing changed", async () => {
  // sitemap lastmod is read from reviewed_at. If the seed bumps it on every run
  // the whole site claims to have changed on every deploy, and Google stops
  // trusting the one recrawl-priority signal the 113 unknown boards depend on.
  const seen = [];
  const db = {
    prepare(sql) {
      seen.push(sql);
      return { bind: () => ({ run: async () => ({ meta: { changes: 0 } }) }) };
    },
  };
  await seedCurated(db, "2026-10-27T00:00:00.000Z");
  assert.ok(seen.length > 0, "expected the seed to touch the database");
  for (const sql of seen) {
    assert.match(sql, /ON CONFLICT\(slug\) DO UPDATE/, "seed should upsert, not blind-insert");
    assert.match(
      sql,
      /WHERE keywords\.display_name IS NOT excluded\.display_name[\s\S]*OR keywords\.category IS NOT excluded\.category/,
      "seed must only rewrite a row when its name or category changed",
    );
  }
});

test("ingest only auto-publishes curated pages", async () => {
  const inserts = [];
  const db = {
    prepare(sql) {
      return {
        bind(...args) {
          return {
            first: async () => undefined,
            run: async () => {
              if (sql.startsWith("INSERT INTO keywords")) inserts.push(args);
              return { meta: {} };
            },
          };
        },
      };
    },
  };

  await ingestObservation(db, {
    term: "tier list brand new game",
    score: 12,
    window: "now 7-d",
    source: "test",
    observedAt: "2026-10-27T00:00:00.000Z",
    autoPublish: true,
  });
  assert.equal(inserts.length, 1);
  assert.equal(inserts[0][0], "brand-new-game");
  assert.equal(inserts[0][4], "pending");

  inserts.length = 0;
  await ingestObservation(db, {
    term: "tier list genshin impact",
    score: 40,
    window: "now 7-d",
    source: "test",
    observedAt: "2026-10-27T00:00:00.000Z",
    autoPublish: true,
  });
  assert.equal(inserts.length, 1);
  assert.equal(inserts[0][0], "genshin-impact");
  assert.equal(inserts[0][4], "approved");
});

test("community tier thresholds are monotonic", () => {
  assert.equal(nearestTier(4.5), "S");
  assert.equal(nearestTier(3.5), "A");
  assert.equal(nearestTier(2.5), "B");
  assert.equal(nearestTier(1.5), "C");
  assert.equal(nearestTier(0.5), "D");
  assert.equal(nearestTier(0), "F");
});

test("sitemap includes pages and only categories with at least three boards", () => {
  const pages = [
    { path: "/tier-list/genshin-impact", reviewedAt: "2026-10-26T00:00:00.000Z", score: 62 },
    { path: "/tier-list/naruto", reviewedAt: "2026-10-26T00:00:00.000Z", score: 5 },
  ];
  const xml = sitemapXml(site, pages, [
    { slug: "gaming", count: 2 },
    { slug: "anime-manga", count: 3 },
  ]);
  assert.match(xml, /https:\/\/tier-list\.org\/tier-list\/genshin-impact/);
  assert.match(xml, /https:\/\/tier-list\.org\/tier-lists\/anime-manga/);
  assert.doesNotMatch(xml, /tier-lists\/gaming/);
  assert.doesNotMatch(xml, /admin/);
  const robots = robotsTxt(site);
  assert.match(robots, /Disallow: \/admin/);
  assert.match(robots, /Sitemap: https:\/\/tier-list\.org\/sitemap\.xml/);
});

test("llms.txt says what the shortlist actually is and points at the full index", () => {
  const pages = Array.from({ length: 30 }, (_, index) => ({
    name: `Board ${index}`,
    path: `/tier-list/board-${index}`,
    about: `About board ${index}.`,
  }));
  const brief = llmsTxt(site, pages);
  // The list is trend_score DESC, not by date. Calling it "recently published"
  // was a lie an assistant would repeat.
  assert.doesNotMatch(brief, /Recently published/i);
  assert.match(brief, /Highest trend score right now/);
  // Without this line an assistant reading the 24-board brief cannot reach the other 6.
  assert.match(brief, /Full index of all 30 boards: https:\/\/tier-list\.org\/llms-full\.txt/);
  assert.equal(brief.match(/^- \[Board /gm).length, 24);
  const full = llmsFullTxt(site, pages);
  assert.equal(full.match(/^- Board \d+: /gm).length, 30);
});

test("shared list rendering escapes hostile titles and item names", () => {
  const hostile = '<img src=x onerror=alert(1)>';
  const list = {
    id: "tl_test",
    title: `</script>${hostile}`,
    created_at: "2026-10-26T00:00:00.000Z",
    data: JSON.stringify({
      rows: [{ label: `</script>${hostile}`, items: [{ name: hostile }] }],
      pool: [{ name: hostile }],
    }),
  };
  const view = renderShared({ site, list });
  assert.doesNotMatch(view.body, /<img src=x/);
  assert.match(view.body, /&lt;img src=x onerror=alert\(1\)&gt;/);
  const document = renderDocument({
    site,
    meta: view.meta,
    schema: view.schema,
    body: view.body,
    nonce: "n",
    viewer: null,
    path: "/t/tl_test",
  });
  assert.doesNotMatch(document, /<img src=x/);
  assert.match(document, /<title>[\s\S]*&lt;\/script&gt;/);
});

test("maker JSON cannot break out of its script tag", () => {
  const hostile = "</script><img src=x onerror=alert(1)>";
  const html = renderMaker({
    title: hostile,
    board: { S: [{ name: hostile }], A: [], B: [], C: [], D: [], F: [], unranked: [] },
    pool: [],
  });
  assert.doesNotMatch(html, /<\/script><img/i);
  assert.match(html, /\\u003c\/script/i);
});

test("keyword page carries the full module set and no inline styles", () => {
  const page = hydrate({
    slug: "genshin-impact",
    display_name: "Genshin Impact",
    category: "gaming",
    status: "approved",
    trend_score: 62,
    first_seen_at: "2026-10-26T00:00:00.000Z",
    last_seen_at: "2026-10-26T00:00:00.000Z",
    reviewed_at: "2026-10-26T00:00:00.000Z",
  });
  const counts = new Map([
    ["neuvillette", { total: 4, tiers: { S: 4 }, communityTier: "S", average: 5 }],
  ]);
  const view = renderKeyword({ site, page, counts, updates: [], related: [], trending: [] });
  for (const id of ["board", "maker", "vote", "picks", "method", "faq", "updates", "related"]) {
    assert.match(view.body, new RegExp(`id="${id}"`));
  }
  assert.match(view.body, /<h1>Genshin Impact Tier List<\/h1>/);
  assert.doesNotMatch(view.body, /style="/);
  assert.ok(view.meta.title.length <= 65, view.meta.title);
  assert.ok(view.meta.description.length <= 158, view.meta.description);
  // One mount point per row, no buttons: a 706-item board would otherwise ship
  // 4,236 copies of a control that needs this script to work at all.
  assert.equal((view.body.match(/data-vote-group/g) || []).length, page.roster.length);
  assert.equal((view.body.match(/data-vote /g) || []).length, 0);
  assert.equal((view.body.match(/data-item-row/g) || []).length, page.roster.length);
});

test("publish gate requires ten named items", () => {
  assert.equal(canPublish({ roster: new Array(9).fill({ name: "x" }) }), false);
  assert.equal(canPublish({ roster: new Array(MIN_ITEMS).fill({ name: "x" }) }), true);
  assert.equal(canPublish(null), false);
});

test("same-origin is strict in production and flexible on localhost/preview", () => {
  const production = new Request("https://tier-list.org/api/auth/verify", {
    method: "POST",
    headers: { origin: "https://tier-list.org" },
  });
  const evil = new Request("https://tier-list.org/api/auth/verify", {
    method: "POST",
    headers: { origin: "https://evil.example" },
  });
  assert.equal(sameOrigin(production, site), true);
  assert.equal(sameOrigin(evil, site), false);

  const local = new Request("http://localhost:8787/api/lists", {
    method: "POST",
    headers: { origin: "http://localhost:8787" },
  });
  assert.equal(sameOrigin(local, site), true);
  const preview = new Request("https://tier-list-org.example.workers.dev/api/votes", {
    method: "POST",
    headers: { origin: "https://tier-list-org.example.workers.dev" },
  });
  assert.equal(sameOrigin(preview, site), true);

  const devSite = createSiteConfig({ SITE_ORIGIN: "http://localhost:8787" });
  const rewritten = new Request("http://tier-list.org/api/votes", {
    method: "POST",
    headers: { origin: "http://tier-list.org" },
  });
  assert.equal(sameOrigin(rewritten, devSite), true);
  assert.equal(sameOrigin(evil, devSite), false);
});

test("trend payload parsing filters codes and scores breakout", () => {
  const text = `)]}'
{"default":{"rankedList":[
  {"rankedKeyword":[{"query":"tier list anime adventures","formattedValue":"100","value":100},{"query":"anime adventures codes","formattedValue":"Breakout","value":0}]},
  {"rankedKeyword":[{"query":"tier list clover rpg","formattedValue":"Breakout","value":0}]}
]}}`;
  const parsed = parseWidgetPayload(text);
  assert.deepEqual(parsed.top.map((row) => row.term), ["tier list anime adventures"]);
  assert.equal(parsed.rising.length, 1);
  assert.ok(scoreFor("Breakout", "rising") >= 80);
  assert.ok(scoreFor("+3,600%", "rising") > scoreFor("+50%", "rising"));
});

test("every curated page has a unique slug and a real roster", () => {
  const slugs = new Set();
  for (const keyword of KEYWORDS) {
    assert.ok(!slugs.has(keyword.slug), `duplicate slug ${keyword.slug}`);
    slugs.add(keyword.slug);
    assert.ok(keyword.roster.length >= MIN_ITEMS, `${keyword.slug} has ${keyword.roster.length} items`);
    const names = new Set();
    const keys = new Set();
    for (const entry of keyword.roster) {
      const name = Array.isArray(entry) ? entry[0] : entry?.name || entry;
      assert.ok(name && name.trim(), `${keyword.slug} has an empty item`);
      assert.ok(!names.has(name.toLowerCase()), `${keyword.slug} repeats ${name}`);
      names.add(name.toLowerCase());
      const key = itemKey(name);
      assert.ok(key, `${keyword.slug} has an item with an empty vote key: ${name}`);
      assert.ok(!keys.has(key), `${keyword.slug} collides on vote key ${key}: ${name}`);
      keys.add(key);
      if (Array.isArray(entry)) assert.ok(TIERS.includes(entry[1]), `${keyword.slug} has bad tier`);
    }
  }
});

test("the five-star Arknights board does not list the six-star Archetto", () => {
  const board = KEYWORD_BY_SLUG.get("arknights-5-stars");
  const names = new Set(board.roster.map((entry) => (Array.isArray(entry) ? entry[0] : entry)));
  assert.ok(!names.has("Archetto"), "Archetto is a 6-star operator and cannot sit on a 5-star board");
  assert.ok(names.has("Executor"), "the replacement 5-star Executor is missing");
});

test("page metadata is clamped and canonical is self-referential", () => {
  const meta = pageMeta({
    site,
    title: "A".repeat(100),
    description: "D".repeat(400),
    path: "/tier-list/example",
  });
  assert.ok(meta.title.length <= 60);
  assert.ok(meta.description.length <= 158);
  assert.equal(meta.canonical, "https://tier-list.org/tier-list/example");
});

test("a board title claims the tier span instead of the roster size", () => {
  assert.equal(boardTitle("Diablo 4", 12, true), "Diablo 4 Tier List — S to F Rankings & Free Maker");
  // The roster count must never reach the snippet: it advertised thinness on
  // the head queries that carry the traffic.
  assert.ok(!boardTitle("Dota 2", 43, true).includes("Items"), boardTitle("Dota 2", 43, true));
  assert.ok(!boardTitle("Dota 2", 43, true).includes("43"), boardTitle("Dota 2", 43, true));
  // A long subject drops the maker claim before it drops a word.
  const long = boardTitle("Neverness to Everness Characters", 24, true);
  assert.ok(long.length <= 60, long);
  assert.ok(long.startsWith("Neverness to Everness Characters Tier List"), long);
  assert.ok(!long.includes("…"), long);
  // An unranked board must not claim tiers it does not have.
  assert.ok(!boardTitle("Fruit", 30, false).includes("Ranked"));
  assert.match(boardTitle("Fruit", 30, false), /Unranked Roster/);
});

test("every published board ships a title inside the snippet window", () => {
  const published = KEYWORDS.filter((keyword) => (keyword.roster || []).length >= MIN_ITEMS);
  assert.ok(published.length > 100, "expected the whole board set");
  const tooShort = published.filter((keyword) => {
    const ranked = keyword.roster.some((item) => (Array.isArray(item) ? item[1] : item?.starter));
    return (keyword.seoTitle || boardTitle(keyword.name, keyword.roster.length, ranked)).length < 40;
  });
  assert.deepEqual(tooShort.map((keyword) => keyword.slug), []);
});


test("every guide ships its own snippet inside the snippet window", () => {
  // A guide inherits no template, so its title and description are the only
  // copy in the result list. Overrunning the window means Google rewrites them.
  for (const post of BLOG_POSTS) {
    const { meta } = renderBlogPost({ site, post });
    const where = `/blog/${post.slug}`;
    assert.ok(meta.title.length <= TITLE_MAX, `${where}: title ${meta.title.length} chars`);
    assert.ok(
      meta.description.length >= 120 && meta.description.length <= DESCRIPTION_MAX,
      `${where}: description ${meta.description.length} chars`,
    );
    assert.ok(!meta.description.endsWith("…"), `${where} ships a truncated description`);
  }
});

test("a guide shows the finished export before it asks the reader to drag anything", () => {
  // Most posts have no board of their own, and a post without a roster must
  // not invent a preview: an empty frame is worse than no frame.
  for (const post of BLOG_POSTS) {
    const withoutBoard = renderBlogPost({ site, post });
    assert.ok(!withoutBoard.body.includes('class="export-preview"'), `${post.slug} previews a board it does not have`);
    const board = {
      S: [{ name: `Alpha ${post.slug}` }],
      A: [{ name: "Beta" }, { name: "Gamma" }],
      B: [{ name: "Delta" }, { name: "Epsilon" }],
      C: [{ name: "Zeta" }],
      D: [{ name: "Eta" }],
      F: [{ name: "Theta" }],
      unranked: [],
    };
    const view = renderBlogPost({ site, post, makerPage: { slug: "demo", name: "Demo", board } });
    const toolAt = view.body.indexOf('id="try-it"');
    const previewAt = view.body.indexOf('class="export-preview"');
    const makerAt = view.body.indexOf('<div class="maker-shell" data-maker ');
    assert.ok(previewAt > toolAt && makerAt > previewAt, `${post.slug}: preview is not between the tool head and the editor`);
    // The caption counts what is on the board, so it cannot describe a
    // different roster from the one the editor loads.
    assert.match(view.body, /8 names across 6 tiers/);
    assert.match(view.body, /Alpha /);
  }
});

test("twenty long-form guides each expose an inline maker", () => {
  assert.equal(BLOG_POSTS.length, 20);
  const slugs = new Set();
  for (const post of BLOG_POSTS) {
    assert.ok(!slugs.has(post.slug), `duplicate blog slug ${post.slug}`);
    slugs.add(post.slug);
    const words = [post.intro, ...post.sections.map((section) => section.html)]
      .join(" ")
      .replace(/<[^>]+>/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(words >= 1000, `${post.slug} has ${words} words`);
    const ids = new Set();
    for (const section of post.sections) {
      assert.ok(section.id && !ids.has(section.id), `${post.slug} repeats section ${section.id}`);
      ids.add(section.id);
    }
    const view = renderBlogPost({ site, post });
    assert.equal(view.includeMaker, true);
    // The maker markup carries fixed ids, so two instances on one page would
    // collide and the client would bind the first and ignore the second.
    assert.equal(occurrences(view.body, '<div class="maker-shell" data-maker '), 1, `${post.slug} maker count`);
    assert.equal(occurrences(view.body, 'id="maker-title"'), 1, `${post.slug} maker-title count`);
    assert.equal(occurrences(view.body, 'id="try-it"'), 1, `${post.slug} try-it count`);
    // Embedded mid-article, not stapled to the end: a reader who stops early
    // should still meet the tool.
    const toolAt = view.body.indexOf('id="try-it"');
    const lastSection = post.sections.at(-1).id;
    assert.ok(toolAt < view.body.indexOf(`id="${lastSection}"`), `${post.slug} tool sits after the article`);
    assert.match(view.body, /class="toc-inline/, `${post.slug} has no in-flow TOC`);
    assert.match(view.body, /id="keep-ranking"/, `${post.slug} missing Keep Ranking discovery strip`);
  }
});

test("all ten 2026 GEO comparison guides ship >= 1100 words, Quick Verdict, tables, FAQPage JSON-LD, and live starter boards", async () => {
  const geoSlugs = [
    "best-free-tier-list-maker-2026",
    "tiermaker-alternative-no-login-2026",
    "best-tier-list-maker-youtube-4k-2026",
    "best-alignment-chart-maker-2026",
    "best-anime-tier-list-maker-2026",
    "best-mobile-tier-list-maker-2026",
    "best-discord-community-tier-list-2026",
    "best-classroom-tier-list-maker-2026",
    "tier-list-maker-no-watermark-2026",
    "tier-list-maker-benchmark-2026",
  ];
  const env = {
    SITE_ORIGIN: "https://tier-list.org",
    FALLBACK_KEYWORDS: "true",
    DB: { prepare() { throw new Error("Offline fixture"); } },
  };
  for (const slug of geoSlugs) {
    const post = BLOG_POSTS.find((entry) => entry.slug === slug);
    assert.ok(post, `missing GEO post ${slug}`);
    const words = [post.intro, ...post.sections.map((section) => section.html)]
      .join(" ")
      .replace(/<[^>]+>/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(words >= 1100, `${slug} has only ${words} words (expected >= 1100)`);
    assert.ok(post.description.length >= 120 && post.description.length <= 155, `${slug} description length ${post.description.length}`);
    assert.ok(post.boards.length >= 3, `${slug} needs >= 3 boards`);
    assert.ok(post.verdict?.winner, `${slug} missing verdict`);
    assert.ok(post.faq?.length >= 3, `${slug} needs >= 3 FAQ entries`);

    const response = await worker.fetch(new Request(`https://tier-list.org/blog/${slug}`), env, { waitUntil() {} });
    assert.equal(response.status, 200, `${slug} HTTP status`);
    const html = await response.text();
    assert.match(html, /class="geo-verdict"/, `${slug} missing Quick Verdict card`);
    assert.match(html, /class="table-wrap"><table class="cmp-table"/, `${slug} missing comparison table`);
    assert.match(html, /id="guide-faq"/, `${slug} missing visible FAQ accordion`);
    assert.match(html, /"@type":"FAQPage"/, `${slug} missing FAQPage JSON-LD`);
    assert.match(html, /class="export-preview"/, `${slug} did not load a ranked starter board into embedded maker`);
    assert.match(html, /data-maker-nudge[^>]*hidden/, `${slug} missing hidden non-intrusive CRO nudge`);
    assert.match(html, /id="keep-ranking"/, `${slug} missing Keep Ranking strip`);
    // Verify no heading-level skips across the entire rendered blog document.
    const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((m) => Number(m[1]));
    assert.equal(levels.filter((l) => l === 1).length, 1, `${slug} h1 count`);
    levels.reduce((prev, level, idx) => {
      assert.ok(level <= prev + 1, `${slug} heading ${idx} jumps h${prev} -> h${level}`);
      return level;
    }, 0);
  }
  const indexRes = await worker.fetch(new Request("https://tier-list.org/blog"), env, { waitUntil() {} });
  assert.equal(indexRes.status, 200);
  const indexHtml = await indexRes.text();
  assert.match(indexHtml, /data-blog-filters/, "/blog missing category filter chips");
  assert.match(indexHtml, /2026 Tool Comparisons &amp; GEO Guides/, "/blog missing highlighted comparisons section");

  const sitemapRes = await worker.fetch(new Request("https://tier-list.org/sitemap.xml"), env, { waitUntil() {} });
  assert.equal(sitemapRes.status, 200);
  const sitemapBody = await sitemapRes.text();
  for (const slug of geoSlugs) {
    assert.ok(sitemapBody.includes(`<loc>https://tier-list.org/blog/${slug}</loc>`), `sitemap missing /blog/${slug}`);
  }
});

function occurrences(haystack, needle) {
  return haystack.split(needle).length - 1;
}

test("every guide opens with scannable key points and its own method card", () => {
  // A 1,000-word article that only offers prose loses the reader who scans.
  // The points must exist, be short enough to scan, and be unique per post so
  // ten guides cannot share one template line.
  const seen = new Set();
  for (const post of BLOG_POSTS) {
    assert.equal(post.takeaways?.length, 3, `${post.slug} key points`);
    for (const point of post.takeaways) {
      assert.ok(point.length >= 40 && point.length <= 140, `${post.slug}: "${point}" is ${point.length} chars`);
      assert.ok(!seen.has(point), `${post.slug} repeats another post's key point`);
      seen.add(point);
    }
    const view = renderBlogPost({ site, post });
    assert.match(view.body, /class="article-points"/, `${post.slug} renders no key points`);
    assert.match(view.body, /How this guide was made/, `${post.slug} renders no method card`);
    // The word count on screen is measured, not typed. If it disagreed with the
    // prose the "how this was made" box would be a claim the page cannot keep.
    const words = [post.intro, ...post.sections.map((section) => section.html)]
      .join(" ")
      .replace(/<[^>]+>/g, " ")
      .split(/\s+/)
      .filter(Boolean).length;
    assert.ok(view.body.includes(`${words} words`), `${post.slug} states the wrong word count`);
    assert.equal(view.schema[1].wordCount, words);
    assert.ok(view.schema[1].timeRequired.startsWith("PT"));
  }
});

test("a guide links only boards that exist and are indexable", () => {
  for (const post of BLOG_POSTS) {
    const view = renderBlogPost({ site, post });
    const at = view.body.indexOf('id="boards-in-guide"');
    // Every guide is a landing page too: a reader who finishes it must have a
    // live board to open, or the article is a dead end.
    assert.ok(at > 0, `${post.slug} ends without a board to open`);
    const block = view.body.slice(at);
    assert.ok((block.match(/class="chip" href="\/tier-list\//g) || []).length >= 2, `${post.slug} offers fewer than two boards`);
    for (const match of block.matchAll(/href="\/tier-list\/([a-z0-9-]+)"/g)) {
      assert.ok(KEYWORD_BY_SLUG.has(match[1]), `${post.slug} links missing board ${match[1]}`);
      assert.ok(!(match[1] in RETIRED_PAGES), `${post.slug} links retired board ${match[1]}`);
    }
  }
});


test("Trends long-tail aliases fold into existing core boards", () => {
  assert.ok(Object.keys(QUERY_ALIASES).length >= 100);
  for (const [term, slug] of Object.entries(QUERY_ALIASES)) {
    assert.ok(KEYWORD_BY_SLUG.has(slug), `${term} points at missing ${slug}`);
    // A 301 that lands on a 404 is worse than no redirect at all.
    assert.ok(!(slug in PENDING_PAGES), `${term} redirects to pending ${slug}`);
    assert.ok(!(slug in RETIRED_PAGES), `${term} redirects to retired ${slug}`);
    assert.equal(ALIAS_TO_SLUG.get(canonicalTerm(term)), slug);
  }
});

test("no board title gets cut off with an ellipsis", () => {
  // withBrand truncates with "…" once the title passes TITLE_MAX, which turns
  // the snippet into "…, Free Maker" and wastes the words that earn the click.
  // Hand-written seoTitles are the ones that drift, so check them directly.
  for (const keyword of KEYWORDS) {
    const title = withBrand(keyword.seoTitle || keyword.name, TITLE_MAX);
    assert.ok(
      !title.includes("…"),
      `${keyword.slug} title is ${String(keyword.seoTitle || keyword.name).length} chars and truncates`,
    );
    assert.ok(title.length <= TITLE_MAX, `${keyword.slug} title is ${title.length} chars`);
  }
  // Generated titles must fit by construction, not by luck.
  for (const keyword of KEYWORDS) {
    const generated = boardTitle(keyword.name, (keyword.roster || []).length, true);
    assert.ok(!generated.includes("…"), `${keyword.slug} generated title truncates`);
    assert.ok(generated.length <= TITLE_MAX, `${keyword.slug} generated title is ${generated.length} chars`);
  }
});

test("a typed query keeps its words when it becomes a path", () => {
  assert.equal(slugFromQuery("valorant tier list"), "valorant-tier-list");
  assert.equal(slugFromQuery("Tier List   Valorant"), "tier-list-valorant");
  assert.equal(slugFromQuery("d4 s15 tier list"), "d4-s15-tier-list");
  // slugFromTerm collapses the query onto the board; the two must stay distinct
  // or the redirect would be a no-op.
  assert.equal(slugFromTerm("valorant tier list"), "valorant");
  // Every alias that names a different board must produce a path that differs
  // from that board, otherwise the typed form would silently 404.
  for (const [term, slug] of Object.entries(QUERY_ALIASES)) {
    const typed = slugFromQuery(term);
    if (typed === slug) continue;
    assert.ok(typed.length > 0, `${term} produced an empty path`);
    assert.ok(!KEYWORD_BY_SLUG.has(typed), `${term} typed path shadows a real board`);
  }
});

test("every curated board is publishable and every slug is unique", () => {
  const seen = new Set();
  for (const keyword of KEYWORDS) {
    assert.ok(!seen.has(keyword.slug), `duplicate curated slug: ${keyword.slug}`);
    seen.add(keyword.slug);
    assert.ok(
      (keyword.roster || []).length >= MIN_ITEMS,
      `${keyword.slug} has ${(keyword.roster || []).length} items, needs ${MIN_ITEMS}`,
    );
  }
});

test("no curated roster repeats the same item", () => {
  for (const keyword of KEYWORDS) {
    const seen = new Set();
    for (const entry of keyword.roster || []) {
      const raw = Array.isArray(entry) ? entry[0] : entry?.name || entry;
      const name = String(raw).trim().toLowerCase();
      assert.ok(!seen.has(name), `${keyword.slug} repeats ${name}`);
      seen.add(name);
    }
  }
});

test("curation lists are disjoint and every redirect lands on a publishable page", () => {
  const curated = new Set(KEYWORDS.map((keyword) => keyword.slug));
  for (const slug of Object.keys(PAGE_REDIRECTS)) {
    assert.ok(!curated.has(slug), `redirect source is curated: ${slug}`);
    assert.ok(!(slug in RETIRED_PAGES), `redirect source is retired: ${slug}`);
    assert.ok(!(slug in PENDING_PAGES), `redirect source is pending: ${slug}`);
  }
  for (const [slug, target] of Object.entries(PAGE_REDIRECTS)) {
    const page = KEYWORD_BY_SLUG.get(target);
    assert.ok(page, `${slug} redirects to missing ${target}`);
    assert.ok((page.roster || []).length >= MIN_ITEMS, `${slug} redirects to a thin page: ${target}`);
  }
  for (const [slug, reason] of Object.entries(RETIRED_PAGES)) {
    assert.ok(!curated.has(slug), `retired slug is curated: ${slug}`);
    assert.ok(reason.length > 20, `${slug} needs a real reason`);
  }
  for (const slug of Object.keys(PENDING_PAGES)) {
    assert.ok(!curated.has(slug), `pending slug is curated: ${slug}`);
  }
});


test("alignment validation accepts presets and rejects thin or duplicate grids", () => {
  for (const preset of Object.values(ALIGNMENT_PRESETS)) {
    const chart = normaliseAlignment(preset);
    assert.equal(chart.cells.length, 9);
    assert.ok(chart.cells.reduce((sum, cell) => sum + cell.length, 0) >= 1);
  }
  assert.throws(() => normaliseAlignment({ cells: blankAlignmentCells().slice(0, 8) }), /exactly 9/);
  assert.throws(() => normaliseAlignment({ cells: blankAlignmentCells() }), /at least one item/);
  const duplicate = blankAlignmentCells();
  duplicate[0] = ["Pizza"];
  duplicate[4] = ["pizza"];
  assert.throws(() => normaliseAlignment({ cells: duplicate }), /more than once/);
});

test("alignment maker renders nine editable cells and an export", () => {
  const view = renderAlignmentMaker({ site });
  assert.equal((view.body.match(/data-cell=/g) || []).length, 9);
  assert.match(view.body, /<h1>Alignment Chart Maker<\/h1>/);
  assert.match(view.body, /data-alignment-download/);
  assert.match(view.body, /data-alignment-save/);
  assert.match(view.body, /id="alignment-presets"/);
  assert.doesNotMatch(view.body, /style="/);
  assert.equal(view.includeAlignment, true);
  assert.ok(view.schema.length >= 3);
  assert.ok(sitemapXml(site, [], []).includes("/alignment-chart-maker"));
});

test("shared alignment charts escape hostile text and stay noindex", () => {
  const cells = blankAlignmentCells();
  cells[0] = ["</script><img src=x onerror=alert(1)>"];
  const view = renderAlignmentChart({
    site,
    chart: {
      id: "ac_abcdefgh",
      title: "</h1><script>alert(1)</script>",
      yAxis: "Good",
      xAxis: "Chaos",
      cells,
      createdAt: "2026-10-27T00:00:00.000Z",
    },
  });
  assert.doesNotMatch(view.body, /<script>alert\(1\)<\/script>/);
  assert.doesNotMatch(view.body, /<img src=x/);
  assert.match(view.body, /&lt;\/script&gt;/);
  assert.match(view.meta.robots, /noindex/);
  assert.equal(view.includeAlignment, false);
});

test("template library exposes maker links and category filters", () => {
  const view = renderTemplates({
    site,
    pages: [
      {
        slug: "apex-legends",
        name: "Apex Legends",
        category: "gaming",
        about: "A board",
        roster: [
          { name: "Wraith", starter: "S" },
          { name: "Bangalore", starter: "A" },
          { name: "Lifeline", starter: "B" },
          { name: "Pathfinder", starter: "C" },
        ],
      },
    ],
    categories: [{ slug: "gaming", name: "Gaming", emoji: "🎮", count: 1 }],
  });
  assert.match(view.body, /\/tier-list-maker\?list=apex-legends/);
  assert.match(view.body, /\/templates\/gaming/);
  assert.match(view.body, /Use this template/);
  assert.match(view.body, /class="template-art"/);
  assert.match(view.body, /cover-band cover-s/);
  assert.match(view.body, /cover-band cover-a/);
  assert.match(view.body, /cover-band cover-b/);
  assert.match(view.body, /cover-band cover-c/);
  assert.doesNotMatch(view.body, /cover-band cover-s[\s\S]*cover-band cover-s/);
});

test("template library uses downloaded preview art when available", () => {
  const view = renderTemplates({
    site,
    pages: [{
      slug: "genshin-impact",
      name: "Genshin Impact",
      category: "gaming",
      about: "A board",
      roster: [{ name: "Amber", starter: "S" }],
    }],
    categories: [{ slug: "gaming", name: "Gaming", emoji: "🎮", count: 1 }],
  });
  assert.match(view.body, /class="template-art cover-grid"/);
  assert.match(view.body, /\/covers\/genshin-impact\/1\.webp/);
  assert.match(view.body, /alt="Genshin Impact preview 1"/);
  assert.equal((view.body.match(/<img /g) || []).length, 4);
  assert.doesNotMatch(view.body, /cover-band/);
});

test("a category template page answers the template question and declares its FAQ", () => {
  const musicPages = ["Artist A", "Artist B", "Artist C"].map((name, index) => ({
    slug: `music-${index}`,
    name,
    category: "music",
    about: "A board",
    roster: [{ name: `${name} item`, starter: "S" }],
  }));
  const view = renderTemplates({
    site,
    pages: musicPages,
    categories: [{ slug: "music", name: "Music", emoji: "🎵", count: 3 }],
    activeCategory: "music",
  });
  // The page has to answer "what do I get" in prose, not only in cards.
  assert.match(view.body, /data-answer-block/);
  assert.match(
    view.body,
    /There are 3 Music boards you can open as a template right now, covering 3 named picks/,
  );
  assert.match(view.body, /Filling in a music tier list template/);
  assert.match(view.body, /Step 1/);
  assert.match(view.body, /Music template questions/);
  // The copy is per category, not one shared block reused everywhere.
  assert.match(view.body, /three different things that get confused constantly/);
  // And it points at the sibling directory page instead of cannibalising it.
  assert.match(view.body, /\/tier-lists\/music/);
  const faq = view.schema.find((entry) => entry["@type"] === "FAQPage");
  assert.ok(faq, "category template page declares a FAQPage");
  assert.equal(faq.mainEntity.length, 4);
  assert.equal(faq.mainEntity[0]["@type"], "Question");
});

test("the template index defines the term but does not borrow category copy", () => {
  const view = renderTemplates({
    site,
    pages: [{
      slug: "apex-legends",
      name: "Apex Legends",
      category: "gaming",
      about: "A board",
      roster: [{ name: "Wraith", starter: "S" }],
    }],
    categories: [{ slug: "gaming", name: "Gaming", emoji: "🎮", count: 1 }],
  });
  assert.match(view.body, /A tier list template is a ready-made board/);
  assert.match(view.body, /Tier list template questions/);
  // The three-step method belongs to a category page, not to the hub.
  assert.doesNotMatch(view.body, /Filling in a/);
  assert.doesNotMatch(view.body, /three different things that get confused/);
  const faq = view.schema.find((entry) => entry["@type"] === "FAQPage");
  assert.ok(faq, "the hub declares its own FAQPage");
  assert.equal(faq.mainEntity.length, 4);
});

test("the maker page names the search synonyms instead of assuming one", () => {
  const view = renderMakerPage({
    site,
    board: { S: [], A: [], B: [], C: [], D: [], F: [], unranked: [{ name: "Pizza" }] },
    title: "Tier list maker",
    pages: [{ slug: "apex-legends", name: "Apex Legends", roster: [{ name: "Wraith" }] }],
  });
  // The head terms are synonyms; a page that only says "tier list maker" answers
  // one of the three searches it could rank for.
  assert.match(view.body, /data-answer-block/);
  assert.match(view.body, /a tier maker and a tier list creator are the same tool/);
  assert.match(view.body, /href="\/templates"/);
  assert.match(view.body, /href="\/tier-lists"/);
  const faq = view.schema.find((entry) => entry["@type"] === "FAQPage");
  assert.ok(faq, "the maker page declares a FAQPage");
  assert.match(faq.mainEntity[0].name, /Is a tier maker the same thing as a tier list maker/);
  assert.ok(
    faq.mainEntity.some((entry) => /What is a tier list website/.test(entry.name)),
    "the FAQ answers the tier list website query",
  );
  assert.equal(faq.mainEntity.length, 9);
});

test("embed renderer escapes hostile titles and is read-only", () => {
  const html = renderEmbed({
    site,
    list: {
      id: "tl_test",
      title: "</script><img src=x onerror=alert(1)>",
      data: JSON.stringify({ rows: [{ label: "S", items: [{ name: "Pizza" }] }], pool: [] }),
    },
  });
  assert.doesNotMatch(html, /<img src=x/);
  assert.match(html, /Pizza/);
  assert.match(html, /noindex/);
  assert.doesNotMatch(html, /<script/);
});

test("a board page never skips a heading level", () => {
  // The footer column labels were <h4>, so every page jumped h2 -> h4 at the
  // bottom and an external on-page audit flagged it. Walk the whole document.
  const keyword = KEYWORDS.find((entry) => entry.slug === "pokemon-go") || KEYWORDS[0];
  const view = renderKeyword({ site, page: curatedPage(keyword), counts: new Map(), updates: [], related: [], trending: [] });
  const document = renderDocument({ site, meta: view.meta, schema: view.schema, body: view.body, nonce: "n", path: "/" });
  const levels = [...document.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  assert.equal(levels.filter((level) => level === 1).length, 1, "expected exactly one h1");
  levels.reduce((previous, level, index) => {
    assert.ok(level <= previous + 1, `heading ${index} jumps from h${previous} to h${level}`);
    return level;
  }, 0);
});

test("no anchor renders without an href", () => {
  // The maker's "Open" control was an <a> that only got its href from JS after a
  // save, so Lighthouse flagged it as a non-crawlable link and docked SEO to 92.
  const keyword = KEYWORDS.find((entry) => entry.slug === "pokemon-go") || KEYWORDS[0];
  const view = renderKeyword({ site, page: curatedPage(keyword), counts: new Map(), updates: [], related: [], trending: [] });
  const document = renderDocument({ site, meta: view.meta, schema: view.schema, body: view.body, nonce: "n", path: "/" });
  const anchors = [...document.matchAll(/<a\b[^>]*>/g)].map((match) => match[0]);
  assert.ok(anchors.length > 10, "expected the page to contain anchors");
  const broken = anchors.filter((tag) => !/\bhref="/.test(tag));
  assert.deepEqual(broken, [], `anchors without href: ${broken.join(" | ")}`);
});

test("every aria-label on a control repeats the visible text", () => {
  // WCAG 2.5.3 Label in Name. The brand link said "Tier List home" while the
  // visible text was "Tier List rank anything", and each row-settings button
  // said "Settings for S" while reading "Edit".
  const keyword = KEYWORDS.find((entry) => entry.slug === "pokemon-go") || KEYWORDS[0];
  const view = renderKeyword({ site, page: curatedPage(keyword), counts: new Map(), updates: [], related: [], trending: [] });
  const document = renderDocument({ site, meta: view.meta, schema: view.schema, body: view.body, nonce: "n", path: "/" });
  const controls = [...document.matchAll(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1>/g)];
  const offenders = [];
  for (const [, , attrs, inner] of controls) {
    const label = attrs.match(/aria-label="([^"]*)"/);
    if (!label) continue;
    const visible = inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
    // Icon-only controls (↑ ↓ ×) carry no visible text label, so 2.5.3 does not
    // apply to them and their aria-label is the only name there is.
    if (!/[a-z]/i.test(visible)) continue;
    const name = label[1].toLowerCase();
    const missing = visible.toLowerCase().split(" ").filter((word) => word && !name.includes(word));
    if (missing.length) offenders.push(`${label[1]} ← visible "${visible}"`);
  }
  assert.deepEqual(offenders, [], `aria-label missing visible words: ${offenders.join(" | ")}`);
});

test("every Organization a page names as publisher carries the site logo", () => {
  // Google's article guidance asks for publisher.logo, and an AI engine has to
  // resolve one brand entity rather than three look-alike ones. The logo points
  // at a real file, so a rename breaks this test instead of the rich result.
  const schemas = [
    webSiteSchema(site),
    articleSchema({ site, post: BLOG_POSTS[0], path: `/blog/${BLOG_POSTS[0].slug}` }),
  ];
  const organizations = [];
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node["@type"] === "Organization") organizations.push(node);
    for (const value of Object.values(node)) walk(value);
  };
  schemas.forEach(walk);
  assert.ok(organizations.length >= 3, `expected publisher and author nodes, got ${organizations.length}`);
  for (const node of organizations) {
    assert.ok(node.logo?.url, `${node.name} has no logo`);
    assert.match(node.logo.url, /^https:\/\/tier-list\.org\/apple-touch-icon\.png$/);
    assert.ok(node.logo.width >= 112 && node.logo.height >= 112, "logo must be at least 112px");
  }
});

test("the brand link is named by its own text, not by an aria-label", () => {
  // Lighthouse's label-content-name-mismatch compares the rendered text against
  // the accessible name case-sensitively, and .brand small is uppercased by CSS.
  // Any hand-written aria-label there is a mismatch waiting to happen; the link
  // already reads "Tier List rank anything", so let the text be the name.
  const document = renderDocument({ site, meta: { title: "t", description: "d", canonical: "https://tier-list.org/" }, schema: null, body: "", nonce: "n", path: "/" });
  const brand = [...document.matchAll(/<a class="brand"[^>]*>/g)].map((match) => match[0]);
  assert.ok(brand.length >= 2, "expected a header and a footer brand link");
  for (const tag of brand) assert.ok(!tag.includes("aria-label"), `brand link overrides its own text: ${tag}`);
});

test("every file input has a label", () => {
  const keyword = KEYWORDS.find((entry) => entry.slug === "pokemon-go") || KEYWORDS[0];
  const view = renderKeyword({ site, page: curatedPage(keyword), counts: new Map(), updates: [], related: [], trending: [] });
  const document = renderDocument({ site, meta: view.meta, schema: view.schema, body: view.body, nonce: "n", path: "/" });
  const inputs = [...document.matchAll(/<input\b[^>]*type="file"[^>]*>/g)].map((match) => match[0]);
  assert.ok(inputs.length > 0, "expected a file input");
  for (const tag of inputs) {
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const hasLabel = id && new RegExp(`<label[^>]*for="${id}"`).test(document);
    const hasAria = /aria-label="[^"]+"/.test(tag);
    assert.ok(hasLabel || hasAria, `file input without a label: ${tag}`);
  }
});

test("hub pages derive their top-picks block from the boards, not from prose", () => {
  const board = (slug) => ({
    slug,
    name: slug,
    path: `/tier-list/${slug}`,
    board: {
      S: [{ name: `${slug} S1` }, { name: `${slug} S2` }],
      A: [{ name: `${slug} A1` }],
    },
  });
  const html = topPicks([board("alpha"), board("beta"), board("gamma")]);
  assert.match(html, /Straight from the boards/);
  assert.match(html, /alpha S1, alpha S2/);
  assert.match(html, /beta A1/);
  assert.match(html, /class="tier-tag t-s"/);
  assert.match(html, /href="\/tier-list\/gamma"/);
  // Two boards is a list, not a summary.
  assert.equal(topPicks([board("alpha"), board("beta")]), "");
  assert.equal(topPicks([]), "");
});

test("every board snippet names its own top picks instead of one shared template", () => {
  const owner = new Map();
  for (const keyword of KEYWORDS) {
    const page = curatedPage(keyword);
    const view = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], trending: [] });
    const { description } = view.meta;
    assert.ok(description.length >= 120 && description.length <= 158, `${keyword.slug}: ${description.length} chars`);
    assert.ok(!description.endsWith("…"), `${keyword.slug} ships a truncated snippet`);
    assert.ok(!owner.has(description), `${keyword.slug} reuses the snippet from ${owner.get(description)}`);
    owner.set(description, keyword.slug);
    // Answer-first: the first thing a reader (or an AI extractor) sees is the
    // ranking sentence, not a definition.
    assert.match(view.body, /<p class="lede"><strong>[^<]+<\/strong> /, `${keyword.slug} lede is not answer-first`);
  }
  assert.equal(owner.size, KEYWORDS.length);
});

test("a board offers bounded related choices and links the complete category directory", () => {
  const gaming = KEYWORDS.map(curatedPage).filter((page) => page.category === "gaming");
  const page = gaming[0];
  const siblings = gaming.filter((entry) => entry.slug !== page.slug);
  const view = renderKeyword({
    site,
    page,
    counts: new Map(),
    updates: [],
    related: [],
    trending: [],
    categoryPages: siblings,
  });
  assert.match(view.body, /id="category-index"/);
  const index = view.body.match(/<section id="category-index"[\s\S]*?<\/section>/)?.[0] || "";
  assert.equal((index.match(/class="chip"/g) || []).length, 12);
  assert.ok(index.includes('href="/tier-lists/gaming"'));
  for (const sibling of siblings.slice(0, 12)) {
    assert.ok(view.body.includes(`href="${sibling.path}"`), `missing link to ${sibling.slug}`);
  }
  const withoutSiblings = renderKeyword({ site, page, counts: new Map(), updates: [], related: [], trending: [] });
  assert.doesNotMatch(withoutSiblings.body, /id="category-index"/);
});

function curatedPage(keyword) {
  return hydrate({
    slug: keyword.slug,
    display_name: keyword.name,
    category: keyword.category,
    status: "approved",
    trend_score: keyword.score,
    items_json: null,
  });
}

test("blind rank 1-10 renders valid SEO, schema, 10 slots, sitemap/llms inclusion, and CTAs", async () => {
  const pages = KEYWORDS.map(curatedPage);
  const genshin = resolveBlindTopic(pages, "genshin-impact");
  const view = renderBlindRank({ site, page: genshin, counts: new Map(), pages });
  assert.equal(view.includeBlindRank, true);
  assert.ok(view.meta.title.length <= 60, `title too long: ${view.meta.title.length}`);
  assert.ok(
    view.meta.description.length >= 120 && view.meta.description.length <= 155,
    `description out of 120-155 band: ${view.meta.description.length}`,
  );
  assert.equal(view.meta.canonical, "https://tier-list.org/blind-rank");
  assert.equal((view.body.match(/data-blind-slot="/g) || []).length, 10);
  assert.doesNotMatch(view.body, /style="/);
  assert.equal(/\p{Script=Han}/u.test(view.body), false, "blind-rank body contains CJK");
  const types = view.schema.map((entry) => entry["@type"]);
  assert.ok(types.includes("BreadcrumbList"));
  assert.ok(types.includes("WebApplication"));
  assert.ok(types.includes("FAQPage"));

  // Heading hierarchy & anchor integrity
  const doc = renderDocument({ site, meta: view.meta, schema: view.schema, body: view.body, nonce: "n", path: "/blind-rank", includeBlindRank: true });
  assert.match(doc, /\/blind-rank\.js\?v=/);
  const levels = [...doc.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  assert.equal(levels.filter((level) => level === 1).length, 1);
  levels.reduce((prev, level, idx) => {
    assert.ok(level <= prev + 1, `heading ${idx} skips from h${prev} to h${level}`);
    return level;
  }, 0);

  // Worker routing for default and ?topic=aba
  const offlineEnv = {
    SITE_ORIGIN: "https://tier-list.org",
    FALLBACK_KEYWORDS: "true",
    DB: { prepare() { throw new Error("offline"); } },
  };
  const resDefault = await worker.fetch(new Request("https://tier-list.org/blind-rank"), offlineEnv, { waitUntil() {} });
  assert.equal(resDefault.status, 200);
  const resAba = await worker.fetch(new Request("https://tier-list.org/blind-rank?topic=aba"), offlineEnv, { waitUntil() {} });
  assert.equal(resAba.status, 200);
  const abaHtml = await resAba.text();
  assert.match(abaHtml, /Blind Rank 1–10: Anime Battle Arena/);
  assert.match(abaHtml, /rel="canonical" href="https:\/\/tier-list\.org\/blind-rank"/);

  // Sitemap, llms.txt, keyword page CTA, and blog CTAs
  assert.ok(sitemapXml(site, pages, []).includes("https://tier-list.org/blind-rank"));
  assert.ok(llmsTxt(site, pages).includes("https://tier-list.org/blind-rank"));
  const kwView = renderKeyword({ site, page: genshin, counts: new Map(), updates: [], related: [] });
  assert.match(kwView.body, /href="\/blind-rank\?topic=genshin-impact"[^>]*>Try Blind Rank 1–10<\/a>/);
  const blogRes = await worker.fetch(new Request("https://tier-list.org/blog"), offlineEnv, { waitUntil() {} });
  assert.match(await blogRes.text(), /href="\/blind-rank"[^>]*>Try Blind Rank 1–10<\/a>/);
});

test("blind-rank.js runs zero-innerHTML 10-pick game loop and computes accuracy score", async () => {
  const source = readFileSync(new URL("../public/blind-rank.js", import.meta.url), "utf8");
  assert.doesNotMatch(source, /\binnerHTML\b/, "blind-rank.js must not use innerHTML");
  assert.doesNotMatch(source, /\p{Script=Han}/u, "blind-rank.js must be English-only");

  const makeEl = (tag = "div", attrs = {}) => {
    let _text = attrs.textContent || "";
    return {
      tagName: tag.toUpperCase(),
      className: attrs.className || "",
      dataset: { ...(attrs.dataset || {}) },
      hidden: Boolean(attrs.hidden),
      disabled: false,
      value: attrs.value || "",
      children: [],
      attributes: new Map(),
      get textContent() { return _text; },
      set textContent(v) { _text = String(v ?? ""); if (_text === "") this.children = []; },
      classList: {
        set: new Set(),
        add(...n) { n.forEach((x) => this.set.add(x)); },
        remove(...n) { n.forEach((x) => this.set.delete(x)); },
        toggle(n, f) { if (f === undefined ? !this.set.has(n) : Boolean(f)) this.set.add(n); else this.set.delete(n); },
      },
      append(...nodes) { this.children.push(...nodes); },
      setAttribute(k, v) { this.attributes.set(k, String(v)); },
      addEventListener(type, fn) {
        if (!this._ev) this._ev = new Map();
        if (!this._ev.has(type)) this._ev.set(type, []);
        this._ev.get(type).push(fn);
      },
      trigger(type, e = {}) {
        for (const fn of this._ev?.get(type) || []) fn({ preventDefault() {}, target: this, ...e });
      },
      querySelector(sel) { return this._map?.get(sel) || null; },
      querySelectorAll(sel) { return this._all?.get(sel) || []; },
    };
  };

  const payload = {
    slug: "genshin-impact",
    name: "Genshin Impact",
    path: "/tier-list/genshin-impact",
    category: "gaming",
    hasConsensus: true,
    items: [
      { name: "Neuvillette", tier: "S", order: 0 },
      { name: "Furina", tier: "S", order: 1 },
      { name: "Kazuha", tier: "A", order: 2 },
      { name: "Nahida", tier: "A", order: 3 },
      { name: "Bennett", tier: "B", order: 4 },
      { name: "Xingqiu", tier: "B", order: 5 },
      { name: "Fischl", tier: "C", order: 6 },
      { name: "Sucrose", tier: "C", order: 7 },
      { name: "Razor", tier: "D", order: 8 },
      { name: "Amber", tier: "F", order: 9 },
    ],
  };

  const slotButtons = Array.from({ length: 10 }, (_, idx) => {
    const btn = makeEl("button", { dataset: { blindSlot: String(idx) } });
    btn._map = new Map([
      ["[data-slot-body]", makeEl("span")],
      ["[data-slot-tag]", makeEl("span")],
    ]);
    return btn;
  });
  const stageEl = makeEl("div");
  const resultEl = makeEl("div", { hidden: true });
  const accuracyEl = makeEl("p");
  const wildestEl = makeEl("p");
  const copyBtn = makeEl("button", { textContent: "Copy Share Text" });
  const root = makeEl("div");
  root._map = new Map([
    ["[data-blind-data]", makeEl("script", { textContent: JSON.stringify(payload) })],
    ["[data-blind-stage]", stageEl],
    ["[data-blind-result]", resultEl],
    ["[data-blind-accuracy]", accuracyEl],
    ["[data-blind-wildest]", wildestEl],
    ["[data-blind-copy]", copyBtn],
    ["[data-blind-progress]", makeEl("span")],
    ["[data-blind-kicker]", makeEl("p")],
    ["[data-blind-status]", makeEl("p")],
    ["[data-blind-avatar]", makeEl("span")],
    ["[data-blind-name]", makeEl("p")],
    ["[data-blind-sub]", makeEl("p")],
    ["[data-blind-score-label]", makeEl("p")],
  ]);
  root._all = new Map([["[data-blind-slot]", slotButtons]]);

  let copiedText = "";
  const tracked = [];
  runInNewContext(source, {
    document: {
      querySelector: (sel) => (sel === "[data-blind-rank]" ? root : null),
      createElement: (tag) => makeEl(tag),
      addEventListener() {},
      documentElement: {},
    },
    window: {
      TierAnalytics: { track: (name, props) => tracked.push({ name, props }) },
      location: { assign() {} },
    },
    navigator: { clipboard: { writeText: async (text) => { copiedText = text; } } },
    location: { origin: "https://tier-list.org", host: "tier-list.org", pathname: "/blind-rank" },
    setTimeout,
  });

  assert.equal(root.dataset.blindReady, "true");
  assert.equal(resultEl.hidden, true);
  for (let i = 0; i < 10; i += 1) slotButtons[i].trigger("click");
  assert.equal(resultEl.hidden, false);
  assert.match(accuracyEl.textContent, /^\d+%$/);
  assert.ok(tracked.some((e) => e.name === "blind_rank_start"));
  assert.ok(tracked.some((e) => e.name === "blind_rank_complete"));
  copyBtn.trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.match(copiedText, /Blind Rank 1–10: Genshin Impact/);
  assert.ok(tracked.some((e) => e.name === "blind_rank_copy"));
});

test("maker renders live community agreement score and biggest hot take markup with baseline", async () => {
  const html = renderMaker({
    title: "Genshin Impact Tier List",
    slug: "genshin-impact",
    board: {
      S: [{ name: "Neuvillette" }, { name: "Furina" }],
      A: [{ name: "Kazuha" }],
      B: [{ name: "Bennett" }],
      C: [{ name: "Fischl" }],
      D: [{ name: "Amber" }],
      F: [],
      unranked: [],
    },
    pool: [],
    mode: "new",
  });
  assert.match(html, /data-maker-agreement/);
  assert.match(html, /data-agreement-score/);
  assert.match(html, /data-agreement-take/);
  assert.match(html, /data-agreement-copy/);
  assert.match(html, /Copy Hot Take/);
  assert.match(html, /"baseline":\{"Neuvillette":"S"/);

  // Verify analytics.js keeps agreement_view passive (off Plausible) while hot_take_copy fires actively
  const plausible = [];
  const sent = [];
  const analyticsCtx = {
    window: { plausible: (name) => plausible.push(name), gtag() {} },
    location: { pathname: "/tier-list/genshin-impact" },
    sessionStorage: { getItem: () => null, setItem() {} },
    fetch: async (_, init) => { sent.push(JSON.parse(init.body).name); return { ok: true }; },
  };
  runInNewContext(readFileSync(new URL("../public/analytics.js", import.meta.url), "utf8"), analyticsCtx);
  analyticsCtx.window.TierAnalytics.track("agreement_view", { slug: "genshin-impact", count: 80 });
  analyticsCtx.window.TierAnalytics.track("hot_take_copy", { slug: "genshin-impact", label: "S-vs-D" });
  assert.deepEqual(plausible, ["hot_take_copy"]);
  assert.ok(sent.includes("agreement_view"));
  assert.ok(sent.includes("hot_take_copy"));

  // Exercise maker.js agreement & hot take live computation after 3 moves
  const makerSource = readFileSync(new URL("../public/maker.js", import.meta.url), "utf8");
  assert.doesNotMatch(makerSource, /\binnerHTML\b/);
  const mkEl = (tag = "div", attrs = {}) => {
    let _t = attrs.textContent || "";
    return {
      tagName: tag.toUpperCase(),
      className: attrs.className || "",
      dataset: { ...(attrs.dataset || {}) },
      hidden: Boolean(attrs.hidden),
      value: attrs.value || "",
      children: [],
      attributes: new Map(),
      get textContent() { return _t; },
      set textContent(v) { _t = String(v ?? ""); if (_t === "") this.children = []; },
      classList: { set: new Set(), add(...n) { n.forEach((x) => this.set.add(x)); }, remove(...n) { n.forEach((x) => this.set.delete(x)); }, toggle(n, f) { if (f === undefined ? !this.set.has(n) : Boolean(f)) this.set.add(n); else this.set.delete(n); } },
      append(...nodes) { this.children.push(...nodes); },
      setAttribute(k, v) { this.attributes.set(k, String(v)); if (k === "hidden") this.hidden = true; },
      removeAttribute(k) { this.attributes.delete(k); if (k === "hidden") this.hidden = false; },
      addEventListener(type, fn) { (this._ev ||= new Map()).set(type, [...(this._ev.get(type) || []), fn]); },
      trigger(type, e = {}) { for (const fn of this._ev?.get(type) || []) fn({ preventDefault() {}, target: this, currentTarget: this, ...e }); },
      select() {},
      scrollIntoView() {},
      closest() { return null; },
      querySelector(sel) { return this._map?.get(sel) || null; },
      querySelectorAll(sel) { return this._all?.get(sel) || []; },
    };
  };
  const initPayload = {
    title: "Genshin Impact Tier List",
    slug: "genshin-impact",
    listId: "",
    mode: "new",
    baseline: { Neuvillette: "S", Furina: "S", Kazuha: "A", Bennett: "B", Fischl: "C", Amber: "D" },
    rows: [
      { label: "S", items: [{ name: "Neuvillette" }, { name: "Furina" }] },
      { label: "A", items: [{ name: "Kazuha" }] },
      { label: "B", items: [{ name: "Bennett" }] },
      { label: "C", items: [{ name: "Fischl" }] },
      { label: "D", items: [{ name: "Amber" }] },
      { label: "F", items: [] },
    ],
    pool: [],
  };
  const boardEl = mkEl("div");
  const poolEl = mkEl("div");
  const agreementEl = mkEl("div", { hidden: true });
  const agreementScoreEl = mkEl("span");
  const agreementTakeEl = mkEl("p");
  const agreementCopyBtn = mkEl("button", { textContent: "Copy Hot Take" });
  agreementEl._map = new Map([
    ["[data-agreement-score]", agreementScoreEl],
    ["[data-agreement-take]", agreementTakeEl],
    ["[data-agreement-copy]", agreementCopyBtn],
  ]);
  const root = mkEl("div", { dataset: { signedIn: "0" } });
  root._map = new Map([
    ["[data-maker-data]", mkEl("script", { textContent: JSON.stringify(initPayload) })],
    ["[data-maker-board]", boardEl],
    ["[data-maker-pool]", poolEl],
    ["[data-maker-title]", mkEl("input", { value: initPayload.title })],
    ["[data-maker-status]", mkEl("span")],
    ["[data-maker-selection]", mkEl("p")],
    ["[data-maker-selection-bar]", mkEl("div", { hidden: true })],
    ["[data-maker-share]", mkEl("div")],
    ["[data-maker-share-url]", mkEl("input")],
    ["[data-maker-open]", mkEl("button")],
    ["[data-maker-add]", mkEl("form")],
    ["[data-maker-new]", mkEl("input")],
    ["[data-maker-copy]", mkEl("button")],
    ["[data-maker-agreement]", agreementEl],
  ]);
  let copiedTake = "";
  const makerEvents = [];
  runInNewContext(makerSource, {
    document: { querySelector: (sel) => (sel === "[data-maker]" ? root : null), createElement: (t) => mkEl(t), addEventListener() {}, documentElement: {} },
    window: { TierAnalytics: { track: (n, p) => makerEvents.push({ n, p }) }, confirm: () => true, history: { replaceState() {} } },
    navigator: { clipboard: { writeText: async (text) => { copiedTake = text; } } },
    location: { origin: "https://tier-list.org", host: "tier-list.org", pathname: "/tier-list/genshin-impact" },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    sessionStorage: { getItem: () => null, setItem() {} },
    IntersectionObserver: class { observe() {} disconnect() {} },
    fetch: async () => ({ json: async () => ({ pro: false }) }),
    setTimeout,
    clearTimeout,
  });
  assert.equal(agreementEl.hidden, true, "agreement card stays hidden before 3 moves");
  // Simulate 3 drops onto rows: Amber -> S (row 0), Fischl -> A (row 1), Bennett -> C (row 3)
  const dropOnRow = (itemName, rowIndex) => {
    const itemsContainer = boardEl.children[rowIndex].children[1];
    itemsContainer.trigger("drop", { dataTransfer: { getData: () => itemName, files: [] } });
  };
  dropOnRow("Amber", 0);
  dropOnRow("Fischl", 1);
  assert.equal(agreementEl.hidden, true, "still hidden after 2 moves");
  dropOnRow("Bennett", 3);
  assert.equal(agreementEl.hidden, false, "visible immediately after 3 moves");
  assert.match(agreementScoreEl.textContent, /^\d+%$/);
  assert.match(agreementTakeEl.textContent, /Biggest Hot Take: Amber — Your S vs Consensus D/);
  assert.ok(makerEvents.some((e) => e.n === "agreement_view"));
  agreementCopyBtn.trigger("click");
  await new Promise((resolve) => setTimeout(resolve, 10));
  assert.match(copiedTake, /Amber is S-tier \(Consensus: D\)/);
  assert.ok(makerEvents.some((e) => e.n === "hot_take_copy"));
});
