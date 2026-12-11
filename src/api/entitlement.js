import { readPaymentConfig } from "../config/payments.js";
import { instantPlan, recognizedPaidSku } from "../data/plans.js";
import { getOrder } from "../db/orders.js";
import { PRO_COOKIE, readProToken } from "../payments/entitlement.js";
import { readCookie, json } from "../lib/http.js";

// Does this browser hold a paid unlock?
//
// The cookie proves which order was bought and that this site issued it; the
// ledger still decides whether that order is paid today, so a refund takes the
// unlock away without anyone having to hunt down a cookie. Two callers ask —
// the maker before it draws a 4K file, and the pricing page before it shows a
// card as already bought — and they must answer the same way.
export async function proUnlocked(request, env) {
  const config = readPaymentConfig(env);
  if (!config.callbackSecret || !env?.DB) return null;

  const claim = await readProToken(config.callbackSecret, readCookie(request.headers.get("cookie"), PRO_COOKIE));
  if (!claim) return null;

  const order = await getOrder(env.DB, claim.orderId).catch(() => null);
  if (!order || order.status !== "paid" || !recognizedPaidSku(order.sku)) return null;
  const plan = instantPlan(order.sku);
  if (plan?.durationDays && order.paid_at) {
    const paidMs = Date.parse(order.paid_at);
    if (Number.isFinite(paidMs) && Date.now() - paidMs > plan.durationDays * 24 * 60 * 60 * 1000) {
      return null;
    }
  }
  return { order_id: order.id, sku: order.sku };
}

export async function entitlementHandler({ request, env }) {
  const headers = { "cache-control": "no-store" };
  const unlock = await proUnlocked(request, env);
  if (!unlock) return json({ pro: false }, 200, headers);
  return json({ pro: true, order_id: unlock.order_id, sku: unlock.sku }, 200, headers);
}
