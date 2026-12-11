import { codeExpiry, createCode, hashCode } from "./codes.js";

export { CODE_TTL_SECONDS, createCode, codeExpiry, hashCode } from "./codes.js";

import {
  consumeCodes,
  incrementAttempts,
  insertCode,
  latestCode,
  pruneCodes,
} from "../db/email-codes.js";
import { hit } from "../db/rate-limits.js";
import { createUser, touchLogin } from "../db/users.js";
import { requireDb } from "../lib/validate.js";
import { startSession } from "./session.js";

const MAX_ATTEMPTS = 5;

export async function requestCode(env, { email, ipHash, now = new Date() }) {
  const db = requireDb(env);
  const iso = now.toISOString();
  const emailLimit = await hit(db, {
    key: `otp:email:${email}`,
    limit: 3,
    windowSeconds: 10 * 60,
    now: now.getTime(),
  });
  if (!emailLimit.allowed) {
    const error = new Error("too many codes for this address; try again later");
    error.status = 429;
    error.retryAfter = emailLimit.retryAfter;
    throw error;
  }
  const ipLimit = await hit(db, {
    key: `otp:ip:${ipHash}`,
    limit: 12,
    windowSeconds: 60 * 60,
    now: now.getTime(),
  });
  if (!ipLimit.allowed) {
    const error = new Error("too many requests from this network; try again later");
    error.status = 429;
    error.retryAfter = ipLimit.retryAfter;
    throw error;
  }

  const code = createCode();
  await insertCode(db, {
    email,
    codeHash: await hashCode(env, { email, code }),
    expiresAt: codeExpiry(now),
    now: iso,
  });
  await pruneCodes(db, iso);
  return { code, expiresAt: codeExpiry(now) };
}

export async function verifyCode(env, { email, code, now = new Date() }) {
  const db = requireDb(env);
  const row = await latestCode(db, email);
  if (!row) {
    const error = new Error("request a new code first");
    error.status = 400;
    throw error;
  }
  if (new Date(row.expires_at).getTime() <= now.getTime()) {
    const error = new Error("that code has expired; request a new one");
    error.status = 400;
    throw error;
  }
  if (Number(row.attempts) >= MAX_ATTEMPTS) {
    const error = new Error("too many attempts; request a new code");
    error.status = 429;
    throw error;
  }
  const { codeMatches } = await import("./codes.js");
  const matches = await codeMatches(env, { email, code, row });
  if (!matches) {
    await incrementAttempts(db, row.id);
    const error = new Error("that code is not correct");
    error.status = 400;
    throw error;
  }

  const { user, created: isNewUser } = await createUser(db, email, now.toISOString());
  await touchLogin(db, user.id, now.toISOString());
  await consumeCodes(db, email);
  const session = await startSession(env, { userId: user.id, now });
  return { user, session, isNewUser };
}
