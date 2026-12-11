import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import worker from "../src/worker.js";
import {
  PZ_B42_CATEGORIES,
  PZ_B42_LOCATIONS,
  PZ_B42_PRESET_ROUTES,
  PZ_B42_TOWNS,
} from "../src/data/pz-b42-locations.js";

const env = {
  SITE_ORIGIN: "https://tier-list.org",
  FALLBACK_KEYWORDS: "true",
  DB: {
    prepare() {
      throw new Error("Offline database fixture");
    },
  },
};

function loadClientApi() {
  const src = readFileSync(new URL("../public/b42-map-project-zomboid.js", import.meta.url), "utf8");
  const ctx = {
    window: {},
    TextEncoder,
    TextDecoder,
    btoa,
    atob,
  };
  ctx.window = ctx;
  runInNewContext(src, ctx, { filename: "b42-map-project-zomboid.js" });
  return { src, api: ctx.PzB42Map };
}

test("/b42-map-project-zomboid renders HTTP 200 English HTML with SEO, JSON-LD, cache-control, and zero inline styles", async () => {
  const res = await worker.fetch(
    new Request("https://tier-list.org/b42-map-project-zomboid"),
    env,
    { waitUntil() {} },
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "public, max-age=0, must-revalidate");

  const html = await res.text();
  assert.match(html, /<html lang="en">/);
  assert.match(
    html,
    /<title>Project Zomboid B42 Interactive Map — Build 42 Locations, Coords &amp; Spawn Planner<\/title>/,
  );
  assert.match(html, /<link rel="canonical" href="https:\/\/tier-list\.org\/b42-map-project-zomboid">/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, "Expected exactly one h1");
  assert.match(html, /<h1>Project Zomboid Build 42 Interactive Map<\/h1>/);
  assert.match(html, /\/b42-map-project-zomboid\.js\?v=20261204/);

  // Verify key B42 towns and locations appear in SSR HTML
  for (const marker of [
    "Echo Creek",
    "Irvington",
    "Brandenburg",
    "Ekron",
    "Rosewood",
    "Muldraugh",
    "Riverside",
    "West Point",
    "March Ridge",
    "Louisville",
    "Guns Unlimited Mega-Store",
    "/teleportto 3560,10895,0",
  ]) {
    assert.ok(html.includes(marker), `SSR HTML missing "${marker}"`);
  }

  // Strict CSP & English-only invariants
  assert.equal(/\p{Script=Han}/u.test(html), false, "Page must stay English-only");
  assert.doesNotMatch(html, /\sstyle="/, "CSP forbids inline style attributes");
  assert.doesNotMatch(html, /\son[a-z]+="/i, "CSP forbids inline event handlers");

  // Parse JSON-LD blocks
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const parsed = blocks.map((b) => JSON.parse(b[1]));
  const types = new Set(parsed.map((node) => node["@type"]));
  assert.ok(types.has("BreadcrumbList"), "Must include BreadcrumbList JSON-LD");
  assert.ok(types.has("WebApplication"), "Must include WebApplication JSON-LD");
  assert.ok(types.has("FAQPage"), "Must include FAQPage JSON-LD");

  const faqNode = parsed.find((node) => node["@type"] === "FAQPage");
  assert.ok(Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length >= 6);
});

test("B42 dataset covers all 10 Knox County towns, >= 36 POIs, and 3 valid preset routes", () => {
  assert.equal(PZ_B42_TOWNS.length, 10);
  assert.ok(PZ_B42_LOCATIONS.length >= 36, `Expected >= 36 locations, got ${PZ_B42_LOCATIONS.length}`);
  assert.equal(PZ_B42_CATEGORIES.length, 6);
  assert.equal(PZ_B42_PRESET_ROUTES.length, 3);

  const townIds = new Set(PZ_B42_TOWNS.map((t) => t.id));
  const catIds = new Set(PZ_B42_CATEGORIES.map((c) => c.id));
  const locIds = new Set();
  for (const loc of PZ_B42_LOCATIONS) {
    assert.ok(!locIds.has(loc.id), `Duplicate location id: ${loc.id}`);
    locIds.add(loc.id);
    assert.ok(townIds.has(loc.town), `Unknown town: ${loc.town}`);
    assert.ok(catIds.has(loc.category), `Unknown category: ${loc.category}`);
    assert.ok(loc.x > 0 && loc.x < 15000, `Out of range X for ${loc.id}`);
    assert.ok(loc.y > 0 && loc.y < 15500, `Out of range Y for ${loc.id}`);
  }
  for (const preset of PZ_B42_PRESET_ROUTES) {
    assert.ok(preset.stops.length >= 4);
    for (const stopId of preset.stops) {
      assert.ok(locIds.has(stopId), `Preset ${preset.id} references unknown stop ${stopId}`);
    }
  }
});

test("/sitemap.xml, /llms.txt, /tier-lists, and footer include /b42-map-project-zomboid while EN / TDH stays locked", async () => {
  const [smRes, llmsRes, dirRes, homeRes] = await Promise.all([
    worker.fetch(new Request("https://tier-list.org/sitemap.xml"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/llms.txt"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/tier-lists"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/"), env, { waitUntil() {} }),
  ]);
  const [xml, llms, dirHtml, homeHtml] = await Promise.all([
    smRes.text(),
    llmsRes.text(),
    dirRes.text(),
    homeRes.text(),
  ]);
  assert.match(
    xml,
    /<loc>https:\/\/tier-list\.org\/b42-map-project-zomboid<\/loc>\s*<lastmod>2026-12-04<\/lastmod>/,
  );
  assert.match(llms, /https:\/\/tier-list\.org\/b42-map-project-zomboid/);
  assert.match(dirHtml, /href="\/b42-map-project-zomboid"/);

  // EN homepage locked TDH guard
  assert.match(homeHtml, /<title>Tier List Maker — Create &amp; Share Tier Lists Free<\/title>/);
  assert.match(homeHtml, /<h1>Make tier lists free\.<br>Rank anything\.<\/h1>/);
  assert.match(homeHtml, /href="\/b42-map-project-zomboid"/);
});

test("public/b42-map-project-zomboid.js enforces zero innerHTML and executes filter, teleport, #b42= hash, Markdown & JSON exports", () => {
  const { src, api } = loadClientApi();
  assert.doesNotMatch(src, /\.innerHTML\b/, "Must never use innerHTML");
  assert.doesNotMatch(src, /\.outerHTML\b/, "Must never use outerHTML");
  assert.doesNotMatch(src, /insertAdjacentHTML\b/, "Must never use insertAdjacentHTML");
  assert.doesNotMatch(src, /setAttribute\(["']style["']/, "Must never inject inline style attributes");
  assert.doesNotMatch(src, /\p{Script=Han}/u, "Client script must stay English-only");

  const b42Guns = api.filterLocations(PZ_B42_LOCATIONS, { category: "guns", b42Only: true });
  assert.ok(b42Guns.length >= 3);
  assert.ok(b42Guns.every((l) => l.category === "guns" && l.b42New));

  const echoSearch = api.filterLocations(PZ_B42_LOCATIONS, { query: "Guns Unlimited" });
  assert.equal(echoSearch.length, 1);
  assert.equal(api.teleportCommand(echoSearch[0]), "/teleportto 2815,11790,0");

  const byId = new Map(PZ_B42_LOCATIONS.map((l) => [l.id, l]));
  const validIds = new Set(byId.keys());
  const route = ["ec-gas-diner", "ec-auto-repair", "ec-livestock-farm"];
  assert.ok(api.routeDistanceTiles(route, byId) > 100);

  const shareUrl = api.buildShareUrl({ selectedId: "ec-gas-diner", route }, "https://tier-list.org");
  assert.ok(shareUrl.startsWith("https://tier-list.org/b42-map-project-zomboid#b42="));
  const decoded = JSON.parse(JSON.stringify(api.decodeRouteHash(shareUrl.slice(shareUrl.indexOf("#b42=")), validIds)));
  assert.deepEqual(decoded, { selectedId: "ec-gas-diner", route });
  assert.equal(api.decodeRouteHash("#b42=!!!invalid!!!", validIds), null);

  const md = api.buildRouteMarkdown(route, byId, (id) => id, "https://tier-list.org");
  assert.match(md, /Echo Creek Gas Station & Diner Base/);
  assert.match(md, /\/teleportto 3560,10895,0/);

  const parsedJson = JSON.parse(api.buildRouteJson(route, byId));
  assert.equal(parsedJson.stopCount, 3);
  assert.equal(parsedJson.stops[0].teleport, "/teleportto 3560,10895,0");
});
