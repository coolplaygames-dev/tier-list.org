import { logEvent, logProductEvent } from "../db/events.js";
import { eventContext, eventIdentity, eventPath, eventProperties } from "../analytics/properties.js";
import { hit } from "../db/rate-limits.js";
import { hmacSha256Hex, requireSecret } from "../lib/crypto.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { requireDb, text } from "../lib/validate.js";

const ALLOWED = new Set([
  "view_board", "start_maker", "first_item_ranked", "export_png", "share_board",
  "maker_open",
  "maker_activate",
  "image_upload",
  "help_open",
  "help_answer",
  "pricing_view",
  "png_export",
  "list_share",
  "remix",
  "cta_click",
  "vote",
  "next_step",
  "pro_nudge_shown",
  "pro_nudge_click",
  "agreement_view",
  "hot_take_copy",
  "blind_rank_start",
  "blind_rank_complete",
  "blind_rank_export",
  "blind_rank_copy",
]);

export async function eventHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const ipHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `ip:${clientIp(request)}`);
  const limit = await hit(db, { key: `event:${ipHash}`, limit: 240, windowSeconds: 60 * 60 });
  if (!limit.allowed) return json({ ok: true });
  const body = await readJson(request, { limit: 4 * 1024 });
  const name = text(body.name, { min: 2, max: 40, field: "name" });
  if (!ALLOWED.has(name)) return json({ ok: true });
  const path = eventPath(body.path);
  const props = eventProperties(body.props);
  if (["view_board", "start_maker", "first_item_ranked", "export_png", "share_board"].includes(name)) {
    const id = eventIdentity(body.eventId);
    const context = eventContext(body.context);
    if (!id || !context.sessionId || !path) return json({ error: "invalid event context" }, 400);
    await logProductEvent(db, { name, path, props, eventKey: `${context.sessionId}:${id}`, context, now: new Date().toISOString() });
    return json({ ok: true });
  }
  await logEvent(db, { name, path, props, ipHash, now: new Date().toISOString() });
  return json({ ok: true });
}
