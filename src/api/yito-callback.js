import { readPaymentConfig } from "../config/payments.js";
import { applyGatewayStatus } from "../payments/reconcile.js";
import { verifyCallback } from "../payments/yito.js";
import { json } from "../lib/http.js";
import { requireDb } from "../lib/validate.js";
import { notifyOperator } from "../notify/operator.js";

// The gateway is the only caller. There is deliberately no session check and no
// origin check here: the gateway sends neither, and the signature is the proof.
//
// A 2xx means "stop retrying", which is right for anything this endpoint
// understood — including an event that changed nothing because it was a
// duplicate. A 5xx is reserved for our own failure, where a retry can help.
export async function yitoCallbackHandler({ request, env, site }) {
  const config = readPaymentConfig(env);
  if (!config.callbackSecret) return json({ error: "callback is not configured" }, 503);

  const rawBody = await request.text();
  let event;
  try {
    event = await verifyCallback(rawBody, request.headers, config.callbackSecret);
  } catch (error) {
    if (Number(error?.status) >= 500) console.error(`yito_callback_config: ${error.code}`);
    return json({ error: "signature rejected" }, Number(error?.status) || 401);
  }

  const orderId = String(event?.external_order_id || "");
  const entitlementStatus = String(event?.status || "");
  const db = requireDb(env);
  const now = new Date().toISOString();

  try {
    const changed = await applyGatewayStatus(db, {
      orderId,
      status: entitlementStatus === "active" ? "paid" : entitlementStatus === "revoked" ? "refunded" : entitlementStatus,
      amountCents: Number.isFinite(event?.amount_total) ? event.amount_total : null,
      currency: event?.currency || null,
      now,
    });

    // A sale is worth a line in the operator's inbox; a duplicate is not.
    if (changed && entitlementStatus === "active") {
      await notifyOperator(env, site, {
        subject: `Paid: ${event?.sku || "order"} ${money(event?.amount_total, event?.currency)}`,
        lines: [
          `Order: ${orderId}`,
          `Gateway order: ${event?.order_id || "unknown"}`,
          `SKU: ${event?.sku || "unknown"}`,
          `Amount: ${money(event?.amount_total, event?.currency)}`,
          `Reason: ${event?.reason || "payment_succeeded"}`,
        ],
      }).catch(() => {});
    }
    return json({ received: true, event: event?.event || null, changed });
  } catch (error) {
    console.error(`yito_callback_apply ${orderId}: ${error?.message || error}`);
    return json({ error: "could not record the event" }, 500);
  }
}

function money(cents, currency) {
  const value = Number(cents);
  if (!Number.isFinite(value)) return "unknown";
  return `${(value / 100).toFixed(2)} ${String(currency || "usd").toUpperCase()}`;
}
