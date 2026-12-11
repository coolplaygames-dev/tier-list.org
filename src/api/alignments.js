import { logEvent } from "../db/events.js";
import { createAlignment } from "../db/alignments.js";
import { hit } from "../db/rate-limits.js";
import { hmacSha256Hex, requireSecret } from "../lib/crypto.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { normaliseAlignment } from "../lib/alignment.js";
import { requireDb } from "../lib/validate.js";

export async function createAlignmentHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const ipHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `ip:${clientIp(request)}`);
  const limit = await hit(db, {
    key: `alignment:create:${ipHash}`,
    limit: 20,
    windowSeconds: 24 * 60 * 60,
  });
  if (!limit.allowed) return json({ error: "too many saved charts today" }, 429);

  const body = await readJson(request, { limit: 16 * 1024 });
  const chart = normaliseAlignment(body);
  const now = new Date().toISOString();
  const id = await createAlignment(db, { ...chart, now });
  await logEvent(db, {
    name: "alignment_save",
    path: "/alignment-chart-maker",
    props: { id },
    ipHash,
    now,
  });
  return json({ ok: true, id, url: `${site.origin}/a/${id}` });
}
