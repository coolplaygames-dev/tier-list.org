import { readPaymentConfig } from "../config/payments.js";
import { instantPlan } from "../data/plans.js";
import { attachGatewayOrder, recordOrder } from "../db/orders.js";
import { hit } from "../db/rate-limits.js";
import { checkoutSource, createCheckoutClient } from "../payments/yito.js";
import { clientIp, json, readJson, sameOrigin } from "../lib/http.js";
import { email as readEmail, requireDb } from "../lib/validate.js";

// Opens one checkout. The client sends a SKU and an address and nothing else:
// the gateway holds the amount, so a tampered request can choose what to buy
// but not what it costs. Everything that can be refused is refused before the
// gateway is touched, so a typo never leaves a half-open order behind.
export async function checkoutHandler({ request, env, site }) {
  if (!sameOrigin(request, site)) return json({ error: "cross-origin request rejected" }, 403);

  const config = readPaymentConfig(env);
  if (!config.enabled) return json({ error: "checkout is not configured" }, 503);

  const db = requireDb(env);
  const limit = await hit(db, { key: `checkout:${clientIp(request)}`, limit: 10, windowSeconds: 60 * 60 });
  if (!limit.allowed) {
    return json({ error: "too many attempts; try again later" }, 429, { "retry-after": String(limit.retryAfter) });
  }

  const body = await readJson(request, { limit: 1024 }).catch(() => ({}));
  const plan = instantPlan(body.sku);
  if (!plan) return json({ error: "unknown product" }, 400);

  let email;
  try {
    email = readEmail(body.email);
  } catch {
    return json({ error: "a working email address is required for the receipt" }, 400);
  }

  // The row exists before the gateway is called. If the process dies in
  // between, the worst case is a pending row with no checkout, which is inert;
  // the other order would be a paid session this site has no record of.
  const now = new Date().toISOString();
  const orderId = await recordOrder(db, { sku: plan.sku, email, now });

  let session;
  try {
    session = await createCheckoutClient(env).createCheckout({
      external_order_id: orderId,
      external_user_id: orderId,
      sku: plan.sku,
      provider: "stripe",
      quantity: 1,
      customer_email: email,
      source: checkoutSource(site.host, email),
    });
  } catch (error) {
    // The failure is ours to report, not the buyer's to debug.
    console.error(`checkout_open_failed ${orderId}: ${error?.message || error}`);
    return json({ error: "could not open a checkout; try again", order_id: orderId }, 502);
  }

  if (!session?.publishable_key || !session?.client_secret) {
    console.error(`checkout_incomplete ${orderId}: gateway returned no client secret`);
    return json({ error: "could not open a checkout; try again", order_id: orderId }, 502);
  }

  await attachGatewayOrder(db, {
    id: orderId,
    yitoOrderId: session.order_id || null,
    amountCents: Number.isFinite(session.amount_total) ? session.amount_total : null,
    currency: session.currency || null,
  });

  // The page's price is display copy; the gateway's is what gets charged. When
  // they disagree the buyer sees the real amount inside the payment sheet, so
  // the sale is still honest — but the two must not drift unnoticed.
  if (Number.isFinite(session.amount_total) && session.amount_total !== plan.priceCents) {
    console.error(
      `checkout_price_drift ${orderId}: page says ${plan.priceCents}, gateway says ${session.amount_total}`,
    );
  }

  return json(
    {
      ok: true,
      order_id: orderId,
      sku: plan.sku,
      publishable_key: session.publishable_key,
      client_secret: session.client_secret,
      status_url: `/api/checkout/status?order_id=${encodeURIComponent(orderId)}`,
    },
    201,
  );
}
