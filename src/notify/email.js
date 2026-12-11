// Cloudflare Email Sending first, Resend only as a fallback. The sender is
// always this project's own address: a customer should never receive a login
// code from an unrelated domain.

const SUBJECTS = {
  otp: "Your Tier List sign-in code",
  welcome: "Welcome to Tier List",
};

export async function sendOtpEmail(env, site, { to, code, expiresMinutes }) {
  const text = [
    `Your sign-in code is ${code}.`,
    "",
    `It expires in ${expiresMinutes} minutes. If you did not ask for it, ignore this email.`,
    "",
    `${site.name} · ${site.origin}`,
  ].join("\n");
  const html = `<!doctype html><html><body style="margin:0;background:#0a0b0f;color:#f2f4f8;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif">
  <div style="max-width:520px;margin:0 auto;padding:40px 24px">
    <p style="margin:0 0 8px;color:#c8f751;font-size:13px;letter-spacing:.12em;text-transform:uppercase">${escape(site.name)}</p>
    <h1 style="margin:0 0 16px;font-size:26px;line-height:1.2">Your sign-in code</h1>
    <p style="margin:0 0 24px;color:#9aa3b2;line-height:1.6">Enter this code to finish signing in. It expires in ${expiresMinutes} minutes.</p>
    <p style="margin:0 0 24px;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:34px;letter-spacing:.28em;color:#ffffff">${escape(code)}</p>
    <p style="margin:0;color:#9aa3b2;font-size:13px;line-height:1.6">If you did not ask for this code, you can ignore the email.</p>
    <p style="margin:24px 0 0;color:#6f7787;font-size:12px">${escape(site.name)} · <a href="${escape(site.origin)}" style="color:#9aa3b2">${escape(site.host)}</a></p>
  </div></body></html>`;
  return send(env, site, { to, subject: SUBJECTS.otp, text, html });
}

export async function send(env, site, { to, subject, text: plain, html: rich }) {
  const from = site.mailFrom;
  let cloudflareError = null;

  if (env.EMAIL && site.emailProvider !== "resend") {
    try {
      const result = await env.EMAIL.send({
        to,
        from,
        subject,
        text: plain,
        html: rich,
      });
      return { provider: "cloudflare", id: result?.messageId || null };
    } catch (error) {
      cloudflareError = error;
      console.error(`email_cloudflare_failed: ${error?.message || error}`);
    }
  }

  if (env.RESEND_API_KEY) {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ from, to: [to], subject, text: plain, html: rich }),
    });
    const body = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(
        `resend_failed: ${response.status} ${body?.message || ""}`.trim(),
      );
    }
    return { provider: "resend", id: body?.id || null };
  }

  if (cloudflareError) throw cloudflareError;
  throw new Error("no email provider is configured");
}

function escape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
