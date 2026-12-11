import { WINDOWS, WINDOW_LABELS } from "../trends/google-trends.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbs, ctaBand, scoreMeter, sectionHead } from "../ui/components.js";
import { liveBoardAndMaker } from "../ui/live-board.js";
import { escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";

const FAQS = [
  [
    "Where does this trending data come from?",
    "Google Trends related queries for the seed term “tier list”. Three scheduled checks a day collect top and rising queries across nine windows, from one hour to all available history. A failed or empty window is reported separately; the last successful timestamp is not a promise that every window refreshed.",
  ],
  [
    "Does a high score mean a page is published?",
    "No. A score means the query is moving. A page only appears after review. Rows marked “In review” are real candidates waiting in the admin queue, not live pages.",
  ],
  [
    "Why are some scores relative?",
    "Google Trends normalises each window to its own peak. A score is comparable inside one window, not across windows. The table always shows which window a row came from.",
  ],
];

export function renderTrending({ site, rows, window, lastRun, latestRun = null }) {
  const active = WINDOWS.includes(window) ? window : "now 7-d";
  const stale = !lastRun?.ran_at || Date.now() - Date.parse(lastRun.ran_at) > 10 * 60 * 60 * 1000;
  const meta = pageMeta({
    site,
    title: "Trending Tier Lists — Updated Daily",
    description:
      "Tier list queries moving on Google Trends right now — past hour, day, week and month. See what is rising, what is queued for review and what is already live.",
    path: "/trending",
  });
  const schema = [faqPageSchema(FAQS)];
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Trending", href: "/trending" },
  ])}
  <p class="eyebrow">Live queue</p>
  <h1>Trending tier lists</h1>
  <p class="lede">Related searches for “tier list”, collected from Google Trends and scored inside each window. A high score puts a query in the review queue; it does not publish a page by itself.</p>
  <div class="meta-row">
    <span>Last successful check for ${escapeHtml(WINDOW_LABELS[active])}: ${lastRun?.ran_at ? escapeHtml(new Date(lastRun.ran_at).toISOString().replace("T", " ").slice(0, 16)) + " UTC" : "no successful run yet"}</span>
    <span class="meta-sep" aria-hidden="true">·</span>
    <span>${lastRun?.source ? escapeHtml(lastRun.source) : "collector not connected"}</span>
  </div>
  ${stale || latestRun?.status !== "ok" && latestRun ? `<p class="notice">${latestRun?.status === "error" ? "The latest check failed. " : ""}${stale ? "This window is waiting for a fresh observation. " : ""}Previous results remain visible; they are not live search-volume estimates.</p>` : ""}
</div>

<section class="section-tight"><div class="wrap">
  <div class="chips">
    ${WINDOWS.map(
      (entry) =>
        `<a class="chip" href="/trending?window=${encodeURIComponent(entry)}"${entry === active ? ' aria-current="page"' : ""}>${escapeHtml(WINDOW_LABELS[entry])}</a>`,
    ).join("")}
  </div>
  <div class="table-wrap">
    <table>
      <thead><tr><th>#</th><th>Query</th><th>Score</th><th>Δ</th><th>Status</th></tr></thead>
      <tbody>
        ${rows
          .map((row, index) => {
            const delta = Number(row.trend_score || 0) - Number(row.previous_score || 0);
            const live = row.status === "approved";
            const name = row.display_name || row.term;
            return `<tr>
              <td class="num">${index + 1}</td>
              <td>${live ? `<a href="/tier-list/${escapeHtml(row.slug)}">${escapeHtml(name)}</a>` : `<strong>${escapeHtml(name)}</strong>`}</td>
              <td>${scoreMeter(row.trend_score)}</td>
              <td class="num">${delta > 0 ? `+${delta}` : delta < 0 ? String(delta) : "0"}</td>
              <td>${live ? `<span class="status status-approved">Published</span>` : `<span class="status status-pending">In review</span>`}</td>
            </tr>`;
          })
          .join("") || `<tr><td colspan="5">No observations for this window yet. The collector will fill this table on its next successful run.</td></tr>`}
      </tbody>
    </table>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({ eyebrow: "Method", title: "What moves a query onto this page" })}
  <div class="grid cols-3">
    <div class="card"><p class="card-kicker">Collect</p><h3>Nine windows · three checks daily</h3><p class="small muted">Past hour, 4 hours, day, 7 days, 30 days, 90 days, year, 5 years and all history. Short windows show momentum; long windows add context. Each has its own scale.</p></div>
    <div class="card"><p class="card-kicker">Filter</p><h3>Tier-list intent only</h3><p class="small muted">A query must contain “tier list” (or a curated alias). “Codes” queries are excluded because a tier list page would not answer them.</p></div>
    <div class="card"><p class="card-kicker">Decide</p><h3>Human review</h3><p class="small muted">New candidates wait in the admin queue. Approval publishes the page; rejection keeps it out of the queue on later runs.</p></div>
  </div>
</div></section>

<section class="section"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "FAQ", title: "About the trend data" })}
  <div class="faq">
    ${FAQS.map(
      ([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><div class="answer"><p>${escapeHtml(answer)}</p></div></details>`,
    ).join("")}
  </div>
</div></section>

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker()}
</div></section>

${ctaBand({ site, title: "See something missing?", text: "The maker starts blank. Build the board before the keyword gets its own page." })}
`;
  return { meta, schema, body, includeMaker: true };
}
