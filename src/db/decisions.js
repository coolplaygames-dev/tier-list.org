import { randomToken, sha256Hex } from "../lib/crypto.js";

const TTL_HOURS = 24 * 7;

export async function issueDecisionToken(db, { action, keywordId = null, now = new Date() }) {
  const token = randomToken(24);
  const tokenHash = await sha256Hex(token);
  const expiresAt = new Date(now.getTime() + TTL_HOURS * 60 * 60 * 1000).toISOString();
  await db
    .prepare(
      "INSERT INTO decision_tokens (token_hash, action, keyword_id, expires_at, created_at) VALUES (?, ?, ?, ?, ?)",
    )
    .bind(tokenHash, action, keywordId, expiresAt, now.toISOString())
    .run();
  return { token, expiresAt };
}

export async function consumeDecisionToken(db, { token, now = new Date() }) {
  const tokenHash = await sha256Hex(token);
  const iso = now.toISOString();
  const row = await db
    .prepare(
      "SELECT token_hash, action, keyword_id, expires_at FROM decision_tokens WHERE token_hash = ? AND used_at IS NULL AND expires_at > ?",
    )
    .bind(tokenHash, iso)
    .first();
  if (!row) return null;
  // The conditional update is the single-use guard: two clicks race, one wins.
  const result = await db
    .prepare("UPDATE decision_tokens SET used_at = ? WHERE token_hash = ? AND used_at IS NULL")
    .bind(iso, tokenHash)
    .run();
  if (!Number(result.meta?.changes || 0)) return null;
  return row;
}

export async function digestDecisionLinks(db, origin, pending = []) {
  const base = String(origin || "").replace(/\/+$/, "");
  if (!base || !pending.length) return null;
  const all = await issueDecisionToken(db, { action: "approve_all" });
  const items = [];
  for (const row of pending.slice(0, 3)) {
    if (!row?.id) continue;
    const { token } = await issueDecisionToken(db, {
      action: "approve",
      keywordId: Number(row.id),
    });
    items.push({
      id: Number(row.id),
      name: row.display_name || row.slug || "keyword",
      url: `${base}/d/${token}`,
    });
  }
  return { approveAll: `${base}/d/${all.token}`, items };
}

export async function approveAllPending(db, now = new Date()) {
  const iso = now.toISOString();
  // Count before the update: D1's meta.changes has been observed to undercount
  // a bulk UPDATE, and the receipt must state the number actually moved.
  const before = await db
    .prepare("SELECT COUNT(*) AS n FROM keywords WHERE status = 'pending'")
    .first();
  const count = Number(before?.n || 0);
  if (!count) return 0;
  await db
    .prepare(
      "UPDATE keywords SET status = 'approved', approved_at = COALESCE(approved_at, ?), reviewed_at = ? WHERE status = 'pending'",
    )
    .bind(iso, iso)
    .run();
  return count;
}
