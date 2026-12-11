// The browser-side proof that this device bought the export upgrade.
//
// The cookie is a signed reference to a ledger row, not a copy of its contents:
// a forged cookie cannot name an order that was never paid, because the
// signature is what makes the name mean anything, and a refund is checked
// against the rows rather than trusted from the token.
//
// The signing key is derived from the callback secret with a fixed prefix. That
// keeps the Worker to the two secrets onboarding writes (app key, callback
// secret) — a third secret that only ever signs cookies is one more thing to
// forget on a redeploy — and the prefix means a cookie signature can never be
// mistaken for a callback signature.

import { hmacSha256Hex, timingSafeEqualHex } from "../lib/crypto.js";

export const PRO_COOKIE = "tl_pro";

// Browsers clamp cookie lifetime to 400 days; asking for a year keeps a
// one-time purchase feeling like one.
const MAX_AGE_SECONDS = 365 * 24 * 60 * 60;

const PREFIX = "pro-export-v1";

export async function issueProToken(secret, orderId, now = Date.now()) {
  if (!secret) return null;
  const expires = Math.floor(now / 1000) + MAX_AGE_SECONDS;
  const signature = await hmacSha256Hex(secret, `${PREFIX}:${orderId}:${expires}`);
  return `v1.${orderId}.${expires}.${signature}`;
}

export async function readProToken(secret, value, now = Date.now()) {
  if (!secret || !value) return null;
  const parts = String(value).split(".");
  if (parts.length !== 4 || parts[0] !== "v1") return null;
  const [, orderId, expiresRaw, signature] = parts;
  if (!/^ord_[A-Za-z0-9_-]{8,64}$/.test(orderId)) return null;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires * 1000 < now) return null;
  const expected = await hmacSha256Hex(secret, `${PREFIX}:${orderId}:${expires}`);
  return timingSafeEqualHex(expected, signature) ? { orderId, expires } : null;
}

export function proCookie(token, { secure = true } = {}) {
  const attributes = [
    `${PRO_COOKIE}=${token}`,
    "Path=/",
    `Max-Age=${MAX_AGE_SECONDS}`,
    "HttpOnly",
    "SameSite=Lax",
  ];
  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}

export function clearedProCookie({ secure = true } = {}) {
  const attributes = [`${PRO_COOKIE}=`, "Path=/", "Max-Age=0", "HttpOnly", "SameSite=Lax"];
  if (secure) attributes.push("Secure");
  return attributes.join("; ");
}
