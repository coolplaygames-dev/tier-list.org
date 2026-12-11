import { logEvent } from "../db/events.js";
import { findBySlug } from "../db/keywords.js";
import { hit } from "../db/rate-limits.js";
import { aggregates, itemKey, upsertVote } from "../db/votes.js";
import { pageForSlug } from "../content/pages.js";
import { hmacSha256Hex, requireSecret } from "../lib/crypto.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { requireDb, tier as validateTier, text } from "../lib/validate.js";

export async function voteHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const db = requireDb(env);
  const body = await readJson(request, { limit: 8 * 1024 });
  const slug = text(body.slug, { min: 1, max: 80, field: "slug" });
  const item = text(body.item, { min: 1, max: 80, field: "item" });
  const tier = validateTier(body.tier);
  const ipHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `ip:${clientIp(request)}`);
  const limit = await hit(db, {
    key: `vote:${ipHash}`,
    limit: 120,
    windowSeconds: 60 * 60,
  });
  if (!limit.allowed) return json({ error: "too many votes; try again later" }, 429);

  const row = await findBySlug(db, slug);
  if (!row || row.status !== "approved") return json({ error: "tier list not found" }, 404);
  const page = await pageForSlug(env, slug);
  if (!page) return json({ error: "tier list not found" }, 404);
  const key = itemKey(item);
  if (!page.roster.some((entry) => itemKey(entry.name) === key)) {
    return json({ error: "item is not part of this roster" }, 400);
  }

  const now = new Date().toISOString();
  const voterHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `vote:${ipHash}`);
  await upsertVote(db, { keywordId: row.id, itemKey: key, tier, voterHash, now });
  await logEvent(db, { name: "vote", path: page.path, props: { tier }, ipHash, now });
  const counts = await aggregates(db, row.id);
  const entry = counts.get(key) || { total: 0, tiers: {}, communityTier: null, average: null };
  return json({
    ok: true,
    item: key,
    tier,
    total: entry.total,
    communityTier: entry.communityTier,
    average: entry.average == null ? null : Math.round(entry.average * 100) / 100,
  });
}

export async function voteSummaryHandler({ env, url }) {
  const slug = url.searchParams.get("slug") || "";
  const db = requireDb(env);
  const row = await findBySlug(db, slug);
  if (!row) return json({ error: "not found" }, 404);
  const counts = await aggregates(db, row.id);
  return json({
    ok: true,
    slug,
    counts: Object.fromEntries(
      [...counts.entries()].map(([key, value]) => [
        key,
        { total: value.total, tiers: value.tiers, communityTier: value.communityTier },
      ]),
    ),
  });
}
