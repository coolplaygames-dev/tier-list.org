import { readPaymentConfig } from "../config/payments.js";
import { getOrder } from "../db/orders.js";
import { issueProToken, proCookie } from "../payments/entitlement.js";
import { applyGatewayStatus } from "../payments/reconcile.js";
import { createCheckoutClient } from "../payments/yito.js";
import { json } from "../lib/http.js";
import { requireDb } from "../lib/validate.js";

// What the payment sheet polls, and what /order/success reads.
//
// The ledger answers; the gateway is only asked when the ledger has not settled
// yet, so a callback that is minutes behind cannot keep a paying buyer waiting.
// The order id is unguessable and is the only key, which is why this endpoint
// does not also demand a same-origin header: the person holding the id is the
// person who just paid.
export async function checkoutStatusHandler({ request, env, url, site }) {
  const orderId = String(url.searchParams.get("order_id") || "");
  if (!/^ord_[A-Za-z0-9_-]{8,64}$/.test(orderId)) return json({ error: "unknown order" }, 404);

  const db = requireDb(env);
  let order = await getOrder(db, orderId);
  if (!order) return json({ error: "unknown order" }, 404);

  const config = readPaymentConfig(env);
  if (order.status === "pending" && order.yito_order_id && config.enabled) {
    try {
      const remote = await createCheckoutClient(env).retrieveOrder(order.yito_order_id);
      const now = new Date().toISOString();
      await applyGatewayStatus(db, {
        orderId,
        status: remote?.status,
        amountCents: Number.isFinite(remote?.amount_total) ? remote.amount_total : null,
        currency: remote?.currency || null,
        email: order.email,
        now,
      });
      order = await getOrder(db, orderId);
    } catch (error) {
      // A gateway hiccup must not turn into "your payment failed": the ledger
      // still says pending, and the page says pending, which is the truth.
      console.error(`checkout_status_reconcile ${orderId}: ${error?.message || error}`);
    }
  }

  const headers = { "cache-control": "no-store" };
  if (order.status === "paid" && config.callbackSecret) {
    const token = await issueProToken(config.callbackSecret, orderId);
    if (token) headers["set-cookie"] = proCookie(token, { secure: secureCookies(request, site) });
  }

  return json(
    {
      order_id: order.id,
      sku: order.sku,
      status: order.status,
      amount_cents: order.amount_cents,
      currency: order.currency || "usd",
      unlock_ready: order.status === "paid",
    },
    200,
    headers,
  );
}

export function secureCookies(request, site) {
  return new URL(request.url).protocol === "https:" && site.origin.startsWith("https:");
}
