import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema } from "../seo/schema.js";
import { breadcrumbs, faqList, sectionHead } from "../ui/components.js";
import { faqPageSchema } from "./schema-helpers.js";

const PATH = "/slg-alliance-contribution-tracker";

const FAQS = [
  [
    "How do I track Kingshot Bear Hunt damage and weekly alliance chests here?",
    "Select the Kingshot preset at the top of the tracker. Paste your roster rows (Name, Power in M, Weekly Chests, and Bear Hunt / KvK Prep points) from Google Sheets, Excel, or OCR notes, or click Load 15-Member Demo Roster to test it immediately. Every player is automatically graded S-Tier Whale through Kick-Risk against your custom weekly minimums.",
  ],
  [
    "Does this work as a free Total Battle chest counter without a monthly subscription?",
    "Yes. Switch to the Total Battle preset to score Crypt Chests alongside Citadel, Ancients, and Epic Points. Unlike €5–€25/month clan portals, this browser workbench runs at $0 with no recurring fee, no clan account lock-in, and one-click TSV export for your officer spreadsheet.",
  ],
  [
    "Can R4 and R5 officers track Last War: Survival VS Alliance Duel (Mon–Sat) and Desert Storm?",
    "Yes. Pick the Last War: Survival preset to track Mon–Sat VS Alliance Duel scores alongside weekly donations and Desert Storm participation. Set your alliance's weekly chest and VS score floor, then copy a ready-to-post Discord announcement listing Top 5 MVPs and every member below quota.",
  ],
  [
    "How does Whiteout Survival Bear Trap, SvS Prep, Foundry, and Crazy Joe scoring work?",
    "Choose the Whiteout Survival preset to combine weekly alliance chests with combined Bear Trap, SvS Prep, Foundry, and Crazy Joe event scores. Anyone hitting 145%+ of quota earns S-Tier Whale, 115%+ earns A-Tier Core, quota passers earn B-Tier Safe, partial contributors trigger C-Tier Warning, and players below your Kick-Risk threshold light up red.",
  ],
  [
    "How do I share the weekly leaderboard on Discord without letting members edit it?",
    "Use Copy Discord Report for a formatted Markdown summary, Export HD PNG (1200 px) for a crisp leaderboard graphic, or Copy Read-Only Share Link (#clan=...) so every member can open the live sorted table in their browser without touching your master copy. For 3850 px 4K watermark-free alliance posters, optional one-time packs ($19 / $49 / $149) are available on our pricing page with no auto-renewal.",
  ],
  [
    "Is this SLG alliance tracker safe under game Terms of Service? Will it get my account banned?",
    "Completely safe. Everything runs 100% locally in your browser using manual paste or spreadsheet import—we never ask for your game login, never connect to game servers, and never inject OCR bots or memory readers into Kingshot, Total Battle, Last War, or Whiteout Survival. Your roster stays in your own browser localStorage and share links.",
  ],
];

function softwareAppSchema(site) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: "SLG Alliance Contribution & Chest Tracker",
    url: `${site.origin}${PATH}`,
    description:
      "Free browser-based SLG alliance contribution, weekly chest counter, S-to-Kick-Risk roster grader, Discord report generator, and PNG leaderboard maker for Kingshot, Total Battle, Last War: Survival, and Whiteout Survival.",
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

export function renderSlgAllianceTracker({ site }) {
  const fullTitle =
    "SLG Alliance Contribution & Chest Tracker — Kingshot, Last War, Whiteout Survival & Total Battle";
  const meta = {
    ...pageMeta({
      site,
      title: fullTitle,
      description:
        "Free SLG alliance tracker for Kingshot, Total Battle, Last War & Whiteout Survival. Paste chests & scores, auto-tier S to Kick-Risk, copy Discord & PNG.",
      path: PATH,
    }),
    title: fullTitle,
  };

  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "SLG Alliance Tracker", href: PATH },
    ]),
    softwareAppSchema(site),
    faqPageSchema(FAQS),
  ];

  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "SLG Alliance Tracker", href: PATH },
  ])}
  <p class="eyebrow">Free browser R4 / R5 officer workbench · Zero login · Zero ban risk</p>
  <h1>SLG Alliance Contribution &amp; Chest Tracker</h1>
  <p class="lede">Paste weekly chests and event scores in 3 seconds, grade your entire roster from <strong>S-Tier Whale</strong> to <strong>Kick-Risk</strong>, copy a formatted Discord battle report, export an HD PNG leaderboard, and share a read-only <code>#clan=</code> link with your alliance — no $15–$25/mo SaaS subscription required.</p>
  <div class="row">
    <span class="badge">Kingshot</span>
    <span class="badge">Total Battle</span>
    <span class="badge">Last War: Survival</span>
    <span class="badge">Whiteout Survival</span>
    <span class="badge">100% Local Browser</span>
  </div>
</div>

<section class="section-tight" id="slg-workbench"><div class="wrap">
  <div class="slg-app" data-slg-app>
    <div class="slg-readonly-banner" data-slg-readonly-banner hidden role="status">
      <div class="slg-readonly-copy">
        <strong data-slg-readonly-title>Viewing read-only alliance snapshot</strong>
        <p class="small muted" data-slg-readonly-sub>This weekly leaderboard was shared via a read-only #clan= link. Fork it into your own browser to edit rosters, change thresholds, or post next week's update.</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" data-slg-fork-copy>Switch to Editable Copy</button>
    </div>

    <div class="slg-presets" role="group" aria-label="SLG game presets">
      <span class="slg-preset-label">Game preset:</span>
      <button type="button" class="btn btn-sm is-active" data-slg-preset="kingshot" aria-pressed="true">Kingshot</button>
      <button type="button" class="btn btn-sm" data-slg-preset="total_battle" aria-pressed="false">Total Battle</button>
      <button type="button" class="btn btn-sm" data-slg-preset="last_war" aria-pressed="false">Last War: Survival</button>
      <button type="button" class="btn btn-sm" data-slg-preset="whiteout_survival" aria-pressed="false">Whiteout Survival</button>
    </div>

    <div class="slg-preset-strip">
      <strong data-slg-preset-name>Kingshot</strong>
      <span class="small muted" data-slg-preset-metrics>Bear Hunt Damage + KvK Prep + Alliance Tech + Weekly Chests</span>
    </div>

    <div class="slg-kpis" aria-live="polite">
      <div class="kpi">
        <span>Total Members</span>
        <b data-slg-kpi-members>0</b>
      </div>
      <div class="kpi">
        <span data-slg-kpi-chests-label>Total Weekly Chests</span>
        <b data-slg-kpi-chests>0</b>
      </div>
      <div class="kpi">
        <span>Quota Compliance</span>
        <b data-slg-kpi-compliance>0%</b>
      </div>
      <div class="kpi slg-kpi-alert">
        <span>Needs Reminder / Kick-Risk</span>
        <b data-slg-kpi-flagged>0</b>
      </div>
    </div>

    <div class="slg-grid">
      <div class="slg-main">
        <div class="slg-card">
          <div class="slg-card-head">
            <div>
              <h2 data-slg-board-title>[KNG] Weekly Alliance Leaderboard</h2>
              <p class="small muted" data-slg-board-sub>Sorted automatically by weighted quota score. Every tier updates live as you adjust weekly minimums.</p>
            </div>
            <span class="badge" data-slg-tier-summary>S: 0 · A: 0 · B: 0 · C: 0 · Kick: 0</span>
          </div>

          <div class="slg-export-bar" role="group" aria-label="R4 and R5 export tools">
            <button type="button" class="btn btn-primary btn-sm" data-slg-copy-discord>Copy Discord Report</button>
            <button type="button" class="btn btn-sm" data-slg-copy-tsv>Copy TSV (Sheets / Excel)</button>
            <button type="button" class="btn btn-sm" data-slg-download-tsv>Download .tsv</button>
            <button type="button" class="btn btn-sm" data-slg-export-png>Export HD PNG (1200 px)</button>
            <button type="button" class="btn btn-sm" data-slg-copy-share>Copy Read-Only #clan= Link</button>
          </div>
          <p class="small slg-status" data-slg-status role="status" aria-live="polite"></p>
          <p class="tiny muted slg-4k-note">Free 1200 px PNG is ready for Discord &amp; alliance announcements. Need watermark-free 3850 px 4K posters or custom studio overlays? See our one-time <a href="/pricing">4K Export &amp; Studio Packs ($19 / $49 / $149)</a> — no monthly subscription.</p>

          <div class="table-wrap slg-table-wrap">
            <table class="slg-table">
              <thead>
                <tr>
                  <th scope="col">#</th>
                  <th scope="col">Player</th>
                  <th scope="col">Tier &amp; Status</th>
                  <th scope="col" data-slg-col-power>Power (M)</th>
                  <th scope="col" data-slg-col-chests>Weekly Chests</th>
                  <th scope="col" data-slg-col-event>Event Pts</th>
                  <th scope="col">Score</th>
                  <th scope="col" data-slg-col-action>Action</th>
                </tr>
              </thead>
              <tbody data-slg-tbody></tbody>
            </table>
          </div>
          <p class="table-hint">Swipe horizontally on mobile to inspect all columns.</p>

          <details class="slg-discord-preview" open>
            <summary>Discord / Alliance Mail Report Preview (click Copy Discord Report above)</summary>
            <pre class="slg-preview-code" data-slg-discord-preview></pre>
          </details>
        </div>
      </div>

      <aside class="slg-side" data-slg-editor-panel>
        <div class="slg-card">
          <div class="slg-card-head">
            <h3>1. Alliance &amp; Weekly Quota</h3>
            <button type="button" class="btn btn-sm" data-slg-load-demo>Load 15-Member Demo Roster</button>
          </div>
          <div class="slg-form-row">
            <div class="field">
              <label for="slg-alliance-name">Alliance Tag &amp; Name</label>
              <input class="input" id="slg-alliance-name" data-slg-alliance-name maxlength="40" value="[KNG] Crown Vanguard" placeholder="e.g. [KNG] Crown Vanguard">
            </div>
            <div class="field">
              <label for="slg-week-label">Cycle / Week Label</label>
              <input class="input" id="slg-week-label" data-slg-week-label maxlength="32" value="Week 49 · KvK Prep" placeholder="e.g. Week 49 · Bear Hunt">
            </div>
          </div>
          <div class="slg-form-row slg-form-3">
            <div class="field">
              <label for="slg-min-chests" data-slg-min-chests-label>Min Weekly Chests</label>
              <input class="input mono" id="slg-min-chests" data-slg-min-chests type="number" min="1" max="100000" value="35">
            </div>
            <div class="field">
              <label for="slg-min-event" data-slg-min-event-label>Min Event Pts</label>
              <input class="input mono" id="slg-min-event" data-slg-min-event type="number" min="1" max="100000000" value="18000">
            </div>
            <div class="field">
              <label for="slg-kick-threshold">Kick-Risk Below (%)</label>
              <input class="input mono" id="slg-kick-threshold" data-slg-kick-threshold type="number" min="10" max="95" value="45">
            </div>
          </div>
          <p class="tiny muted slg-formula-note">Score = average of Chest % + Event % vs weekly minimums. S ≥ 145% · A ≥ 115% · B = Quota Met · C = Warning · Red = Kick-Risk (&lt; threshold).</p>
        </div>

        <div class="slg-card">
          <h3>2. 3-Second Paste Import</h3>
          <p class="small muted">Paste rows from spreadsheets, Discord notes, or OCR text. Format: <code>Name, PowerM, Chests, EventPts</code> (comma, Tab, semicolon, or <code>|</code> supported; supports <code>K</code>/<code>M</code> shorthand).</p>
          <div class="field">
            <label for="slg-paste-box" class="sr-only">Paste roster data</label>
            <textarea class="input slg-paste" id="slg-paste-box" data-slg-paste-box rows="5" placeholder="Valkyrie, 184.5, 68, 36400&#10;IronFang, 152.0, 52, 28900&#10;SleeperAlt, 74.2, 6, 3200"></textarea>
          </div>
          <div class="slg-actions">
            <button type="button" class="btn btn-primary btn-sm" data-slg-paste-replace>Import &amp; Replace Roster</button>
            <button type="button" class="btn btn-sm" data-slg-paste-append>Append Rows</button>
            <button type="button" class="btn btn-sm btn-danger" data-slg-clear>Clear All</button>
          </div>
        </div>

        <div class="slg-card">
          <h3>3. Add Single Member</h3>
          <form class="slg-add-form" data-slg-add-form>
            <div class="slg-form-row">
              <div class="field">
                <label for="slg-add-name">Player Name</label>
                <input class="input" id="slg-add-name" data-slg-add-name maxlength="28" required placeholder="e.g. FrostMarshal">
              </div>
              <div class="field">
                <label for="slg-add-power" data-slg-add-power-label>Power (M)</label>
                <input class="input mono" id="slg-add-power" data-slg-add-power type="number" step="0.1" min="0" max="99999" value="110">
              </div>
            </div>
            <div class="slg-form-row">
              <div class="field">
                <label for="slg-add-chests" data-slg-add-chests-label>Weekly Chests</label>
                <input class="input mono" id="slg-add-chests" data-slg-add-chests type="number" min="0" max="1000000" value="40">
              </div>
              <div class="field">
                <label for="slg-add-event" data-slg-add-event-label>Event Pts</label>
                <input class="input mono" id="slg-add-event" data-slg-add-event type="number" min="0" max="1000000000" value="22000">
              </div>
            </div>
            <button type="submit" class="btn btn-primary btn-sm">Add Member to Leaderboard</button>
          </form>
        </div>
      </aside>
    </div>
  </div>
</div></section>

<section class="section-tight" id="supported-slg-games"><div class="wrap">
  ${sectionHead({
    eyebrow: "4 heavy-spender SLG presets",
    title: "Built for the weekly quotas R4 & R5 officers actually enforce",
    description:
      "Each preset pre-fills realistic weekly chest minimums, event point floors, and column labels for the four largest strategy alliances.",
  })}
  <div class="grid cols-2">
    <article class="card">
      <p class="card-kicker">Kingshot Preset</p>
      <h3>Kingshot Bear Hunt &amp; KvK Prep Tracker</h3>
      <p class="small muted">Combine <strong>Bear Hunt Damage</strong>, <strong>KvK Prep points</strong>, <strong>Alliance Tech donations</strong>, and <strong>Weekly Chests</strong> into one transparent officer score. Spot inactive alts before KvK matchmaking locks.</p>
    </article>
    <article class="card">
      <p class="card-kicker">Total Battle Preset</p>
      <h3>Total Battle Crypt Chest &amp; Epic Points Counter</h3>
      <p class="small muted">Track <strong>Crypt Chests</strong>, <strong>Citadel clears</strong>, <strong>Ancients</strong>, and <strong>Epic Points</strong> without paying €5–€25 every month for a locked clan portal. Paste OCR exports or officer sheet rows directly.</p>
    </article>
    <article class="card">
      <p class="card-kicker">Last War: Survival Preset</p>
      <h3>Last War VS Alliance Duel (Mon–Sat) &amp; Desert Storm</h3>
      <p class="small muted">Audit <strong>Monday–Saturday VS Duel points</strong> alongside weekly donations and <strong>Desert Storm</strong> turnout. Generate a Discord callout list in one click before Sunday reset.</p>
    </article>
    <article class="card">
      <p class="card-kicker">Whiteout Survival Preset</p>
      <h3>Whiteout Survival Bear Trap, SvS Prep &amp; Crazy Joe</h3>
      <p class="small muted">Measure <strong>Bear Trap</strong> rallies, <strong>SvS Prep</strong>, <strong>Foundry Battle</strong>, and <strong>Crazy Joe</strong> waves alongside weekly chests so active F2P grinders and rally whales both get fair credit.</p>
    </article>
  </div>
</div></section>

<section class="section-tight" id="cost-comparison"><div class="wrap">
  ${sectionHead({
    eyebrow: "Transparent comparison",
    title: "SLG Alliance Tracker vs paid clan SaaS portals",
    description:
      "Most SLG alliance trackers lock basic chest counting and leaderboard sharing behind recurring monthly subscriptions. Here is how this browser workbench compares honestly.",
  })}
  <div class="table-wrap">
    <table class="cmp-table">
      <thead>
        <tr>
          <th scope="col">Tool</th>
          <th scope="col">Pricing Model</th>
          <th scope="col">Supported Games</th>
          <th scope="col">Login &amp; ToS Risk</th>
          <th scope="col">Discord / TSV / PNG / Share</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th scope="row">TB Clan Portal</th>
          <td>€5–€25 / month recurring</td>
          <td>Total Battle only</td>
          <td>Portal account + OCR upload</td>
          <td>Portal dashboard (paid tiers)</td>
        </tr>
        <tr>
          <th scope="row">Alliance Tracker</th>
          <td>$14.99–$24.99 / month recurring</td>
          <td>Selected SLG titles</td>
          <td>Account &amp; subscription required</td>
          <td>Cloud reports while subscribed</td>
        </tr>
        <tr>
          <th scope="row">Kingshot Guide Pro</th>
          <td>$9 / month recurring</td>
          <td>Kingshot focused</td>
          <td>Account required</td>
          <td>Member tables on paid tier</td>
        </tr>
        <tr>
          <th scope="row">Alliance Hub</th>
          <td>$50–$129 / year subscription</td>
          <td>Multi-clan SaaS</td>
          <td>Cloud account lock-in</td>
          <td>Annual license required</td>
        </tr>
        <tr>
          <th scope="row" class="cmp-win">Tier List SLG Tracker (This Page)</th>
          <td class="cmp-win"><strong>$0 browser workbench</strong> + optional one-time <a href="/pricing">4K packs ($19/$49/$149)</a></td>
          <td class="cmp-win"><strong>All 4 presets</strong> (Kingshot, Total Battle, Last War, Whiteout Survival)</td>
          <td class="cmp-win"><strong>Zero login · Zero ToS ban risk</strong> (100% local browser)</td>
          <td class="cmp-win"><strong>All 4 included free:</strong> Discord report, unredacted TSV, 1200 px PNG &amp; read-only <code>#clan=</code> link</td>
        </tr>
      </tbody>
    </table>
  </div>
  <p class="table-hint">Swipe horizontally on mobile to compare every column.</p>
</div></section>

<section class="section-tight" id="slg-faq"><div class="wrap">
  ${sectionHead({
    eyebrow: "Officer FAQ",
    title: "SLG Alliance Contribution & Chest Tracker FAQ",
  })}
  ${faqList(FAQS, { id: "slg-faq-list" })}
</div></section>

<section class="section-tight"><div class="wrap">
  <div class="cta-band">
    <div>
      <h2>Need watermark-free 4K alliance posters or hero tier lists?</h2>
      <p>Keep using this SLG workbench at $0 forever, or unlock 3850 px 4K exports once ($19 30-Day HD · $49 Creator Lifetime · $149 Team Studio) — never auto-renews.</p>
    </div>
    <div class="row">
      <a class="btn" href="/pricing">View One-Time 4K Packs</a>
      <a class="btn btn-ghost" href="/tier-list-maker">Open Tier List Maker</a>
    </div>
  </div>
</div></section>
`;

  return {
    meta,
    schema,
    body,
    includeSlgTracker: true,
    publicCacheable: true,
  };
}
