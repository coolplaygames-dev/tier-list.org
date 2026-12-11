import { readSession } from "../auth/session.js";
import { logEvent, logProductEvent } from "../db/events.js";
import { eventContext, eventPath } from "../analytics/properties.js";
import { createList, deleteList, getList, updateList } from "../db/lists.js";
import { hit } from "../db/rate-limits.js";
import { hmacSha256Hex, randomToken, requireSecret, sha256Hex } from "../lib/crypto.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { listTitle, normaliseListData } from "../lib/list-data.js";
import { requireDb } from "../lib/validate.js";

export async function createHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const session = await readSession(request, env);
  const ipHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `ip:${clientIp(request)}`);
  const limit = await hit(db, {
    key: `list:create:${ipHash}`,
    limit: 30,
    windowSeconds: 24 * 60 * 60,
  });
  if (!limit.allowed) return json({ error: "too many saved lists today" }, 429);

  const body = await readJson(request, { limit: 64 * 1024 });
  const title = listTitle(body.title);
  const data = normaliseListData(body.data);
  const editToken = randomToken(24);
  const editHash = await sha256Hex(editToken);
  const now = new Date().toISOString();
  const list = await createList(db, {
    title,
    data,
    slug: typeof body.slug === "string" ? body.slug.slice(0, 80) : null,
    userId: session?.userId || null,
    editHash,
    now,
  });
  // Analytics must not turn a committed save into an apparent failure: a retry
  // would create another board and strand the first board's edit capability.
  await Promise.all([
    logEvent(db, { name: "list_save", path: "/tier-list-maker", props: { id: list.id }, ipHash, now }),
    logProductEvent(db, { name: "save_board", path: eventPath(body.analytics?.path) || "/tier-list-maker", eventKey: `save:${list.id}`, context: eventContext(body.analytics), now }),
  ]).catch(() => console.warn("save_analytics_failed"));
  return json({
    ok: true,
    id: list.id,
    editToken,
    url: `${site.origin}/t/${list.id}`,
    title,
  });
}

export async function getHandler({ env, id }) {
  const db = requireDb(env);
  const row = await getList(db, id);
  if (!row) return json({ error: "not found" }, 404);
  let data = null;
  try {
    data = JSON.parse(row.data);
  } catch {
    data = { rows: [], pool: [] };
  }
  return json({
    ok: true,
    id: row.id,
    title: row.title,
    data,
    created_at: row.created_at,
    updated_at: row.updated_at,
  });
}

export async function updateHandler({ request, env, site, id }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const row = await getList(db, id);
  if (!row) return json({ error: "not found" }, 404);
  const session = await readSession(request, env);
  const token = request.headers.get("x-edit-token") || "";
  const allowed =
    (session && row.user_id && session.userId === row.user_id) ||
    (token && (await sha256Hex(token)) === row.edit_hash);
  if (!allowed) return json({ error: "not allowed to edit this list" }, 403);

  const body = await readJson(request, { limit: 64 * 1024 });
  const title = listTitle(body.title);
  const data = normaliseListData(body.data);
  const now = new Date().toISOString();
  await updateList(db, id, { title, data, now });
  await logEvent(db, {
    name: "list_update",
    path: "/tier-list-maker",
    props: { id },
    now,
  }).catch(() => console.warn("update_analytics_failed"));
  return json({ ok: true, id, url: `${site.origin}/t/${id}`, title });
}

export async function deleteHandler({ request, env, site, id }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const row = await getList(db, id);
  if (!row) return json({ error: "not found" }, 404);
  const session = await readSession(request, env);
  const token = request.headers.get("x-edit-token") || "";
  const allowed =
    (session && row.user_id && session.userId === row.user_id) ||
    (token && (await sha256Hex(token)) === row.edit_hash);
  if (!allowed) return json({ error: "not allowed to delete this list" }, 403);
  await deleteList(db, id);
  return json({ ok: true });
}
