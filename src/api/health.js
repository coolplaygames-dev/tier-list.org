import { readPaymentConfig } from "../config/payments.js";
import { json } from "../lib/http.js";

export async function healthHandler({ env, site }) {
  let db = false;
  let dbError = null;
  if (env.DB) {
    try {
      await env.DB.prepare("SELECT 1 AS ok").first();
      db = true;
    } catch (error) {
      dbError = String(error?.message || error).slice(0, 120);
    }
  }
  const meta = env.CF_VERSION_METADATA || {};
  const payments = readPaymentConfig(env);
  return json({
    status: db ? "ready" : "degraded",
    site: site.host,
    commit: meta.tag || meta.id || null,
    version: meta.id || null,
    deployed_at: meta.timestamp || null,
    db,
    db_error: dbError,
    email: Boolean(env.EMAIL || env.RESEND_API_KEY),
    email_provider: env.EMAIL ? "cloudflare" : env.RESEND_API_KEY ? "resend" : null,
    ingest: Boolean(env.INGEST_TOKEN),
    images: Boolean(env.IMAGES),
    auto_approve: site.autoPublish,
    digest: Boolean(env.DECISION_FEISHU_WEBHOOK_URL),
    admin: site.adminEmails.length > 0,
    checkout: payments.enabled,
    checkout_callback: Boolean(payments.callbackSecret),
    time: new Date().toISOString(),
  });
}
