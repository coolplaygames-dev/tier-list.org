import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import worker from "../src/worker.js";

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
  const src = readFileSync(new URL("../public/slg-alliance-tracker.js", import.meta.url), "utf8");
  const ctx = {
    window: {},
    TextEncoder,
    TextDecoder,
    btoa,
    atob,
  };
  ctx.window = ctx;
  runInNewContext(src, ctx, { filename: "slg-alliance-tracker.js" });
  return { src, api: ctx.SlgAllianceTracker };
}

test("/slg-alliance-contribution-tracker renders HTTP 200 English HTML with SEO, JSON-LD, cache-control, and zero inline styles", async () => {
  const res = await worker.fetch(
    new Request("https://tier-list.org/slg-alliance-contribution-tracker"),
    env,
    { waitUntil() {} },
  );
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("cache-control"), "public, max-age=0, must-revalidate");

  const html = await res.text();
  assert.match(html, /<html lang="en">/);
  assert.match(
    html,
    /<title>SLG Alliance Contribution &amp; Chest Tracker — Kingshot, Last War, Whiteout Survival &amp; Total Battle<\/title>/,
  );
  assert.match(html, /<link rel="canonical" href="https:\/\/tier-list\.org\/slg-alliance-contribution-tracker">/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /name="twitter:card"/);
  assert.match(html, /<h1>SLG Alliance Contribution &amp; Chest Tracker<\/h1>/);
  assert.match(html, /\/slg-alliance-tracker\.js\?v=20261203/);
  assert.match(html, /href="\/pricing"/);
  assert.match(html, /\$19/);
  assert.match(html, /\$49/);
  assert.match(html, /\$149/);
  assert.match(html, /TB Clan Portal/);
  assert.match(html, /Alliance Tracker/);
  assert.match(html, /Kingshot Guide/);
  assert.match(html, /Alliance Hub/);

  // Strict CSP & English-only invariants
  assert.equal(/\p{Script=Han}/u.test(html), false, "Page must stay English-only");
  assert.doesNotMatch(html, /\sstyle="/, "CSP forbids inline style attributes");
  assert.doesNotMatch(html, /\son[a-z]+="/i, "CSP forbids inline event handlers");

  // Parse all JSON-LD blocks
  const blocks = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)];
  const parsed = blocks.map((b) => JSON.parse(b[1]));
  const types = new Set(parsed.map((node) => node["@type"]));
  assert.ok(types.has("BreadcrumbList"), "Must include BreadcrumbList JSON-LD");
  assert.ok(types.has("SoftwareApplication"), "Must include SoftwareApplication JSON-LD");
  assert.ok(types.has("FAQPage"), "Must include FAQPage JSON-LD");

  const faqNode = parsed.find((node) => node["@type"] === "FAQPage");
  assert.ok(Array.isArray(faqNode.mainEntity) && faqNode.mainEntity.length >= 5, "FAQPage must have >= 5 questions");
  const faqText = JSON.stringify(faqNode);
  assert.match(faqText, /Kingshot/);
  assert.match(faqText, /Total Battle/);
  assert.match(faqText, /Last War/);
  assert.match(faqText, /Whiteout Survival/);
  assert.match(faqText, /Discord/);
  assert.match(faqText, /localStorage|browser|Terms of Service/i);
});

test("/sitemap.xml, /llms.txt, and /llms-full.txt include /slg-alliance-contribution-tracker", async () => {
  const [smRes, llmsRes, llmsFullRes] = await Promise.all([
    worker.fetch(new Request("https://tier-list.org/sitemap.xml"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/llms.txt"), env, { waitUntil() {} }),
    worker.fetch(new Request("https://tier-list.org/llms-full.txt"), env, { waitUntil() {} }),
  ]);
  assert.equal(smRes.status, 200);
  assert.equal(llmsRes.status, 200);
  assert.equal(llmsFullRes.status, 200);

  const [xml, llms, llmsFull] = await Promise.all([smRes.text(), llmsRes.text(), llmsFullRes.text()]);
  assert.match(xml, /<loc>https:\/\/tier-list\.org\/slg-alliance-contribution-tracker<\/loc>/);
  assert.match(llms, /https:\/\/tier-list\.org\/slg-alliance-contribution-tracker/);
  assert.match(llmsFull, /https:\/\/tier-list\.org\/slg-alliance-contribution-tracker/);
});

test("public/slg-alliance-tracker.js enforces zero innerHTML and ships all 4 SLG presets with 15 demo members each", () => {
  const { src, api } = loadClientApi();
  assert.doesNotMatch(src, /\.innerHTML\b/, "Must never use innerHTML");
  assert.doesNotMatch(src, /\.outerHTML\b/, "Must never use outerHTML");
  assert.doesNotMatch(src, /insertAdjacentHTML\b/, "Must never use insertAdjacentHTML");
  assert.doesNotMatch(src, /\p{Script=Han}/u, "Client script must stay English-only");

  for (const key of ["kingshot", "total_battle", "last_war", "whiteout_survival"]) {
    const preset = api.PRESETS[key];
    assert.ok(preset, `Preset ${key} must exist`);
    assert.equal(preset.demo.length, 15, `Preset ${key} must include 15 demo members`);
    assert.ok(preset.defaults.minChests > 0);
    assert.ok(preset.defaults.minEventPts > 0);
  }
});

test("paste parser handles comma, Tab, pipe, header rows, quoted numbers, and K/M shorthand", () => {
  const { api } = loadClientApi();
  const sample = [
    "Name, PowerM, Chests, EventPts",
    'SovereignRex, 218.4M, 74, "42,500"',
    "IronFang\t152.0\t52\t28.5k",
    "1 | CryptRaider | 284.8 | 71 | 36400",
    "SleeperAlt; 74.2; 6; 3200",
  ].join("\n");

  const rows = JSON.parse(JSON.stringify(api.parseRosterText(sample)));
  assert.equal(rows.length, 4);
  assert.deepEqual(rows[0], { name: "SovereignRex", powerM: 218.4, chests: 74, eventPts: 42500 });
  assert.deepEqual(rows[1], { name: "IronFang", powerM: 152, chests: 52, eventPts: 28500 });
  assert.deepEqual(rows[2], { name: "CryptRaider", powerM: 284.8, chests: 71, eventPts: 36400 });
  assert.deepEqual(rows[3], { name: "SleeperAlt", powerM: 74.2, chests: 6, eventPts: 3200 });
});

test("evaluateRoster accurately classifies S / A / B / C / Kick-Risk and aggregates KPIs", () => {
  const { api } = loadClientApi();
  const thresholds = { minChests: 40, minEventPts: 20000, kickThreshold: 45 };
  const members = [
    { name: "WhaleCarry", powerM: 220, chests: 70, eventPts: 36000 }, // 175% & 180% -> 178% -> S
    { name: "CoreOfficer", powerM: 150, chests: 48, eventPts: 25000 }, // 120% & 125% -> 123% -> A
    { name: "SafeGrinder", powerM: 110, chests: 40, eventPts: 20000 }, // 100% & 100% -> 100% -> B
    { name: "WarningMid", powerM: 95, chests: 28, eventPts: 14000 }, // 70% & 70% -> 70% -> C
    { name: "GhostAlt", powerM: 60, chests: 4, eventPts: 2000 }, // 10% & 10% -> 10% -> KICK
  ];

  const result = api.evaluateRoster(members, thresholds, "kingshot");
  assert.deepEqual(
    result.ranked.map((r) => [r.name, r.tier]),
    [
      ["WhaleCarry", "S"],
      ["CoreOfficer", "A"],
      ["SafeGrinder", "B"],
      ["WarningMid", "C"],
      ["GhostAlt", "KICK"],
    ],
  );
  assert.equal(result.summary.memberCount, 5);
  assert.equal(result.summary.totalChests, 190);
  assert.equal(result.summary.passingCount, 3);
  assert.equal(result.summary.compliancePct, 60);
  assert.equal(result.summary.warningCount, 2);
  assert.equal(result.summary.kickRiskCount, 1);
});

test("#clan= share link encodes and decodes safely including hostile strings", () => {
  const { api } = loadClientApi();
  const hostile = "</script><img src=x onerror=alert(1)>";
  const state = {
    preset: "last_war",
    allianceName: "[WLF] Iron Wolves",
    weekLabel: "Week 49 · VS Duel",
    thresholds: { minChests: 40, minEventPts: 30000, kickThreshold: 45 },
    members: [
      { name: hostile, powerM: 140.5, chests: 65, eventPts: 51000 },
      { name: "RadarOpsR4", powerM: 112.1, chests: 48, eventPts: 36800 },
    ],
  };

  const url = api.buildShareUrl(state, "https://tier-list.org");
  assert.ok(url.startsWith("https://tier-list.org/slg-alliance-contribution-tracker#clan="));
  const hash = url.slice(url.indexOf("#clan="));
  const decoded = api.decodeClanSnapshot(hash);
  assert.ok(decoded);
  assert.equal(decoded.preset, "last_war");
  assert.equal(decoded.allianceName, "[WLF] Iron Wolves");
  assert.equal(decoded.members.length, 2);
  assert.equal(decoded.members[0].name, hostile.slice(0, 28));
  assert.equal(decoded.members[0].chests, 65);
  assert.equal(api.decodeClanSnapshot("#clan=not-valid-base64!!!"), null);
});

test("Discord report and unredacted TSV output complete MVP, warning, and tab-separated rows", () => {
  const { api } = loadClientApi();
  const state = api.defaultStateForPreset("whiteout_survival");
  const evaluation = api.evaluateRoster(state.members, state.thresholds, state.preset);

  const discord = api.buildDiscordReport(state, evaluation);
  assert.match(discord, /\[ICE\] Frost Vanguard — Whiteout Survival Weekly Contribution Report/);
  assert.match(discord, /Top 5 Weekly MVPs/);
  assert.match(discord, /GlacierKing/);
  assert.match(discord, /\[KICK-RISK\]/);
  assert.match(discord, /ZeroCoalAlt/);
  assert.match(discord, /https:\/\/tier-list\.org\/slg-alliance-contribution-tracker/);

  const tsv = api.buildTsv(state, evaluation);
  const lines = tsv.split("\n");
  assert.equal(lines.length, 16, "1 header + 15 member rows");
  assert.match(lines[0], /^Rank\tPlayer\tTier\tStatus\tPower \(M\)\tWeekly Chests\tSvS \/ Bear Pts \(K\)\tScorePct\tQuotaMet$/);
  assert.match(lines[1], /^1\tGlacierKing\tS\tS-Tier Whale\t295\.0\t96\t51200\t/);
});

test("EN homepage / TDH remains unchanged and footer links to /slg-alliance-contribution-tracker", async () => {
  const res = await worker.fetch(new Request("https://tier-list.org/"), env, { waitUntil() {} });
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<title>Tier List Maker — Create &amp; Share Tier Lists Free<\/title>/);
  assert.match(
    html,
    /<meta name="description" content="Make a tier list free in your browser\. Drag items into S, A, B, C, D and F, compare community rankings for games, anime and movies, then share a link or PNG\.">/,
  );
  assert.match(html, /<h1>Make tier lists free\.<br>Rank anything\.<\/h1>/);
  assert.match(html, /href="\/slg-alliance-contribution-tracker"/);
});
