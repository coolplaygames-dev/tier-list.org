import { CATEGORIES } from "../data/keywords.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbs, scoreMeter, sectionHead } from "../ui/components.js";
import { escapeHtml } from "../ui/escape.js";
import { formatDate } from "./keyword.js";

function money(cents) {
  const value = Number(cents);
  if (!Number.isFinite(value)) return "—";
  return `$${(value / 100).toFixed(value % 100 === 0 ? 0 : 2)}`;
}

function probeOrder(email) {
  const value = String(email || "");
  return value.endsWith("@example.com") || value.startsWith("checkout-probe");
}

export function renderAdminOverview({ site, summary }) {
  const meta = pageMeta({
    site,
    title: "Admin — sign-ins, orders, queue",
    description: "Who signed in, which orders were paid, and which pages are waiting for a roster.",
    path: "/admin",
    robots: "noindex,nofollow",
  });
  const paid = Number(summary.orderCounts?.paid || 0);
  const accounts = summary.accounts || [];
  const orders = summary.recentOrders || [];
  const ready = (summary.pending || []).filter((row) => Number(row.item_count || 0) >= 10);
  const thin = (summary.pending || []).filter((row) => Number(row.item_count || 0) < 10);
  const newest = (summary.approved || []).slice(0, 12);
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Admin", href: "/admin" },
  ])}
  <div class="admin-top">
    <div>
      <p class="eyebrow">Owner console</p>
      <h1>Sign-ins and 4K export orders</h1>
      <p class="lede">${accounts.length} ${accounts.length === 1 ? "account has" : "accounts have"} signed in. ${paid} paid ${paid === 1 ? "order" : "orders"}. A page is published only when it already has ten named items.</p>
    </div>
  </div>
  <div class="admin-grid">
    <div class="kpi"><b>${accounts.length}</b><span>Accounts</span></div>
    <div class="kpi"><b>${paid}</b><span>Paid orders</span></div>
    <div class="kpi"><b>${summary.readyCount ?? ready.length}</b><span>Ready to publish</span></div>
    <div class="kpi"><b>${summary.keywordCounts.pending}</b><span>Pending</span></div>
    <div class="kpi"><b>${summary.indexableCount}</b><span>Indexable</span></div>
    <div class="kpi"><b>${summary.lists}</b><span>Saved lists</span></div>
    <div class="kpi"><b>${summary.votes}</b><span>Votes</span></div>
  </div>
</div>

<section class="section-tight"><div class="wrap admin-shell">
  <div class="stack-sm">
    ${sectionHead({
      eyebrow: `${accounts.length} signed in`,
      title: "Accounts",
      description: "Every email that completed a sign-in code. There is no separate customer list.",
    })}
    <div class="table-wrap admin-table">
      <table>
        <thead><tr><th>Email</th><th>First sign-in</th><th>Last sign-in</th></tr></thead>
        <tbody>
          ${accounts
            .map(
              (row) => `<tr>
                <td>${escapeHtml(row.email)}</td>
                <td class="tiny">${escapeHtml(formatDate(row.created_at))}</td>
                <td class="tiny">${escapeHtml(formatDate(row.last_login_at || row.created_at))}</td>
              </tr>`,
            )
            .join("") || `<tr><td colspan="3">Nobody has signed in.</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>

  <div class="stack-sm">
    ${sectionHead({
      eyebrow: `${paid} paid`,
      title: "Orders",
      description: "Paid means a self-serve 4K export or lifetime pack cleared. A pending row to example.com is a probe, not a customer.",
    })}
    <div class="table-wrap admin-table">
      <table>
        <thead><tr><th>When</th><th>Email</th><th>Status</th><th>Amount</th></tr></thead>
        <tbody>
          ${orders
            .map(
              (row) => `<tr>
                <td class="tiny">${escapeHtml(formatDate(row.created_at))}</td>
                <td class="tiny">${escapeHtml(row.email || "—")}${probeOrder(row.email) ? ` <span class="muted">probe</span>` : ""}</td>
                <td><span class="status status-${row.status === "paid" ? "ok" : "pending"}">${escapeHtml(row.status)}</span></td>
                <td class="num">${money(row.amount_cents)}</td>
              </tr>`,
            )
            .join("") || `<tr><td colspan="4">No orders.</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>

  <div class="stack-sm">
    ${sectionHead({
      eyebrow: `${summary.readyCount ?? ready.length} ready`,
      title: "Ready to publish",
      description: "These pending pages already have ten names. Everything else in the queue stays unpublished.",
    })}
    <div class="table-wrap admin-table">
      <table>
        <thead><tr><th>Query</th><th>Score</th><th>Items</th><th></th></tr></thead>
        <tbody>
          ${ready
            .map(
              (row) => `<tr>
                <td><strong>${escapeHtml(row.display_name || row.term)}</strong></td>
                <td>${scoreMeter(row.trend_score)}</td>
                <td class="num">${Number(row.item_count || 0)}</td>
                <td><a class="btn btn-sm" href="/admin/keyword/${row.id}">Review</a></td>
              </tr>`,
            )
            .join("") || `<tr><td colspan="4">Nothing pending has ten names.</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>

  <div class="stack-sm">
    ${sectionHead({
      eyebrow: `${thin.length} short`,
      title: "Pending, not publishable",
      description: "Fewer than ten named items. Open a row to add names. Approving the whole queue would publish thin pages, so that button is not on this screen.",
    })}
    <div class="table-wrap admin-table">
      <table>
        <thead><tr><th>Query</th><th>Score</th><th>Items</th><th>Window</th><th>First seen</th><th></th></tr></thead>
        <tbody>
          ${thin
            .map(
              (row) => `<tr>
                <td><strong>${escapeHtml(row.display_name || row.term)}</strong><br><span class="tiny muted">${escapeHtml(row.term)}</span></td>
                <td>${scoreMeter(row.trend_score)}</td>
                <td class="num">${Number(row.item_count || 0)}${Number(row.item_count || 0) < 10 ? ` <span class="tiny muted">/ 10</span>` : ""}</td>
                <td class="tiny">${escapeHtml(row.window || "—")}</td>
                <td class="tiny">${escapeHtml(formatDate(row.first_seen_at))}</td>
                <td><a class="btn btn-sm" href="/admin/keyword/${row.id}">Review</a></td>
              </tr>`,
            )
            .join("") || `<tr><td colspan="6">Queue is empty. The collector will add candidates on its next run.</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>

  <div class="stack-sm">
    ${sectionHead({
      eyebrow: `${summary.keywordCounts.approved} live`,
      title: "Newest published pages",
      description: "The twelve most recently approved. Unpublish lives on the edit page, not on this list.",
    })}
    <div class="table-wrap admin-table">
      <table>
        <thead><tr><th>Page</th><th>Category</th><th>Score</th><th>Approved</th><th></th></tr></thead>
        <tbody>
          ${newest
            .map(
              (row) => `<tr>
                <td><a href="/tier-list/${escapeHtml(row.slug)}">${escapeHtml(row.display_name)}</a></td>
                <td class="tiny">${escapeHtml(row.category)}</td>
                <td>${scoreMeter(row.trend_score)}</td>
                <td class="tiny">${escapeHtml(formatDate(row.approved_at || row.reviewed_at))}</td>
                <td><a class="btn btn-sm" href="/admin/keyword/${row.id}">Edit</a></td>
              </tr>`,
            )
            .join("") || `<tr><td colspan="5">No published pages yet.</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>

  <details class="card">
    <summary>Maintenance</summary>
    <div class="row" style="margin-top:12px">
      <button class="btn btn-sm" type="button" data-admin-digest="/api/admin/digest">Send Feishu digest</button>
      <a class="btn btn-sm" href="/api/admin/keywords.csv">Export CSV</a>
      <button class="btn btn-sm" type="button" data-admin-action="/api/admin/seed" data-confirm="Re-seed the curated launch set? Existing rows are updated, not duplicated." data-done="Curated set seeded.">Seed curated</button>
    </div>
  </details>

  <div class="stack-sm">
    ${sectionHead({ eyebrow: "Collector", title: "Recent trend runs", description: "A failed or empty run is recorded as a failure. A stale card in Feishu turns red after 26 hours without a successful run." })}
    <div class="table-wrap admin-table">
      <table>
        <thead><tr><th>Time</th><th>Window</th><th>Source</th><th>Fetched</th><th>Inserted</th><th>Updated</th><th>Status</th></tr></thead>
        <tbody>
          ${summary.runs
            .map(
              (run) => `<tr>
                <td class="tiny">${escapeHtml(formatDate(run.ran_at))}</td>
                <td class="tiny">${escapeHtml(run.window)}</td>
                <td class="tiny">${escapeHtml(run.source)}</td>
                <td class="num">${run.fetched}</td>
                <td class="num">${run.inserted}</td>
                <td class="num">${run.updated}</td>
                <td><span class="status status-${run.status === "ok" ? "ok" : "error"}">${escapeHtml(run.status)}</span>${run.error ? `<br><span class="tiny muted">${escapeHtml(run.error)}</span>` : ""}</td>
              </tr>`,
            )
            .join("") || `<tr><td colspan="7">No runs recorded yet. Install the local collector or call the ingest endpoint.</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>

  <div class="stack-sm">
    ${sectionHead({ eyebrow: "Events", title: "First-party activity" })}
    <p class="tiny muted">Last 24h</p>
    <div class="chips">
      ${summary.events.map((event) => `<span class="chip">${escapeHtml(event.name)} <span class="n">${event.count}</span></span>`).join("") || `<span class="chip">No events yet</span>`}
    </div>
    <p class="tiny muted" style="margin-top:12px">All time</p>
    <div class="chips">
      ${summary.eventsAllTime.map((event) => `<span class="chip">${escapeHtml(event.name)} <span class="n">${event.count}</span></span>`).join("") || `<span class="chip">No events yet</span>`}
    </div>
  </div>

  <div class="stack-sm">
    ${sectionHead({ eyebrow: `${summary.feedbackCount} total`, title: "Feedback from the site" })}
    <div class="table-wrap admin-table">
      <table>
        <thead><tr><th>When</th><th>From</th><th>Page</th><th>Message</th></tr></thead>
        <tbody>
          ${summary.feedback
            .map(
              (row) => `<tr>
                <td class="tiny">${escapeHtml(formatDate(row.created_at))}</td>
                <td class="tiny">${escapeHtml(row.email || "anonymous")}</td>
                <td class="tiny">${escapeHtml(row.page || "—")}</td>
                <td>${escapeHtml(row.message)}</td>
              </tr>`,
            )
            .join("") || `<tr><td colspan="4">No feedback yet.</td></tr>`}
        </tbody>
      </table>
    </div>
  </div>
</div></section>
`;
  return { meta, schema: [], body, includeMaker: false };
}

export function renderAdminKeyword({ site, page, row }) {
  const meta = pageMeta({
    site,
    title: `Admin — ${page.name}`,
    description: "Edit a keyword, its roster and its publication state.",
    path: `/admin/keyword/${row.id}`,
    robots: "noindex,nofollow",
  });
  const itemNames = page.roster
    .map((item) => (item.starter ? `${item.name} | ${item.starter}` : item.name))
    .join("\n");
  const canPublish = page.roster.length >= 10;
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Admin", href: "/admin" },
    { label: page.name, href: `/admin/keyword/${row.id}` },
  ])}
  <p class="eyebrow">Keyword ${row.id}</p>
  <h1>${escapeHtml(page.name)}</h1>
  <div class="row">
    <span class="status status-${page.status}">${escapeHtml(page.status)}</span>
    <span class="badge">${page.roster.length} items</span>
    <span class="badge">${escapeHtml(row.term)}</span>
    ${scoreMeter(page.score)}
  </div>
</div>

<section class="section-tight"><div class="wrap detail-grid">
  <div class="stack">
    <form class="card stack" data-admin-items="/api/admin/keywords/${row.id}/items">
      <div class="field">
        <label for="admin-name">Display name</label>
        <input class="input" id="admin-name" name="displayName" value="${escapeHtml(page.name)}" maxlength="90">
      </div>
      <div class="field">
        <label for="admin-category">Category</label>
        <select class="input" id="admin-category" name="category">
          ${CATEGORIES.map(
            (category) =>
              `<option value="${category.slug}"${category.slug === page.category ? " selected" : ""}>${escapeHtml(category.name)}</option>`,
          ).join("")}
        </select>
      </div>
      <div class="field">
        <label for="admin-items">Items — one per line, optional “| S” (minimum 10 to publish)</label>
        <textarea class="input" id="admin-items" name="items" rows="14" spellcheck="false">${escapeHtml(itemNames)}</textarea>
      </div>
      <div class="field">
        <label for="admin-note">Editorial note (optional)</label>
        <input class="input" id="admin-note" name="note" value="${escapeHtml(row.note || "")}" maxlength="500">
      </div>
      <div class="row">
        <button class="btn btn-primary" type="submit">Save keyword</button>
        <a class="btn" href="/tier-list/${escapeHtml(page.slug)}?preview=1" target="_blank" rel="noopener">Preview page</a>
      </div>
      <p class="form-note">Saving replaces the roster with the names in the box. Approving publishes the page and adds it to the sitemap immediately.</p>
    </form>

    <div class="card">
      <p class="card-kicker">Publication</p>
      <h3>${canPublish ? "Ready to publish" : `Needs ${10 - page.roster.length} more items`}</h3>
      <p class="small muted">The server refuses to approve a page with fewer than ten named items. This is the difference between a board and a thin shell.</p>
      <div class="row">
        <button class="btn btn-primary" type="button" data-admin-action="/api/admin/keywords/${row.id}/approve" data-done="Page approved."${canPublish ? "" : " disabled"}>Approve &amp; publish</button>
        <button class="btn btn-danger" type="button" data-admin-action="/api/admin/keywords/${row.id}/reject" data-confirm="Reject this keyword? It stays out of the queue on future runs." data-done="Keyword rejected.">Reject</button>
        <button class="btn" type="button" data-admin-action="/api/admin/keywords/${row.id}/restore" data-confirm="Return this page to the pending queue?" data-done="Moved to pending.">Move to pending</button>
      </div>
    </div>
  </div>

  <aside class="detail-aside">
    <div class="card">
      <p class="card-kicker">Trend data</p>
      <div class="stack-sm">
        <div class="between"><span class="small muted">Term</span><strong class="tiny">${escapeHtml(row.term)}</strong></div>
        <div class="between"><span class="small muted">Slug</span><strong class="tiny">${escapeHtml(row.slug)}</strong></div>
        <div class="between"><span class="small muted">Score</span><strong>${page.score}</strong></div>
        <div class="between"><span class="small muted">Previous</span><strong>${page.previousScore || 0}</strong></div>
        <div class="between"><span class="small muted">Window</span><strong class="tiny">${escapeHtml(row.window || "—")}</strong></div>
        <div class="between"><span class="small muted">First seen</span><strong class="tiny">${escapeHtml(formatDate(row.first_seen_at))}</strong></div>
        <div class="between"><span class="small muted">Last seen</span><strong class="tiny">${escapeHtml(formatDate(row.last_seen_at))}</strong></div>
      </div>
    </div>
    <div class="card">
      <p class="card-kicker">Rules</p>
      <ul class="prose">
        <li>One page per canonical subject; aliases fold into the same slug.</li>
        <li>“Codes” and release-date queries are rejected before they reach this queue.</li>
        <li>Rejected keywords are not resurrected by later runs.</li>
        <li>Approval is the human quality gate; the collector never publishes by itself.</li>
      </ul>
    </div>
    <a class="btn btn-sm" href="/admin">Back to the queue</a>
  </aside>
</div></section>
`;
  return { meta, schema: [], body, includeMaker: false };
}
