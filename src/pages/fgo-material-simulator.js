import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema } from "../seo/schema.js";
import { breadcrumbs, faqList, sectionHead } from "../ui/components.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";
import {
  FGO_MATERIALS,
  FGO_PRESET_TEAMS,
  FGO_QP_TABLES,
  FGO_SERVANTS,
} from "../data/fgo-materials.js";

const PATH = "/fgo-material-simulator";

const FAQS = [
  [
    "How much QP and how many Crystallized Lores does a 5-Star Servant need for 10/10/10?",
    "Raising a 5-Star (SSR) Servant from Ascension 0 to 4 costs 4,400,000 QP, and raising all three active skills from level 1 to 10 costs 163,200,000 QP plus 3 Crystallized Lores (54,400,000 QP and 1 Lore per skill). Adding one Append Skill (such as Append 2 Mana Loading) from level 1 to 10 adds another 54,400,000 QP and 1 Crystallized Lore, bringing a fully maxed 10/10/10 + Append 10 SSR to 222,000,000 QP and 4 Lores.",
  ],
  [
    "How does the owned inventory deficit and Free Quest AP estimate work?",
    "Enter how many of each material you currently hold in the Owned column of the Material Deficit table. The simulator subtracts your inventory live to compute your Net Deficit and multiplies remaining drops by each material's best standard Free Quest AP-per-drop rate (for example, Fuyuki X-C at ~22 AP/drop for Evil Bones or America Charlotte at ~28.8 AP/drop for Void's Dust), converting total AP into Golden Apples (140 AP each).",
  ],
  [
    "Which FGO looping preset should I load first for 3-turn farming?",
    "Load Arts Looping Core (Castoria + Space Ishtar + Oberon) for the most flexible CE-agnostic 3-turn farming setup, Buster Looping Core (Koyanskaya of Light + Morgan + Oberon) for 90++ irregular waves, or Quick Core (Ruler Skadi + Caster Skadi + Melusine) for crit-heavy Quick and flexible 100% battery clearing. You can add or remove any of the 26 meta Servants after loading a preset.",
  ],
  [
    "Does this FGO Material Simulator save my Servant queue and material inventory?",
    "Yes. Your planned Servants, current-to-target Ascension/Skill/Append sliders, and owned material counts save automatically to your browser's localStorage with zero login. You can also click Copy #fgo= Share Link to bookmark or share an exact farming plan across devices, or export Markdown and JSON snapshots.",
  ],
  [
    "Why should I plan Append Skill 2 (Mana Loading) alongside active skills?",
    "Append Skill 2 grants 10% to 20% starting NP gauge at level 10, allowing Buster loopers like Morgan, Melusine, and Kukulkan or Arts omni-loopers like Space Ishtar to run 50% starting-charge Event CEs or Black Grail setups without needing an extra plugsuit charge. Setting Append Target to 10 automatically factors in the extra QP, Lore, and mats.",
  ],
  [
    "Where can I compare Servant meta rankings before spending my Crystallized Lores?",
    "Check our Fate/Grand Order Servant Tier List (/tier-list/fgo) to compare starter meta picks and live community votes for Castoria, Oberon, Koyanskaya of Light, Morgan, Melusine, and more before committing scarce Lores and QP.",
  ],
];

function webAppSchema(site) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "FGO Material Simulator — Fate/Grand Order Ascension, Skill & QP Planner",
    url: `${site.origin}${PATH}`,
    description:
      "Free browser-based Fate/Grand Order (FGO) material simulator. Calculate Ascension (0-4), Skill (1-10), Append (0-10), QP, Crystallized Lore, owned inventory deficit, and optimal Free Quest AP farming plans for 26+ meta Servants.",
    applicationCategory: "GameApplication",
    operatingSystem: "Web Browser",
    browserRequirements: "Requires JavaScript; runs 100% locally in desktop and mobile browsers.",
    isAccessibleForFree: true,
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.origin,
      logo: {
        "@type": "ImageObject",
        url: `${site.origin}/apple-touch-icon.png`,
        width: 180,
        height: 180,
      },
    },
  };
}

function safeJsonForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

function topMatsForServant(servant) {
  const counts = {};
  for (const stage of servant.asc) {
    for (const [mat, qty] of Object.entries(stage)) {
      counts[mat] = (counts[mat] || 0) + qty;
    }
  }
  for (const lv of [5, 6, 7, 8, 9]) {
    const rec = servant.skill[lv] || {};
    for (const [mat, qty] of Object.entries(rec)) {
      counts[mat] = (counts[mat] || 0) + qty * 3;
    }
  }
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([id, qty]) => `${FGO_MATERIALS[id]?.name || id} ×${qty}`)
    .join(", ");
}

export function renderFgoMaterialSimulator({ site }) {
  const fullTitle = "FGO Material Simulator — Servant Ascension, Skill & QP Calculator";
  const meta = {
    ...pageMeta({
      site,
      title: fullTitle,
      description:
        "Free Fate/Grand Order (FGO) material simulator. Plan Ascension, Skill 1–10 & Append levels for 26 meta Servants, track inventory gaps, QP, Lores & best Free Quest farming nodes.",
      path: PATH,
    }),
    title: fullTitle,
  };

  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Fate/Grand Order Tier List", href: "/tier-list/fgo" },
      { label: "FGO Material Simulator", href: PATH },
    ]),
    webAppSchema(site),
    faqPageSchema(FAQS),
  ];

  const seedPayload = {
    materials: FGO_MATERIALS,
    qpTables: FGO_QP_TABLES,
    servants: FGO_SERVANTS,
    presets: FGO_PRESET_TEAMS,
  };

  const classes = [...new Set(FGO_SERVANTS.map((s) => s.cls))];
  const freeQuestMaterials = Object.values(FGO_MATERIALS).filter((m) => m.id !== "lore");

  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "FGO Tier List", href: "/tier-list/fgo" },
    { label: "FGO Material Simulator", href: PATH },
  ])}
  <p class="eyebrow">Fate/Grand Order · Pure-browser Ascension, Skill &amp; Append planner</p>
  <h1>FGO Material Simulator &amp; Servant Planner</h1>
  <p class="lede">Queue multiple Servants, set current-to-target <strong>Ascension (0→4)</strong>, <strong>Skills (1→10)</strong>, and <strong>Append (0→10)</strong>, subtract your owned inventory, and see exact <strong>QP</strong>, <strong>Crystallized Lores</strong>, net material deficits, and optimal <strong>Free Quest AP/drop</strong> nodes in real time.</p>
  <div class="row">
    <span class="badge">${FGO_SERVANTS.length} Meta Servants</span>
    <span class="badge">${Object.keys(FGO_MATERIALS).length} Core Materials</span>
    <span class="badge">3 Looping Team Presets</span>
    <a class="chip" href="/tier-list/fgo">📊 View FGO Servant Tier List →</a>
  </div>
</div>

<section class="section-tight" id="fgo-workbench"><div class="wrap">
  <div class="fgo-app" data-fgo-app>
    <script type="application/json" data-fgo-seed>${safeJsonForScript(seedPayload)}</script>

    <div class="fgo-presets" role="group" aria-label="FGO meta looping team presets">
      <span class="fgo-preset-label">Meta team preset:</span>
      ${FGO_PRESET_TEAMS.map(
        (preset, idx) =>
          `<button type="button" class="btn btn-sm${idx === 0 ? " is-active" : ""}" data-fgo-preset="${escapeAttr(preset.id)}" aria-pressed="${idx === 0 ? "true" : "false"}">${escapeHtml(preset.name)}</button>`,
      ).join("")}
      <button type="button" class="btn btn-sm btn-danger" data-fgo-clear-queue>Clear Queue</button>
    </div>

    <div class="fgo-kpis" aria-live="polite">
      <div class="kpi">
        <span>Planned Servants</span>
        <b data-fgo-kpi-servants>3</b>
      </div>
      <div class="kpi">
        <span>Total QP Needed</span>
        <b data-fgo-kpi-qp>611.6M</b>
      </div>
      <div class="kpi">
        <span>Crystallized Lores</span>
        <b data-fgo-kpi-lores>11</b>
      </div>
      <div class="kpi">
        <span>Est. Farming AP / Apples</span>
        <b data-fgo-kpi-ap>0 AP</b>
      </div>
    </div>

    <div class="fgo-grid">
      <div class="fgo-main">
        <div class="fgo-card">
          <div class="fgo-card-head">
            <div>
              <h2>1. Planned Servant Queue</h2>
              <p class="small muted">Adjust Ascension, 3 active Skills, and Append levels. Totals recalculate on every change.</p>
            </div>
            <div class="fgo-actions">
              <button type="button" class="btn btn-primary btn-sm" data-fgo-copy-md>Copy Markdown Plan</button>
              <button type="button" class="btn btn-sm" data-fgo-export-json>Export JSON</button>
              <button type="button" class="btn btn-sm" data-fgo-copy-share>Copy #fgo= Share Link</button>
            </div>
          </div>
          <p class="small fgo-status" data-fgo-status role="status" aria-live="polite"></p>
          <div class="fgo-queue-list" data-fgo-queue></div>
        </div>

        <div class="fgo-card">
          <div class="fgo-card-head">
            <div>
              <h2>2. Material Deficit &amp; Best Free Quest Nodes</h2>
              <p class="small muted">Type your current inventory in <strong>Owned</strong> to compute live Net Deficit and estimated Free Quest AP.</p>
            </div>
            <div class="fgo-actions">
              <label class="pz-check-pill">
                <input type="checkbox" data-fgo-deficit-only>
                <span>Show Missing Only</span>
              </label>
              <button type="button" class="btn btn-sm" data-fgo-reset-inv>Reset Inventory</button>
            </div>
          </div>
          <div class="table-wrap">
            <table class="fgo-mat-table">
              <thead>
                <tr>
                  <th scope="col">Material</th>
                  <th scope="col">Rarity</th>
                  <th scope="col">Need</th>
                  <th scope="col">Owned</th>
                  <th scope="col">Net Deficit</th>
                  <th scope="col">Best Free Quest Node</th>
                  <th scope="col">Est. AP</th>
                </tr>
              </thead>
              <tbody data-fgo-mat-tbody></tbody>
            </table>
          </div>
          <p class="table-hint">Swipe horizontally on mobile to enter Owned inventory and inspect AP estimates.</p>
        </div>
      </div>

      <aside class="fgo-side">
        <div class="fgo-card fgo-sticky">
          <div class="fgo-card-head">
            <h3>Add Servant to Queue</h3>
            <span class="badge" data-fgo-catalog-count>${FGO_SERVANTS.length} available</span>
          </div>
          <div class="field">
            <label for="fgo-search">Search Servant or role</label>
            <input class="input" id="fgo-search" data-fgo-search type="search" placeholder="Castoria, Oberon, Morgan, Melusine, Arts…" autocomplete="off">
          </div>
          <div class="field">
            <label for="fgo-class-filter">Filter by Class</label>
            <select class="input" id="fgo-class-filter" data-fgo-class>
              <option value="all">All Classes (${FGO_SERVANTS.length})</option>
              ${classes.map((cls) => `<option value="${escapeAttr(cls)}">${escapeHtml(cls)}</option>`).join("")}
            </select>
          </div>
          <div class="fgo-catalog" data-fgo-catalog>
            ${FGO_SERVANTS.slice(0, 10)
              .map(
                (s) => `<div class="fgo-cat-row">
              <div>
                <strong>${escapeHtml(s.name)}</strong>
                <span class="tiny muted">${s.rarity}★ ${escapeHtml(s.cls)} · ${escapeHtml(s.role)}</span>
              </div>
              <button type="button" class="btn btn-sm" data-fgo-add="${escapeAttr(s.id)}">+ Add</button>
            </div>`,
              )
              .join("")}
          </div>
          <div class="notice">
            <strong>Comparing who to max first?</strong> Open the live <a href="/tier-list/fgo">Fate/Grand Order Servant Tier List</a> to see S-tier supports &amp; loopers before spending Lores.
          </div>
        </div>
      </aside>
    </div>
  </div>
</div></section>

<section class="section-tight" id="fgo-servant-reference"><div class="wrap">
  ${sectionHead({
    eyebrow: "Servant Material Overview",
    title: "26 Meta FGO Servants — Ascension & 10/10/10 Material Bottlenecks",
    description:
      "Quick reference showing the heaviest material bottlenecks for each meta support, 3-turn looper, and challenge-quest anchor.",
  })}
  <div class="table-wrap table-bounded">
    <table>
      <thead>
        <tr>
          <th scope="col">Servant</th>
          <th scope="col">Rarity &amp; Class</th>
          <th scope="col">Meta Role</th>
          <th scope="col">Top Material Bottlenecks (Asc + 10/10/10)</th>
        </tr>
      </thead>
      <tbody>
        ${FGO_SERVANTS.map(
          (s) => `<tr>
          <th scope="row">${escapeHtml(s.name)}</th>
          <td>${s.rarity}★ ${escapeHtml(s.cls)}</td>
          <td>${escapeHtml(s.role)}</td>
          <td class="small">${escapeHtml(topMatsForServant(s))}</td>
        </tr>`,
        ).join("")}
      </tbody>
    </table>
  </div>
  <p class="table-hint">Swipe horizontally on mobile to read full Servant material bottlenecks.</p>
</div></section>

<section class="section-tight" id="fgo-free-quests"><div class="wrap">
  ${sectionHead({
    eyebrow: "AP Efficiency Cheat Sheet",
    title: "Best FGO Free Quest farming nodes by material",
    description:
      "Standard non-event Free Quest nodes ranked by average AP per drop so you know where to spend natural AP between lotto events.",
  })}
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th scope="col">Material</th>
          <th scope="col">Rarity</th>
          <th scope="col">Best Free Quest Node</th>
          <th scope="col">Est. AP / Drop</th>
        </tr>
      </thead>
      <tbody>
        ${freeQuestMaterials
          .map(
            (m) => `<tr>
          <th scope="row">${escapeHtml(m.name)}</th>
          <td><span class="badge fgo-rar-${escapeAttr(m.rarity.toLowerCase())}">${escapeHtml(m.rarity)}</span></td>
          <td>${escapeHtml(m.node)}</td>
          <td class="num">${m.apPerDrop.toFixed(1)} AP</td>
        </tr>`,
          )
          .join("")}
      </tbody>
    </table>
  </div>
  <p class="table-hint">Swipe horizontally on mobile to view Free Quest AP rates.</p>
</div></section>

<section class="section-tight" id="fgo-faq"><div class="wrap">
  ${sectionHead({
    eyebrow: "Master FAQ",
    title: "FGO Material Simulator FAQ",
  })}
  ${faqList(FAQS, { id: "fgo-faq-list" })}
</div></section>

<section class="section-tight"><div class="wrap">
  <div class="cta-band">
    <div>
      <h2>Deciding who gets your next Crystallized Lores &amp; Grails?</h2>
      <p>Vote on the live Fate/Grand Order Tier List or build your own custom Servant priority ranking in seconds.</p>
    </div>
    <div class="row">
      <a class="btn" href="/tier-list/fgo">Open FGO Tier List</a>
      <a class="btn btn-ghost" href="/tier-list-maker">Open Tier List Maker</a>
    </div>
  </div>
</div></section>
`;

  return {
    meta,
    schema,
    body,
    includeFgoSim: true,
    publicCacheable: true,
  };
}
