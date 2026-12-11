// Sign-in codes: how one is made, how long it lives, and how it is compared.
// The digest mixes in SESSION_SECRET so a stolen database cannot be reversed
// into the six digits that open an inbox.

import {
  hmacSha256Hex,
  randomSixDigitCode,
  requireSecret,
  timingSafeEqualHex,
} from "../lib/crypto.js";

export const CODE_TTL_SECONDS = 5 * 60;
const MAX_CODE_ATTEMPTS = 5;

export function createCode() {
  return randomSixDigitCode();
}

export function codeExpiry(now = new Date()) {
  return new Date(now.getTime() + CODE_TTL_SECONDS * 1000).toISOString();
}

export async function hashCode(env, { email, code }) {
  return hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `${email}:${code}`);
}

export async function codeMatches(env, { email, code, row }) {
  const expected = await hashCode(env, { email, code });
  return timingSafeEqualHex(expected, String(row?.code_hash ?? ""));
}

export function codeLocked(row) {
  return Number(row?.attempts ?? 0) >= MAX_CODE_ATTEMPTS;
}
