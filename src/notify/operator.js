// A line to the operator's own inbox. Three things use it — a sale, a booked
// work request, and a payment the site had to refuse — because all three are
// read by a human the same way, and none of them may ever fail the request that
// triggered them. Callers `.catch(() => {})`; this module never throws upward by
// design, and adding a channel here must not change that.

import { escapeHtml } from "../ui/escape.js";
import { send } from "./email.js";

export async function notifyOperator(env, site, { subject, lines }) {
  const to = site.adminEmails?.[0];
  if (!to) return null;
  const text = lines.join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#0a0b0f;color:#f2f4f8;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif">
  <div style="max-width:540px;margin:0 auto;padding:32px 24px">
    <p style="margin:0 0 6px;color:#c8f751;font-size:12px;letter-spacing:.12em;text-transform:uppercase">${escapeHtml(site.name)}</p>
    <h1 style="margin:0 0 18px;font-size:22px;line-height:1.25">${escapeHtml(subject)}</h1>
    <pre style="margin:0;padding:16px;border-radius:10px;background:#141821;color:#dfe4ee;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;line-height:1.7;white-space:pre-wrap">${escapeHtml(text)}</pre>
    <p style="margin:20px 0 0;color:#6f7787;font-size:12px">${escapeHtml(site.host)}</p>
  </div></body></html>`;
  return send(env, site, { to, subject: `[${site.host}] ${subject}`, text, html });
}
