import { verifyCode } from "../auth/otp.js";
import {
  endSession,
  expiredSessionCookieHeader,
  readSession,
  sessionCookieHeader,
} from "../auth/session.js";
import { logEvent } from "../db/events.js";
import { deleteUser } from "../db/users.js";
import { hmacSha256Hex, requireSecret } from "../lib/crypto.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { email as validateEmail, requireDb, text } from "../lib/validate.js";
import { sendOtpEmail } from "../notify/email.js";
import { requestCode } from "../auth/otp.js";

export async function requestCodeHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const body = await readJson(request, { limit: 8 * 1024 });
  if (body.website) return json({ ok: true, expiresIn: 300 });
  const address = validateEmail(body.email);
  const ipHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `ip:${clientIp(request)}`);
  const { code, expiresAt } = await requestCode(env, { email: address, ipHash });
  if (String(env.OTP_DEBUG_LOG || "") === "true") {
    const host = new URL(request.url).hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      console.log(`otp_debug_code ${address} ${code}`);
    }
  }
  try {
    const result = await sendOtpEmail(env, site, {
      to: address,
      code,
      expiresMinutes: 5,
    });
    await logEvent(requireDb(env), {
      name: "otp_requested",
      path: "/login",
      props: { provider: result.provider },
      ipHash,
      now: new Date().toISOString(),
    });
    return json({ ok: true, expiresIn: 300, expiresAt });
  } catch (error) {
    console.error(`otp_email_failed: ${error?.message || error}`);
    return json(
      {
        error: "the email channel is not configured; try again later",
        code: "email_unavailable",
      },
      503,
    );
  }
}

export async function verifyHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const body = await readJson(request, { limit: 8 * 1024 });
  const address = validateEmail(body.email);
  const code = text(body.code, { min: 6, max: 6, field: "code" });
  const { user, session, isNewUser } = await verifyCode(env, { email: address, code });
  const ipHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `ip:${clientIp(request)}`);
  await logEvent(requireDb(env), {
    name: isNewUser ? "signup" : "login",
    path: "/login",
    props: { returning: !isNewUser },
    ipHash,
    now: new Date().toISOString(),
  });
  return json(
    { ok: true, email: user.email, isNewUser },
    200,
    { "set-cookie": sessionCookieHeader(session.signedToken) },
  );
}

export async function logoutHandler({ request, env }) {
  await endSession(request, env);
  return json({ ok: true }, 200, { "set-cookie": expiredSessionCookieHeader() });
}

export async function deleteAccountHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const session = await readSession(request, env);
  if (!session) return json({ error: "sign in first" }, 401);
  const body = await readJson(request, { limit: 4 * 1024 });
  if (String(body.confirm || "") !== "DELETE") {
    return json({ error: 'type DELETE to confirm' }, 400);
  }
  await deleteUser(requireDb(env), session.userId);
  return json({ ok: true }, 200, { "set-cookie": expiredSessionCookieHeader() });
}

export async function meHandler({ request, env }) {
  const session = await readSession(request, env);
  if (!session) return json({ authenticated: false }, 200);
  return json({ authenticated: true, email: session.email });
}
