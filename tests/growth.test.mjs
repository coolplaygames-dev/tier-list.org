import test from "node:test";
import assert from "node:assert/strict";
import { hydrate } from "../src/content/pages.js";
import { sitemapXml } from "../src/seo/files.js";
import { renderPrivacy, renderTerms } from "../src/pages/legal.js";
import { WINDOWS, parseWidgetPayload } from "../src/trends/google-trends.js";

const site = { origin: "https://tier-list.org", name: "Tier List", host: "tier-list.org", supportEmail: "contact@tier-list.org" };

test("legal pages remain readable while opting out of search and the sitemap", () => {
  for (const render of [renderPrivacy, renderTerms]) {
    const view = render({ site });
    assert.match(view.meta.robots, /noindex/);
    assert.match(view.body, /<h1>/);
  }
  const xml = sitemapXml(site, [], []);
  assert.doesNotMatch(xml, /<loc>[^<]+\/(privacy|terms)<\/loc>/);
  assert.match(xml, /<loc>https:\/\/tier-list.org\/pricing<\/loc>/);
});

test("sitemap dates describe content changes, not the clock or a trend observation", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2100-01-01T00:00:00Z") });
  const pages = [{ path: "/tier-list/test", category: "gaming", reviewedAt: "2026-10-26T10:00:00Z", lastSeenAt: "2090-01-01T00:00:00Z", score: 50 }];
  const xml = sitemapXml(site, pages, [{ slug: "gaming", count: 3 }]);
  const board = xml.match(/<url>\s*<loc>https:\/\/tier-list.org\/tier-list\/test<\/loc>([\s\S]*?)<\/url>/)?.[1];
  assert.match(board, /<lastmod>2026-10-26<\/lastmod>/);
  const about = xml.match(/<url>\s*<loc>https:\/\/tier-list.org\/about<\/loc>([\s\S]*?)<\/url>/)?.[1];
  assert.doesNotMatch(about, new RegExp(`<lastmod>${new Date().toISOString().slice(0, 10)}</lastmod>`));
  assert.doesNotMatch(sitemapXml(site, [{ path: "/tier-list/undated", score: 0 }]), /<lastmod>undefined<\/lastmod>|<lastmod>Invalid/);
});

test("all nine requested Trends windows are supported, including long-term context", () => {
  assert.deepEqual(WINDOWS, ["now 1-H", "now 4-H", "now 1-d", "now 7-d", "today 1-m", "today 3-m", "today 12-m", "today 5-y", "all"]);
});

test("a broken Trends response is an error, while an explicitly empty response is valid", () => {
  assert.throws(() => parseWidgetPayload("<html>upstream unavailable</html>"), /payload|JSON/i);
  assert.throws(() => parseWidgetPayload("{\"error\":\"rate limited\"}"), /rankedList|payload/i);
  assert.deepEqual(parseWidgetPayload('{"default":{"rankedList":[]}}'), { top: [], rising: [] });
});
test("source edits advance a file roster date without overriding a database-managed roster", () => {
  const row = { slug: "manga", status: "approved", reviewed_at: "2026-10-20", items_json: null };
  assert.equal(hydrate(row).reviewedAt, "2026-10-28");
  assert.equal(hydrate({ ...row, items_json: JSON.stringify([{ name: "Custom manga" }]) }).reviewedAt, "2026-10-20");
});
