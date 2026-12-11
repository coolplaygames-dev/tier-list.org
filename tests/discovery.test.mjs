import test from "node:test";
import assert from "node:assert/strict";
import { searchBoards } from "../src/content/search.js";
import { KEYWORDS } from "../src/data/keywords.js";
import { renderDirectory } from "../src/pages/directory.js";
import { renderHeader } from "../src/ui/layout.js";
import { renderMaker } from "../src/ui/maker.js";
import { createSiteConfig } from "../src/config/site.js";
test("focused topic aliases and spelling separators find the same canonical board", () => {
  for (const [query, slug] of [["poke bonk", "pokebonk"], ["PokéBonk tierlist", "pokebonk"], ["BFDI", "bfdi-characters"], ["battle for dream island", "bfdi-characters"], ["anime battle arena", "aba"], ["ABA tier list", "aba"], ["z universe", "z-universe-energy-burst"]]) {
    assert(searchBoards(KEYWORDS, query).some((page) => page.slug === slug), query);
  }
  assert.equal(searchBoards(KEYWORDS, "Pokebonk", "food-drink").length, 0);
  assert.equal(searchBoards(KEYWORDS, "no-such-board-98765").length, 0);
});
test("empty search is escaped, noindex and supplies useful next actions", () => {
  const view = renderDirectory({ site: createSiteConfig(), pages: [], categories: [], query: '<script>alert(1)</script>' });
  assert.match(view.meta.robots, /noindex/);
  assert.match(view.body, /No matching boards/);
  assert.match(view.body, /make your own board/);
  assert(!view.body.includes('<script>alert'));
});
test("disallowed /login?next= anchors carry rel=nofollow so crawlers do not waste crawl budget", () => {
  const site = createSiteConfig();
  const headerHtml = renderHeader({ site, path: "/tier-list/pokebonk", viewer: null });
  const headerLoginLinks = [...headerHtml.matchAll(/<a\b[^>]*href="\/login\?next=[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert(headerLoginLinks.length >= 1, "expected header login link");
  const totalHeaderLinks = [...headerHtml.matchAll(/<a\b/g)].length;
  assert(totalHeaderLinks <= 10, `expected <= 10 header links to avoid chrome dilution, got ${totalHeaderLinks}`);
  for (const tag of headerLoginLinks) {
    assert.match(tag, /\brel="nofollow"/, `missing rel=nofollow on ${tag}`);
  }
  const makerHtml = renderMaker({ site, initialList: null });
  const makerLoginLinks = [...makerHtml.matchAll(/<a\b[^>]*href="\/login\?next=[^"]*"[^>]*>/g)].map((m) => m[0]);
  assert(makerLoginLinks.length >= 2, "expected maker login links");
  for (const tag of makerLoginLinks) {
    assert.match(tag, /\brel="nofollow"/, `missing rel=nofollow on ${tag}`);
  }
});
