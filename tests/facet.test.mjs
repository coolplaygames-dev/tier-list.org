// The facet layer is only worth having if a thin facet stays out of the index
// and a facet page never claims data the source did not print. These tests pin
// both rules, plus the route contract the renderer depends on.

import test from "node:test";
import assert from "node:assert/strict";

import { FACET_KINDS, facetCounts, facetEntry, facetPath, indexableFacets } from "../src/content/facets.js";
import { renderFacet } from "../src/pages/facet.js";

const site = {
  name: "Tier List",
  origin: "https://tier-list.org",
  adminEmails: ["admin@example.com"],
};

const board = {
  slug: "example-game",
  name: "Example Game",
  path: "/tier-list/example-game",
  roster: Array.from({ length: 12 }, (_, index) => ({ name: `Hero ${index + 1}` })),
};

function facet(kind, overrides = {}) {
  const base = {
    codes: {
      title: "Codes",
      url: "https://example.fandom.com/wiki/Codes",
      checkedAt: "2026-11-07T02:00:00Z",
      items: [
        { code: "WELCOME2026", reward: "500 gold" },
        { code: "LAUNCHDAY", reward: "10 gems" },
        { code: "FREESKIN", reward: "Sunset skin" },
        { code: "PATCH1107", reward: "3 tickets" },
        { code: "THANKYOU", reward: "1 chest" },
      ],
    },
    class: {
      title: "Characters",
      url: "https://example.fandom.com/wiki/Characters",
      checkedAt: "2026-11-07T02:00:00Z",
      column: "Element",
      groups: [
        { name: "Fire", items: ["Hero 1", "Hero 2", "Hero 3", "Hero 4"] },
        { name: "Water", items: ["Hero 5", "Hero 6", "Hero 7", "Hero 8"] },
        { name: "Earth", items: ["Hero 9", "Hero 10", "Hero 11", "Hero 12"] },
      ],
    },
    dps: {
      title: "Characters",
      url: "https://example.fandom.com/wiki/Characters",
      checkedAt: "2026-11-07T02:00:00Z",
      column: "DPS",
      rows: Array.from({ length: 12 }, (_, index) => ({ name: `Hero ${index + 1}`, value: 1000 - index * 10 })),
    },
  }[kind];
  return { ...base, ...overrides };
}

function render(kind, data) {
  const spec = FACET_KINDS.find((entry) => entry.kind === kind);
  return renderFacet({
    site,
    page: board,
    slug: board.slug,
    spec,
    facet: data,
    siblings: [],
  });
}

test("each facet kind has its own path under the board", () => {
  assert.equal(facetPath("example-game", "codes"), "/tier-list/example-game/codes");
  assert.equal(facetPath("example-game", "class"), "/tier-list/example-game/class");
  assert.equal(facetPath("example-game", "dps"), "/tier-list/example-game/dps");
});

test("a codes page lists every code with its reward and is indexable", () => {
  const view = render("codes", facet("codes"));
  assert.equal(view.meta.robots, "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
  assert.match(view.meta.title, /Example Game Codes/);
  for (const item of facet("codes").items) {
    assert.match(view.body, new RegExp(item.code));
    assert.match(view.body, new RegExp(item.reward.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  }
});

test("four codes are not enough to be indexed", () => {
  const thin = facet("codes", { items: facet("codes").items.slice(0, 4) });
  const view = render("codes", thin);
  assert.equal(view.meta.robots, "noindex,follow");
});

test("a class facet names the source column instead of inventing a grouping", () => {
  const view = render("class", facet("class"));
  assert.equal(view.meta.robots, "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
  assert.match(view.body, /Element/);
  for (const group of facet("class").groups) {
    assert.match(view.body, new RegExp(group.name));
    assert.match(view.body, new RegExp(group.items[0]));
  }
});

test("a class facet with fewer than three groups stays out of the index", () => {
  const thin = facet("class", { groups: facet("class").groups.slice(0, 2) });
  const view = render("class", thin);
  assert.equal(view.meta.robots, "noindex,follow");
});

test("the dps facet keeps the wiki's order and prints the column it used", () => {
  const view = render("dps", facet("dps"));
  assert.equal(view.meta.robots, "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
  assert.match(view.body, /Hero 1/);
  assert.match(view.body, /1,000/);
  const first = view.body.indexOf("Hero 1");
  const last = view.body.indexOf("Hero 12");
  assert.ok(first < last, "the highest damage must be listed first");
});

test("a dps facet below ten rows stays out of the index", () => {
  const thin = facet("dps", { rows: facet("dps").rows.slice(0, 9) });
  const view = render("dps", thin);
  assert.equal(view.meta.robots, "noindex,follow");
});

test("every facet page cites the source and says it is not official", () => {
  for (const kind of ["codes", "class", "dps"]) {
    const view = render(kind, facet(kind));
    assert.match(view.body, /CC BY-SA/);
    assert.match(view.body, /https:\/\/example\.fandom\.com\/wiki\//);
    assert.match(view.body, /not an official/);
  }
});

test("the generated data file and the indexable list agree", () => {
  const entries = indexableFacets();
  const counts = facetCounts();
  assert.equal(entries.length, counts.codes + counts.class + counts.dps);
  for (const entry of entries) {
    assert.ok(FACET_KINDS.some((spec) => spec.kind === entry.kind));
    assert.equal(entry.path, `/tier-list/${entry.slug}/${entry.kind}`);
  }
});

test("a kind the data file does not carry resolves to nothing", () => {
  assert.equal(facetEntry("a-slug-that-does-not-exist", "codes"), null);
  assert.equal(facetEntry("example-game", "nonsense"), null);
});
