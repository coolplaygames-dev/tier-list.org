import { deleteSession, findSessionWithUser, insertSession } from "../db/sessions.js";
import {
  hmacSha256Hex,
  randomToken,
  requireSecret,
  sha256Hex,
  timingSafeEqualHex,
} from "../lib/crypto.js";
import { readCookie } from "../lib/http.js";
import { requireDb } from "../lib/validate.js";

export const SESSION_COOKIE = "tl_session";
const SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

export function sessionCookieHeader(signedToken) {
  return [
    `${SESSION_COOKIE}=${signedToken}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${SESSION_TTL_SECONDS}`,
    "Secure",
  ].join("; ");
}

export function expiredSessionCookieHeader() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Secure`;
}

export function sessionExpiry(now = new Date()) {
  return new Date(now.getTime() + SESSION_TTL_SECONDS * 1000).toISOString();
}

export async function startSession(env, { userId, now = new Date() }) {
  const token = randomToken();
  const tokenHash = await sha256Hex(token);
  const expiresAt = sessionExpiry(now);
  await insertSession(requireDb(env), { tokenHash, userId, expiresAt, now: now.toISOString() });
  return { token, signedToken: await signToken(env, token) };
}

export async function readSession(request, env) {
  const raw = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  if (!raw) return null;
  const separator = raw.lastIndexOf(".");
  if (separator <= 0) return null;
  const token = raw.slice(0, separator);
  const signature = raw.slice(separator + 1);
  const expected = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), token);
  if (!timingSafeEqualHex(expected, signature)) return null;
  const tokenHash = await sha256Hex(token);
  const row = await findSessionWithUser(requireDb(env), {
    tokenHash,
    now: new Date().toISOString(),
  });
  if (!row) return null;
  return {
    tokenHash,
    userId: row.user_id,
    email: row.email,
    expiresAt: row.expires_at,
  };
}

export async function endSession(request, env) {
  const raw = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  if (!raw) return;
  const separator = raw.lastIndexOf(".");
  if (separator <= 0) return;
  const tokenHash = await sha256Hex(raw.slice(0, separator));
  await deleteSession(requireDb(env), tokenHash);
}

async function signToken(env, token) {
  return `${token}.${await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), token)}`;
}
