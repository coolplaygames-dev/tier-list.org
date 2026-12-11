import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import worker from "../src/worker.js";
import {
  FGO_MATERIALS,
  FGO_PRESET_TEAMS,
  FGO_QP_TABLES,
  FGO_SERVANTS,
} from "../src/data/fgo-materials.js";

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
  const src = readFileSync(new URL("../public/fgo-material-simulator.js", import.meta.url), "utf8");
  const ctx = {
    window: {},
    TextEncoder,
    TextDecoder,
    btoa,
    atob,
  };
  ctx.window = ctx;
  runInNewContext(src, ctx, { filename: "fgo-material-simulator.js" });
  return { src, api: ctx.FgoMaterialSimulator };
}

test("/fgo-material-simulator renders HTTP 200 English HTML with SEO, JSON-LD, cache-control, and zero inline styles", async () => {
  const res = await worker.fetch(
    new Request("https://tier-list.org/fgo-material-simulator"),
    env,
    { waitUntil() {} },
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "public, max-age=0, must-revalidate");

  const html = await res.text();
  assert.match(html, /<html lang="en">/);
  assert.match(html, /<title>FGO Material Simulator — Servant Ascension, Skill &amp; QP Calculator<\/title>/);
  assert.match(html, /<link rel="canonical" href="https:\/\/tier-list\.org\/fgo-material-simulator">/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1, "Expected exactly one h1");
  assert.match(html, /<h1>FGO Material Simulator &amp; Servant Planner<\/h1>/);
  assert.match(html, /\/fgo-material-simulator\.js\?v=20261204/);
  assert.match(html, /href="\/tier-list\/fgo"/);

  for (const marker of [
    "Artoria Caster (Castoria)",
    "Oberon",
    "Koyanskaya of Light",
    "Morgan",
    "Arts Looping Core",
    "Buster Looping Core",
    "Quick Core",
    "Evil Bone",
    "Proof of Hero",
  ]) {
    assert.ok(html.includes(marker), `SSR HTML missing "${marker}"`);
  }

  assert.equal(/\p{Script=Han}/u.test(html), false, "Page must stay English-only");
  assert.doesNotMatch(html, /\sstyle="/, "CSP forbids inline style attributes");
  assert.doesNotMatch(html, /\son[a-z]+="/i, "CSP forbids inline event handlers");

  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const parsed = blocks.map((b) => JSON.parse(b[1]));
  const types = new Set(parsed.map((node) => node["@type"]));
  assert.ok(types.has("BreadcrumbList"));
  assert.ok(types.has("WebApplication"));
  assert.ok(types.has("FAQPage"));
});

test("FGO dataset includes >= 24 Servants, 3 valid meta team presets, and valid material keys", () => {
  assert.ok(FGO_SERVANTS.length >= 24, `Expected >= 24 servants, got ${FGO_SERVANTS.length}`);
  assert.equal(FGO_PRESET_TEAMS.length, 3);
  const servantIds = new Set();
  for (const s of FGO_SERVANTS) {
    assert.ok(!servantIds.has(s.id), `Duplicate servant id ${s.id}`);
    servantIds.add(s.id);
    assert.equal(s.asc.length, 4);
    for (const stage of s.asc) {
      for (const matId of Object.keys(stage)) {
        assert.ok(FGO_MATERIALS[matId], `Unknown material ${matId} on ${s.id} asc`);
      }
    }
    for (const rec of [...Object.values(s.skill), ...Object.values(s.append)]) {
      for (const matId of Object.keys(rec)) {
        assert.ok(FGO_MATERIALS[matId], `Unknown material ${matId} on ${s.id} skill/append`);
      }
    }
  }
  for (const preset of FGO_PRESET_TEAMS) {
    assert.equal(preset.queue.length, 3);
    for (const item of preset.queue) {
      assert.ok(servantIds.has(item.id), `Preset ${preset.id} references unknown servant ${item.id}`);
    }
  }
});

test("/sitemap.xml, /llms.txt, /tier-lists, and /tier-list/fgo cross-link /fgo-material-simulator", async () => {
  const [smRes, llmsRes, dirRes, fgoBoardRes] = await Promise.all([
    worker.fetch(new Request("https://tier-list.org/sitemap.xml"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/llms.txt"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/tier-lists"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/tier-list/fgo"), env, { waitUntil() {} }),
  ]);
  const [xml, llms, dirHtml, fgoHtml] = await Promise.all([
    smRes.text(),
    llmsRes.text(),
    dirRes.text(),
    fgoBoardRes.text(),
  ]);
  assert.match(
    xml,
    /<loc>https:\/\/tier-list\.org\/fgo-material-simulator<\/loc>\s*<lastmod>2026-12-04<\/lastmod>/,
  );
  assert.match(llms, /https:\/\/tier-list\.org\/fgo-material-simulator/);
  assert.match(dirHtml, /href="\/fgo-material-simulator"/);
  assert.match(fgoHtml, /href="\/fgo-material-simulator"/);
});

test("public/fgo-material-simulator.js enforces zero innerHTML and computes exact 5-star QP, Lores, inventory deficit & #fgo= links", () => {
  const { src, api } = loadClientApi();
  assert.doesNotMatch(src, /\.innerHTML\b/, "Must never use innerHTML");
  assert.doesNotMatch(src, /\.outerHTML\b/, "Must never use outerHTML");
  assert.doesNotMatch(src, /insertAdjacentHTML\b/, "Must never use insertAdjacentHTML");
  assert.doesNotMatch(src, /setAttribute\(["']style["']/, "Must never inject inline style attributes");
  assert.doesNotMatch(src, /\p{Script=Han}/u, "Client script must stay English-only");

  const data = {
    materials: FGO_MATERIALS,
    qpTables: FGO_QP_TABLES,
    servants: FGO_SERVANTS,
    presets: FGO_PRESET_TEAMS,
  };

  // Single 5-star 0->4 Asc + 10/10/10 + Append 10 = 4.4M + 163.2M + 54.4M = 222,000,000 QP & 4 Lores
  const queue = [
    { id: "castoria", ascFrom: 0, ascTo: 4, s1From: 1, s1To: 10, s2From: 1, s2To: 10, s3From: 1, s3To: 10, apFrom: 0, apTo: 10 },
  ];
  const resZeroInv = api.calculateTotals(queue, {}, data);
  assert.equal(resZeroInv.servantCount, 1);
  assert.equal(resZeroInv.totalQp, 222_000_000);
  assert.equal(resZeroInv.totalLores, 4);
  assert.ok(resZeroInv.totalEstAp > 0);
  assert.ok(resZeroInv.estApples >= 1);

  const eggRow = resZeroInv.rows.find((r) => r.id === "egg");
  assert.ok(eggRow && eggRow.required === 51, `Expected Castoria Eggs = 51, got ${eggRow?.required}`);

  // Owned inventory reduces deficit & AP
  const resWithInv = api.calculateTotals(queue, { egg: 20, bell: 96 }, data);
  const eggRow2 = resWithInv.rows.find((r) => r.id === "egg");
  const bellRow2 = resWithInv.rows.find((r) => r.id === "bell");
  assert.equal(eggRow2.deficit, 31);
  assert.equal(bellRow2.deficit, 0);
  assert.ok(resWithInv.totalEstAp < resZeroInv.totalEstAp);

  // Share link round-trip
  const validIds = new Set(FGO_SERVANTS.map((s) => s.id));
  const state = { queue, inventory: { egg: 20 } };
  const shareUrl = api.buildShareUrl(state, "https://tier-list.org");
  assert.ok(shareUrl.startsWith("https://tier-list.org/fgo-material-simulator#fgo="));
  const decoded = api.decodePlanHash(shareUrl.slice(shareUrl.indexOf("#fgo=")), validIds);
  assert.equal(decoded.queue.length, 1);
  assert.equal(decoded.queue[0].id, "castoria");
  assert.equal(decoded.inventory.egg, 20);
  assert.equal(api.decodePlanHash("#fgo=bad-hash!!!", validIds), null);

  // Markdown & JSON exports
  const md = api.buildMarkdownPlan(state, resWithInv, data, "https://tier-list.org");
  assert.match(md, /Artoria Caster \(Castoria\)/);
  assert.match(md, /222,000,000/);
  const json = JSON.parse(api.buildJsonPlan(state, resWithInv));
  assert.equal(json.summary.totalQp, 222_000_000);
  assert.equal(json.summary.totalLores, 4);
});
