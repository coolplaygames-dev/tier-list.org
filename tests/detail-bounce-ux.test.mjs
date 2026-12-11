import test from "node:test";
import assert from "node:assert/strict";
import { renderKeyword } from "../src/pages/keyword.js";
import { KEYWORDS } from "../src/data/keywords.js";
import { hydrate } from "../src/content/pages.js";

const site = { origin: "https://tier-list.org", name: "Tier List", host: "tier-list.org" };
const allPages = KEYWORDS.map((k) => hydrate({ slug: k.slug, status: "approved" }));
const bySlug = new Map(allPages.map((p) => [p.slug, p]));
const gamingPages = allPages.filter((p) => p.category === "gaming");

test("high-bounce detail boards (/tier-list/aba & /tier-list/undertale-adventures-x) ship hero auto-draft CTA, above-the-fold next-hops, mid-page related strip & zero inline script", () => {
  for (const slug of ["aba", "undertale-adventures-x"]) {
    const page = bySlug.get(slug);
    assert.ok(page, `${slug} board exists`);
    const view = renderKeyword({
      site,
      page,
      counts: new Map(),
      updates: [],
      related: gamingPages.filter((p) => p.slug !== slug).slice(0, 4),
      allPages,
      categoryPages: gamingPages,
    });
    assert.match(view.body, /data-hero-autodraft/);
    assert.match(view.body, /data-instant-play-bar/);
    assert.match(view.body, /data-mid-next-hop/);
    assert.match(view.body, /\/with-friends/);
    assert.ok(!view.body.includes("<script>"), "respects strict zero-inline-script CSP");
    const boardIdx = view.body.indexOf('id="board"');
    const makerIdx = view.body.indexOf('id="maker"');
    const midHopIdx = view.body.indexOf("data-mid-next-hop");
    assert.ok(boardIdx > 0 && makerIdx > boardIdx && midHopIdx > makerIdx, "preserves board -> maker -> mid-next-hop flow");
  }
});
