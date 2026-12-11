import { insertFeedback, markFeedbackEmailed } from "../db/feedback.js";
import { hit } from "../db/rate-limits.js";
import { hmacSha256Hex, requireSecret } from "../lib/crypto.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { email as validateEmail, requireDb, text } from "../lib/validate.js";
import { send } from "../notify/email.js";

export async function feedbackHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);
  const body = await readJson(request, { limit: 12 * 1024 });
  if (body.website) return json({ ok: true, emailed: true });
  const db = requireDb(env);
  const ipHash = await hmacSha256Hex(requireSecret(env, "SESSION_SECRET"), `ip:${clientIp(request)}`);
  const limit = await hit(db, { key: `feedback:${ipHash}`, limit: 5, windowSeconds: 24 * 60 * 60 });
  if (!limit.allowed) return json({ error: "too many feedback messages today" }, 429);

  const message = text(body.message, { min: 10, max: 2000, field: "message" });
  const fromEmail = body.email ? validateEmail(body.email) : "";
  const page = typeof body.page === "string" ? body.page.slice(0, 200) : null;
  const now = new Date().toISOString();
  const id = await insertFeedback(db, { email: fromEmail || null, message, page, ipHash, now });

  const to = env.FEEDBACK_EMAIL || site.adminEmails[0] || site.supportEmail;
  try {
    await send(env, site, {
      to,
      subject: `[Tier List feedback] ${page || site.host}`,
      text: [
        `Page: ${page || "(unknown)"}`,
        `From: ${fromEmail || "(no email)"}`,
        `Time: ${now}`,
        "",
        message,
      ].join("\n"),
      html: `<p><strong>Page:</strong> ${escapeHtml(page || "(unknown)")}</p>
        <p><strong>From:</strong> ${escapeHtml(fromEmail || "(no email)")}</p>
        <p><strong>Time:</strong> ${escapeHtml(now)}</p>
        <hr><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
    });
    await markFeedbackEmailed(db, id, now);
    return json({ ok: true, emailed: true });
  } catch (error) {
    console.error(`feedback_email_failed: ${error?.message || error}`);
    return json({ ok: true, emailed: false });
  }
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
