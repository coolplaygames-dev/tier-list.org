// Decision bot only. Order / signup / credits / error channels are deliberately
// not wired here: mixing them is how a payment alert ends up buried in a
// digest, and the fleet has already paid for that mistake once.

import { hmacSha256Base64 } from "../lib/crypto.js";

export async function sendDigest(env, site, payload, decisions = null) {
  return sendCard(env, buildDigestCard(site, payload, decisions));
}

export async function sendReceipt(env, site, { action, count, keyword, detail }) {
  const adminUrl = `${site.origin}/admin`;
  const title = action === "approve_all" ? "✅ Approved all pending" : "✅ Keyword approved";
  const lines = [
    `**Action:** ${action === "approve_all" ? "Approve all pending" : "Approve one keyword"}`,
    `**Count:** ${count ?? 1}`,
  ];
  if (keyword) lines.push(`**Page:** [${escapeMd(keyword)}](${site.origin}/tier-list/${keyword})`);
  if (detail) lines.push(`**Note:** ${escapeMd(detail)}`);
  lines.push(`**Time:** ${formatShanghai(new Date().toISOString())} (Asia/Shanghai)`);
  return sendCard(env, {
    config: { wide_screen_mode: true },
    header: {
      template: "green",
      title: { tag: "plain_text", content: title },
    },
    elements: [
      { tag: "div", text: { tag: "lark_md", content: lines.join("\n") } },
      { tag: "hr" },
      {
        tag: "action",
        actions: [
          {
            tag: "button",
            text: { tag: "plain_text", content: "Open admin" },
            type: "default",
            url: adminUrl,
          },
        ],
      },
      {
        tag: "note",
        elements: [
          {
            tag: "plain_text",
            content: "This receipt was sent after the one-click decision. No login was used.",
          },
        ],
      },
    ],
  });
}

export function buildDigestCard(site, payload, decisions = null) {
  const {
    newPages = [],
    totalPages = 0,
    pendingCount = 0,
    topPending = [],
    lastRun = null,
    latestRun = null,
    stale = false,
    ingestPaused = false,
    ageHours = null,
  } = payload;
  const lines = [
    `**New pages:** ${newPages.length}`,
    `**Indexable pages:** ${totalPages}`,
  ];
  if (pendingCount) lines.push(`**Pending approval:** ${pendingCount}`);
  if (lastRun?.ran_at) {
    lines.push(
      `**Last ingest:** ${formatShanghai(lastRun.ran_at)} (${lastRun.source || "trends"})` +
        (ageHours == null ? "" : ` · ${ageHours}h ago`) +
        (ingestPaused ? " · auto-ingest paused" : ""),
    );
  } else {
    lines.push(ingestPaused ? "**Last ingest:** auto-ingest paused" : "**Last ingest:** no successful run yet");
  }
  if (stale && !ingestPaused) {
    const detail = latestRun?.status === "error"
      ? `latest run failed: ${latestRun.error || "unknown error"}`
      : "no successful run in the last 26 hours";
    lines.push(`⚠️ **INGEST STALE** — ${detail}. New pages may be missing because the collector stopped.`);
  }

  const elements = [{ tag: "div", text: { tag: "lark_md", content: lines.join("\n") } }];
  elements.push({ tag: "hr" });

  if (newPages.length) {
    elements.push({
      tag: "div",
      text: {
        tag: "lark_md",
        content: newPages
          .map((row, index) => {
            const url = `${site.origin}/tier-list/${row.slug}`;
            return `${index + 1}. **${escapeMd(row.display_name || row.slug)}** — [${url}](${url})\n   How: ${pageHow(row)}`;
          })
          .join("\n"),
      },
    });
  } else {
    elements.push({
      tag: "div",
      text: { tag: "lark_md", content: "No new pages in the last 24 hours." },
    });
  }

  if (pendingCount && topPending.length) {
    elements.push({
      tag: "div",
      text: {
        tag: "lark_md",
        content: "**Waiting for review**\n" + topPending
          .slice(0, 5)
          .map((row) => `- ${escapeMd(row.display_name || row.slug || row.term || "keyword")}`)
          .join("\n"),
      },
    });
  }

  elements.push({ tag: "hr" });
  const buttons = [
    { tag: "button", text: { tag: "plain_text", content: "Open site" }, type: "primary", url: site.origin },
    { tag: "button", text: { tag: "plain_text", content: "All tier lists" }, type: "default", url: `${site.origin}/tier-lists` },
  ];
  if (decisions?.approveAll) {
    buttons.push({
      tag: "button",
      text: { tag: "plain_text", content: "Approve all pending" },
      type: "primary",
      url: decisions.approveAll,
    });
  }
  for (const item of decisions?.items || []) {
    buttons.push({
      tag: "button",
      text: { tag: "plain_text", content: `Approve ${String(item.name).slice(0, 28)}` },
      type: "default",
      url: item.url,
    });
  }
  if (!decisions?.approveAll && pendingCount) {
    buttons.push({
      tag: "button",
      text: { tag: "plain_text", content: "Open admin queue" },
      type: "default",
      url: `${site.origin}/admin`,
    });
  }
  elements.push({ tag: "action", actions: buttons });
  elements.push({
    tag: "note",
    elements: [{
      tag: "plain_text",
      content: decisions?.approveAll
        ? "One click approves. No login is used; pages with fewer than 10 named items stay out of search."
        : pendingCount
          ? "Open the admin queue to review; new terms never auto-publish."
          : "No new pages require review. Pages with fewer than 10 named items stay out of search.",
    }],
  });

  return {
    config: { wide_screen_mode: true },
    header: {
      template: stale ? "red" : newPages.length ? "turquoise" : "grey",
      title: {
        tag: "plain_text",
        content: stale
          ? "Tier List — ingest is stale"
          : newPages.length
            ? `Tier List — ${newPages.length} new pages`
            : pendingCount
              ? `Tier List — ${pendingCount} waiting`
              : "Tier List — no new pages",
      },
    },
    elements,
  };
}

function pageHow(row) {
  const items = Number(row.item_count || 0);
  const score = Number(row.trend_score || 0);
  const window = row.window ? ` · ${row.window}` : "";
  if (row.source === "editorial") return `curated editorial roster · score ${score}`;
  if (row.source === "trends-seed") return `Trends seed${window} · ${items} items · score ${score}`;
  return `auto-published from Trends${window} · ${items} items · score ${score}`;
}

async function sendCard(env, card) {
  const webhook = env.DECISION_FEISHU_WEBHOOK_URL;
  const secret = env.DECISION_FEISHU_SECRET;
  if (!webhook) return { ok: false, skipped: "missing_webhook" };
  const body = { msg_type: "interactive", card };
  if (secret) {
    const timestamp = String(Math.floor(Date.now() / 1000));
    body.timestamp = timestamp;
    body.sign = await hmacSha256Base64(`${timestamp}\n${secret}`, "");
  }
  try {
    const response = await fetch(webhook, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await response.json().catch(() => ({}));
    const ok = response.ok && (result.code === 0 || result.StatusCode === 0);
    if (!ok) {
      console.error(`feishu_card_failed: ${response.status} ${JSON.stringify(result).slice(0, 300)}`);
    }
    return { ok, status: response.status, code: result.code ?? null, message: result.msg || null };
  } catch (error) {
    console.error(`feishu_card_error: ${error?.message || error}`);
    return { ok: false, error: String(error?.message || error) };
  }
}

function formatShanghai(iso) {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Shanghai",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function escapeMd(value) {
  return String(value).replace(/[*_`~]/g, "");
}
