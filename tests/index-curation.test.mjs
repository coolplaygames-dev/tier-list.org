import test from "node:test";
import assert from "node:assert/strict";
import worker from "../src/worker.js";
import { CURATED_INDEX_BOARD_SLUGS, isCuratedBoardSlug } from "../src/seo/index-curation.js";

const OFFLINE_DB = {
  prepare() {
    throw new Error("Offline database fixture");
  },
};

const ENV = { DB: OFFLINE_DB, SITE_ORIGIN: "https://tier-list.org", FALLBACK_KEYWORDS: "true" };

test("curated sitemap prunes thin tail boards while retaining core winners and static pages", async () => {
  const res = await worker.fetch(new Request("https://tier-list.org/sitemap.xml"), ENV, { waitUntil() {} });
  assert.equal(res.status, 200);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const boardLocs = locs.filter((u) => /\/tier-list\/[^/]+$/.test(u));
  const facetLocs = locs.filter((u) => /\/tier-list\/[^/]+\/.+$/.test(u));

  assert.ok(locs.includes("https://tier-list.org/"));
  assert.ok(locs.includes("https://tier-list.org/tier-list-maker"));
  assert.ok(locs.includes("https://tier-list.org/tier-list/pokebonk"));
  assert.ok(locs.includes("https://tier-list.org/tier-list/aba"));
  assert.ok(locs.includes("https://tier-list.org/tier-list/bfdi-characters"));
  assert.ok(boardLocs.length <= CURATED_INDEX_BOARD_SLUGS.size, `boardLocs=${boardLocs.length}`);
  assert.ok(boardLocs.length >= 45, `boardLocs=${boardLocs.length}`);
  for (const facetUrl of facetLocs) {
    const slug = facetUrl.match(/\/tier-list\/([^/]+)\//)?.[1];
    assert.ok(isCuratedBoardSlug(slug), `non-curated facet in sitemap: ${facetUrl}`);
  }
  assert.ok(locs.length < 160, `Expected lean sitemap (<160), got ${locs.length}`);
});

test("curated boards remain indexable while non-curated boards stay HTTP 200 with noindex,follow", async () => {
  const winRes = await worker.fetch(new Request("https://tier-list.org/tier-list/pokebonk"), ENV, { waitUntil() {} });
  assert.equal(winRes.status, 200);
  assert.equal(winRes.headers.get("x-robots-tag"), null);
  const winHtml = await winRes.text();
  assert.doesNotMatch(winHtml, /name="robots" content="noindex/);

  assert.equal(isCuratedBoardSlug("pokemon-survivor-kanto"), false);
  const thinRes = await worker.fetch(new Request("https://tier-list.org/tier-list/pokemon-survivor-kanto"), ENV, { waitUntil() {} });
  assert.equal(thinRes.status, 200);
  assert.match(thinRes.headers.get("x-robots-tag") || "", /^noindex/);
  const thinHtml = await thinRes.text();
  assert.match(thinHtml, /name="robots" content="noindex,follow"/);
});
