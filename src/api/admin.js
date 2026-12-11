import { readSession } from "../auth/session.js";
import { digestPayload, dailyReportPayload } from "../db/admin.js";
import { canPublish, MIN_ITEMS, pageById } from "../content/pages.js";
import {
  approve,
  ingestObservation,
  listByStatus,
  reject,
  restore,
  seedCurated,
  updateReview,
} from "../db/keywords.js";
import { hit } from "../db/rate-limits.js";
import { recordRun } from "../db/trend-runs.js";
import { approveAllPending, digestDecisionLinks } from "../db/decisions.js";
import { WINDOWS } from "../trends/google-trends.js";
import { isAdmin } from "../config/site.js";
import { timingSafeEqualHex } from "../lib/crypto.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { requireDb, int, text } from "../lib/validate.js";
import { sendDigest } from "../notify/feishu.js";
import { sendDailyReport } from "../notify/daily-report.js";
import { send as sendEmail } from "../notify/email.js";

const VALID_WINDOWS = new Set(WINDOWS);

export async function ingestHandler({ request, env, site }) {
  const expected = env.INGEST_TOKEN;
  if (!expected) return json({ error: "ingest is not configured" }, 503);
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token || !timingSafeEqualHex(token, expected)) {
    return json({ error: "unauthorized" }, 401);
  }
  const db = requireDb(env);
  const limit = await hit(db, {
    key: `ingest:${clientIp(request)}`,
    limit: 20,
    windowSeconds: 60 * 60,
  });
  if (!limit.allowed) return json({ error: "too many ingest calls" }, 429);

  const body = await readJson(request, { limit: 256 * 1024 });
  const window = text(body.window, { min: 3, max: 20, field: "window" });
  if (!VALID_WINDOWS.has(window)) return json({ error: "unknown trends window" }, 400);
  const source = text(body.source || "local-collector", { min: 2, max: 40, field: "source" });
  const observedAt = normaliseTimestamp(body.observedAt);
  if (body.status === "error") {
    const error = String(body.error || "collector failed").slice(0, 300);
    await recordRun(db, { ranAt: observedAt, window, source, status: "error", error });
    return json({ ok: false, error }, 200);
  }
  const items = Array.isArray(body.items) ? body.items.slice(0, 300) : [];
  if (!items.length) {
    await recordRun(db, {
      ranAt: observedAt,
      window,
      source,
      fetched: 0,
      status: "empty",
    });
    return json({ ok: true, inserted: 0, updated: 0, skipped: 0, fetched: 0 });
  }

  let inserted = 0;
  let updated = 0;
  let skipped = 0;
  for (const item of items) {
    const term = String(item?.term || "").trim();
    if (!term) {
      skipped += 1;
      continue;
    }
    const result = await ingestObservation(db, {
      term,
      score: int(item?.score, { min: 0, max: 100, fallback: 0 }),
      window,
      source,
      observedAt,
      autoPublish: site.autoPublish,
    });
    if (result.action === "inserted") inserted += 1;
    else if (result.action === "updated") updated += 1;
    else if (result.action === "approved") inserted += 1;
    else skipped += 1;
  }
  await recordRun(db, {
    ranAt: observedAt,
    window,
    source,
    fetched: items.length,
    inserted,
    updated,
    skipped,
    status: "ok",
  });
  return json({ ok: true, fetched: items.length, inserted, updated, skipped });
}

export async function approveHandler({ request, env, site, id }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const page = await pageById(env, Number(id));
  if (!page) return json({ error: "keyword not found" }, 404);
  if (!canPublish(page)) {
    return json(
      {
        error: `add at least ${MIN_ITEMS} named items before publishing (currently ${page.roster.length})`,
        itemCount: page.roster.length,
      },
      409,
    );
  }
  await approve(requireDb(env), Number(id));
  return json({ ok: true, itemCount: page.roster.length });
}

export async function rejectHandler({ request, env, site, id }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const body = await readJson(request, { limit: 8 * 1024 }).catch(() => ({}));
  const note = String(body.note || "rejected in admin").slice(0, 300);
  await reject(requireDb(env), Number(id), note);
  return json({ ok: true });
}

export async function restoreHandler({ request, env, site, id }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  await restore(requireDb(env), Number(id));
  return json({ ok: true });
}

export async function itemsHandler({ request, env, site, id }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const body = await readJson(request, { limit: 64 * 1024 });
  const displayName = body.displayName ? String(body.displayName).slice(0, 90) : null;
  const category = body.category ? String(body.category).slice(0, 40) : null;
  const note = body.note ? String(body.note).slice(0, 500) : null;
  await updateReview(requireDb(env), Number(id), {
    displayName,
    category,
    items: body.items || [],
    note,
  });
  return json({ ok: true });
}

export async function digestHandler({ request, env, site }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const payload = await digestPayload(db);
  let decisions = null;
  if (payload.pendingCount) {
    try {
      decisions = await digestDecisionLinks(db, site.origin, payload.topPending);
    } catch (error) {
      console.error(`admin_decision_links_failed: ${error?.message || error}`);
    }
  }
  const result = await sendDigest(env, site, payload, decisions);
  return json({ ok: result.ok, result, payload: { ...payload, topPending: payload.topPending.length } });
}

// Manual trigger for the daily email report. The cron sends the same message;
// this endpoint exists so an operator can prove delivery without waiting a day.
export async function dailyReportHandler({ request, env, site }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const payload = await dailyReportPayload(db);
  const result = await sendDailyReport(env, site, payload, sendEmail);
  return json({
    ok: result.status === "sent",
    result,
    payload: {
      newKeywordsTotal: payload.newKeywordsTotal,
      newPagesTotal: payload.newPagesTotal,
      indexablePages: payload.indexablePages,
      stale: payload.stale,
    },
  });
}

export async function approveAllHandler({ request, env, site }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const count = await approveAllPending(requireDb(env));
  return json({ ok: true, count });
}

export async function seedHandler({ request, env, site }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const changed = await seedCurated(requireDb(env));
  return json({ ok: true, changed });
}

export async function keywordsCsvHandler({ request, env, site }) {
  const session = await requireAdmin(request, env, site);
  if (!session) return json({ error: "not found" }, 404);
  const db = requireDb(env);
  const rows = [
    ...(await listByStatus(db, "pending", { limit: 1000 })),
    ...(await listByStatus(db, "approved", { limit: 1000 })),
    ...(await listByStatus(db, "rejected", { limit: 1000 })),
  ];
  const header = "slug,term,display_name,category,status,trend_score,window,first_seen,last_seen,approved";
  const body = rows
    .map((row) =>
      [
        row.slug,
        row.term,
        row.display_name,
        row.category,
        row.status,
        row.trend_score,
        row.window || "",
        row.first_seen_at || "",
        row.last_seen_at || "",
        row.approved_at || "",
      ]
        .map(csvCell)
        .join(","),
    )
    .join("\n");
  return new Response(`${header}\n${body}\n`, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="tier-list-keywords.csv"`,
      "cache-control": "no-store",
    },
  });
}

async function requireAdmin(request, env, site) {
  const session = await readSession(request, env);
  if (!session || !isAdmin(site, session.email)) return null;
  return session;
}

function normaliseTimestamp(value) {
  if (!value) return new Date().toISOString();
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return new Date().toISOString();
  return parsed.toISOString();
}

function csvCell(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
