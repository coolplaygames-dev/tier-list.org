import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";

import { checkoutHandler } from "../src/api/checkout.js";
import { checkoutStatusHandler } from "../src/api/checkout-status.js";
import { entitlementHandler, proUnlocked } from "../src/api/entitlement.js";
import { yitoCallbackHandler } from "../src/api/yito-callback.js";
import { createSiteConfig } from "../src/config/site.js";
import { quoteHandler } from "../src/api/quote.js";
import { PLANS, defaultInstantPlan, entitlementForSku, formatUsd, planBySku, quotePlan, recognizedPaidSku } from "../src/data/plans.js";
import { renderAdminOverview } from "../src/pages/admin.js";
import { renderOrderSuccess } from "../src/pages/order.js";
import { renderPricing } from "../src/pages/pricing.js";
import { renderDocument } from "../src/ui/layout.js";
import { securityHeaders } from "../src/lib/http.js";
import { attachGatewayOrder, markPaid, markRefunded, recordOrder } from "../src/db/orders.js";
import { PRO_COOKIE, issueProToken, proCookie, readProToken } from "../src/payments/entitlement.js";
import { hasCheckoutCredentials, verifyCallback } from "../src/payments/yito.js";

const SITE = createSiteConfig({ SITE_ORIGIN: "https://tier-list.org" });
const SECRET = "callback-secret-for-tests-do-not-use";
const APP_KEY = `yp_${"a".repeat(32)}`;

function sign(payload, { secret = SECRET, timestamp = Math.floor(Date.now() / 1000) } = {}) {
  const signature = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return { timestamp, signature: `v1=${signature}` };
}

function callbackRequest(payload, headers = {}) {
  const { timestamp, signature } = headers.timestamp
    ? { timestamp: headers.timestamp, signature: headers.signature }
    : sign(payload, headers);
  return new Request("https://tier-list.org/api/webhooks/yito", {
    method: "POST",
    body: payload,
    headers: {
      "content-type": "application/json",
      "x-yito-pay-timestamp": String(timestamp),
      "x-yito-pay-signature": signature,
      ...(headers.extra || {}),
    },
  });
}

// ---------------------------------------------------------------- signature

test("a signature produced with the callback secret is accepted", async () => {
  const payload = JSON.stringify({ event: "order.paid", status: "active" });
  const { timestamp, signature } = sign(payload);
  const parsed = await verifyCallback(payload, {
    "x-yito-pay-timestamp": String(timestamp),
    "x-yito-pay-signature": signature,
  }, SECRET);
  assert.equal(parsed.event, "order.paid");
});

test("one byte of the body is enough to break the signature", async () => {
  const payload = JSON.stringify({ amount_total: 900 });
  const { timestamp, signature } = sign(payload);
  const tampered = payload.replace("900", "1");
  await assert.rejects(
    () => verifyCallback(tampered, { "x-yito-pay-timestamp": String(timestamp), "x-yito-pay-signature": signature }, SECRET),
    /Invalid payment callback/,
  );
});

test("a stale timestamp, the wrong secret and a malformed header are refused", async () => {
  const payload = JSON.stringify({ event: "order.paid" });
  const old = Math.floor(Date.now() / 1000) - 3600;
  const stale = sign(payload, { timestamp: old });
  await assert.rejects(
    () => verifyCallback(payload, { "x-yito-pay-timestamp": String(stale.timestamp), "x-yito-pay-signature": stale.signature }, SECRET),
    /Invalid payment callback/,
  );

  const wrong = sign(payload, { secret: "a-different-callback-secret-value-000" });
  await assert.rejects(
    () => verifyCallback(payload, { "x-yito-pay-timestamp": String(wrong.timestamp), "x-yito-pay-signature": wrong.signature }, SECRET),
    /Invalid payment callback/,
  );

  const good = sign(payload);
  await assert.rejects(
    () => verifyCallback(payload, { "x-yito-pay-timestamp": String(good.timestamp), "x-yito-pay-signature": "v1=deadbeef" }, SECRET),
    /Invalid payment callback/,
  );
  await assert.rejects(
    () => verifyCallback(payload, { "x-yito-pay-timestamp": "", "x-yito-pay-signature": "" }, SECRET),
    /Invalid payment callback/,
  );
});

test("a secret shorter than the gateway's is treated as a missing configuration", async () => {
  const payload = JSON.stringify({ event: "order.paid" });
  const { timestamp, signature } = sign(payload);
  await assert.rejects(
    () => verifyCallback(payload, { "x-yito-pay-timestamp": String(timestamp), "x-yito-pay-signature": signature }, "short"),
    (error) => error.status === 500 && /unavailable/.test(error.message),
  );
});

// ------------------------------------------------------------------- ledger

test("the ledger refuses a second paid transition and a refund of an unpaid order", async () => {
  const db = fakeDb();
  const now = new Date().toISOString();
  const id = await recordOrder(db, { sku: "pro-export", email: "buyer@example.com", now });

  assert.equal(await markPaid(db, { id, amountCents: 900, currency: "usd", now }), true);
  assert.equal(await markPaid(db, { id, amountCents: 900, currency: "usd", now }), false);
  assert.equal(db.rows.get(id).status, "paid");

  const unpaid = await recordOrder(db, { sku: "pro-export", now });
  assert.equal(await markRefunded(db, { id: unpaid, now }), false);
  assert.equal(await markRefunded(db, { id, now }), true);
  assert.equal(await markRefunded(db, { id, now }), false);
  assert.equal(db.rows.get(id).status, "refunded");
});

// ----------------------------------------------------------------- callback

test("a forged callback changes nothing; a signed one moves the row exactly once", async () => {
  const db = fakeDb();
  const id = await recordOrder(db, { sku: "pro-export", email: null, now: new Date().toISOString() });
  const env = { DB: db, YITO_PAY_KEY: APP_KEY, YITO_PAY_CALLBACK_SECRET: SECRET };
  const payload = JSON.stringify({
    event: "order.paid",
    order_id: "yito_1",
    external_order_id: id,
    sku: "pro-export",
    amount_total: 900,
    currency: "usd",
    status: "active",
  });

  const forged = await yitoCallbackHandler({
    request: callbackRequest(payload, { timestamp: Math.floor(Date.now() / 1000), signature: `v1=${"0".repeat(64)}` }),
    env,
    site: SITE,
  });
  assert.equal(forged.status, 401);
  assert.equal(db.rows.get(id).status, "pending");

  const delivered = await yitoCallbackHandler({ request: callbackRequest(payload), env, site: SITE });
  assert.equal(delivered.status, 200);
  assert.equal((await delivered.json()).changed, true);
  assert.equal(db.rows.get(id).status, "paid");
  assert.equal(db.rows.get(id).amount_cents, 900);

  const repeated = await yitoCallbackHandler({ request: callbackRequest(payload), env, site: SITE });
  assert.equal(repeated.status, 200);
  assert.equal((await repeated.json()).changed, false);
});

test("a revoked callback refunds a paid order and is inert on the second delivery", async () => {
  const db = fakeDb();
  const id = await recordOrder(db, { sku: "pro-export", now: new Date().toISOString() });
  const env = { DB: db, YITO_PAY_KEY: APP_KEY, YITO_PAY_CALLBACK_SECRET: SECRET };
  const payload = JSON.stringify({ event: "order.refunded", external_order_id: id, status: "revoked", amount_total: 900 });

  assert.equal((await (await yitoCallbackHandler({ request: callbackRequest(payload), env, site: SITE })).json()).changed, false);
  assert.equal(db.rows.get(id).status, "pending");

  await markPaid(db, { id, now: new Date().toISOString() });
  assert.equal((await (await yitoCallbackHandler({ request: callbackRequest(payload), env, site: SITE })).json()).changed, true);
  assert.equal(db.rows.get(id).status, "refunded");
});

test("the callback refuses to run without a secret instead of accepting unsigned events", async () => {
  const db = fakeDb();
  const response = await yitoCallbackHandler({
    request: callbackRequest("{}"),
    env: { DB: db, YITO_PAY_KEY: APP_KEY },
    site: SITE,
  });
  assert.equal(response.status, 503);
});

// ----------------------------------------------------------------- checkout

test("checkout answers 503 and opens nothing when the app key is missing", async () => {
  const db = fakeDb();
  const response = await checkoutHandler({
    request: webRequest("https://tier-list.org/api/checkout", JSON.stringify({ sku: "creator_lifetime", email: "a@b.co" }), {
      origin: "https://tier-list.org",
    }),
    env: { DB: db },
    site: SITE,
  });
  assert.equal(response.status, 503);
  assert.equal(db.rows.size, 0);
});

test("checkout refuses a cross-origin caller before it reaches the gateway", async (t) => {
  const calls = stubFetch(t, () => {
    throw new Error("the gateway must not be called");
  });
  const db = fakeDb();
  const response = await checkoutHandler({
    request: webRequest("https://tier-list.org/api/checkout", JSON.stringify({ sku: "creator_lifetime", email: "a@b.co" }), {
      origin: "https://evil.example",
    }),
    env: { DB: db, YITO_PAY_APP_KEY: APP_KEY },
    site: SITE,
  });
  assert.equal(response.status, 403);
  assert.equal(db.rows.size, 0);
  assert.equal(calls.count, 0);
});

test("checkout refuses an unknown SKU and never writes a row", async () => {
  const db = fakeDb();
  const response = await checkoutHandler({
    request: webRequest("https://tier-list.org/api/checkout", JSON.stringify({ sku: "brand-kit", email: "a@b.co" }), {
      origin: "https://tier-list.org",
    }),
    env: { DB: db, YITO_PAY_APP_KEY: APP_KEY },
    site: SITE,
  });
  // The four-figure package is quoted, not bought from a card field.
  assert.equal(response.status, 400);
  assert.equal(db.rows.size, 0);
});

test("checkout returns the keys the browser needs and never the price", async (t) => {
  const db = fakeDb();
  const calls = stubFetch(t, (url, init) => {
    assert.match(String(url), /\/v1\/checkout-sessions$/);
    assert.equal(init.headers["idempotency-key"], JSON.parse(init.body).external_order_id);
    assert.match(init.headers.authorization, /^Bearer yp_/);
    return jsonResponse({
      order_id: "yito_order_1",
      publishable_key: "pk_test_123",
      client_secret: "cs_test_123",
      checkout_url: "https://pay.example/checkout",
      currency: "usd",
      amount_total: 4900,
    });
  });

  const response = await checkoutHandler({
    request: webRequest("https://tier-list.org/api/checkout", JSON.stringify({ sku: "creator_lifetime", email: "a@b.co" }), {
      origin: "https://tier-list.org",
    }),
    env: { DB: db, YITO_PAY_APP_KEY: APP_KEY },
    site: SITE,
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.publishable_key, "pk_test_123");
  assert.equal(body.client_secret, "cs_test_123");
  assert.equal(body.status_url, `/api/checkout/status?order_id=${body.order_id}`);
  assert.equal(body.amount_total, undefined);
  assert.equal(calls.count, 1);
  assert.equal(db.rows.get(body.order_id).yito_order_id, "yito_order_1");
  assert.equal(db.rows.get(body.order_id).status, "pending");
});

test("a gateway failure leaves a pending row, not a paid one", async (t) => {
  const db = fakeDb();
  stubFetch(t, () => jsonResponse({ error: "boom" }, 500));
  const response = await checkoutHandler({
    request: webRequest("https://tier-list.org/api/checkout", JSON.stringify({ sku: "hd_export_pack", email: "a@b.co" }), {
      origin: "https://tier-list.org",
    }),
    env: { DB: db, YITO_PAY_APP_KEY: APP_KEY },
    site: SITE,
  });
  assert.equal(response.status, 502);
  assert.equal(db.rows.size, 1);
  assert.equal([...db.rows.values()][0].status, "pending");
});

test("health knows whether a card can be taken", () => {
  assert.equal(hasCheckoutCredentials({ YITO_PAY_APP_KEY: APP_KEY }), true);
  assert.equal(hasCheckoutCredentials({ YITO_PAY_APP_KEY: "sk_test_123" }), false);
  assert.equal(hasCheckoutCredentials({}), false);
});

// -------------------------------------------------------------- entitlement

test("a pro token round-trips, expires, and cannot be forged", async () => {
  const token = await issueProToken(SECRET, "ord_abcdefgh1234");
  const claim = await readProToken(SECRET, token);
  assert.equal(claim.orderId, "ord_abcdefgh1234");

  assert.equal(await readProToken("another-secret-of-sufficient-length", token), null);
  const [, orderId, expires] = token.split(".");
  assert.equal(await readProToken(SECRET, `v1.${orderId}.${expires}.${"0".repeat(64)}`), null);
  assert.equal(await readProToken(SECRET, `v1.${orderId}.${Number(expires) - 1}.${token.split(".")[3]}`), null);
  assert.equal(await readProToken(SECRET, "v1.notanorder.123.abc"), null);

  const expired = await issueProToken(SECRET, "ord_abcdefgh1234", Date.now() - 400 * 24 * 60 * 60 * 1000);
  assert.equal(await readProToken(SECRET, expired), null);
});

test("the unlock cookie is HttpOnly, same-site and path-scoped", () => {
  const header = proCookie("v1.ord_abcdefgh1234.1.x", { secure: true });
  assert.match(header, new RegExp(`^${PRO_COOKIE}=`));
  assert.match(header, /HttpOnly/);
  assert.match(header, /SameSite=Lax/);
  assert.match(header, /Path=\//);
  assert.match(header, /Secure/);
});

test("the entitlement endpoint trusts the ledger, not the cookie", async () => {
  const db = fakeDb();
  const id = await recordOrder(db, { sku: "pro-export", now: new Date().toISOString() });
  const env = { DB: db, YITO_PAY_CALLBACK_SECRET: SECRET };
  const token = await issueProToken(SECRET, id);
  const request = new Request("https://tier-list.org/api/entitlement", {
    headers: { cookie: `${PRO_COOKIE}=${token}` },
  });

  assert.equal(await proUnlocked(request, env), null);
  assert.equal((await (await entitlementHandler({ request, env })).json()).pro, false);

  await markPaid(db, { id, now: new Date().toISOString() });
  assert.deepEqual(await proUnlocked(request, env), { order_id: id, sku: "pro-export" });
  assert.equal((await (await entitlementHandler({ request, env })).json()).pro, true);

  await markRefunded(db, { id, now: new Date().toISOString() });
  assert.equal(await proUnlocked(request, env), null);
});

// ----------------------------------------------------------- status endpoint

test("the status endpoint promotes a paid gateway order and issues the cookie", async (t) => {
  const db = fakeDb();
  const id = await recordOrder(db, { sku: "pro-export", email: "a@b.co", now: new Date().toISOString() });
  await attachGatewayOrder(db, { id, yitoOrderId: "yito_order_9" });
  stubFetch(t, () => jsonResponse({ status: "paid", amount_total: 900, currency: "usd" }));

  const response = await checkoutStatusHandler({
    request: new Request(`https://tier-list.org/api/checkout/status?order_id=${id}`),
    env: { DB: db, YITO_PAY_APP_KEY: APP_KEY, YITO_PAY_CALLBACK_SECRET: SECRET },
    url: new URL(`https://tier-list.org/api/checkout/status?order_id=${id}`),
    site: SITE,
  });
  const body = await response.json();

  assert.equal(body.status, "paid");
  assert.equal(body.unlock_ready, true);
  assert.match(response.headers.get("set-cookie") || "", new RegExp(`^${PRO_COOKIE}=`));
  assert.equal(db.rows.get(id).status, "paid");
});

test("the status endpoint answers an unknown id without touching the gateway", async (t) => {
  const db = fakeDb();
  const calls = stubFetch(t, () => {
    throw new Error("the gateway must not be called");
  });
  const response = await checkoutStatusHandler({
    request: new Request("https://tier-list.org/api/checkout/status?order_id=ord_doesnotexist"),
    env: { DB: db, YITO_PAY_APP_KEY: APP_KEY, YITO_PAY_CALLBACK_SECRET: SECRET },
    url: new URL("https://tier-list.org/api/checkout/status?order_id=ord_doesnotexist"),
    site: SITE,
  });
  assert.equal(response.status, 404);
  assert.equal(calls.count, 0);
});

// --------------------------------------------------------------- the shelf

test("the pricing page sells the free maker and the 3-tier self-serve ladder with Creator Lifetime hero", () => {
  const view = renderPricing({ site: SITE, pro: false });
  assert.equal(view.includePay, true);
  assert.match(view.body, /data-buy="hd_export_pack"/);
  assert.match(view.body, /data-buy="creator_lifetime"/);
  assert.match(view.body, /data-buy="team_lifetime"/);
  assert.match(view.body, /\$19/);
  assert.match(view.body, /\$49/);
  assert.match(view.body, /\$149/);
  assert.match(view.body, /class="plan plan-featured" id="creator_lifetime" data-default-selected="true"/);
  assert.equal(defaultInstantPlan()?.sku, "creator_lifetime");
  assert.equal(view.body.includes("data-quote"), false);
  assert.equal(view.body.includes("Request a"), false);
  assert.equal(PLANS.some((plan) => plan.mode === "quote"), false);
  assert.equal(planBySku("brand-kit"), null);
  assert.equal(quotePlan("brand-kit"), null);
});

test("legacy pro-export and pro_export_monthly SKUs stay recognized for fulfillment while 30-day pack respects window", async () => {
  assert.equal(recognizedPaidSku("pro-export"), true);
  assert.equal(recognizedPaidSku("pro_export_monthly"), true);
  assert.equal(entitlementForSku("pro-export"), "pro-export");
  assert.equal(entitlementForSku("pro_export_monthly"), "pro-export");
  assert.equal(entitlementForSku("creator_lifetime"), "pro-export");
  assert.equal(entitlementForSku("team_lifetime"), "pro-export");

  const db = fakeDb();
  const env = { DB: db, YITO_PAY_CALLBACK_SECRET: SECRET };

  // Legacy pro_export_monthly continues unlocking
  const legacyId = await recordOrder(db, { sku: "pro_export_monthly", now: new Date().toISOString() });
  await markPaid(db, { id: legacyId, amountCents: 900, currency: "usd", now: new Date().toISOString() });
  const legacyToken = await issueProToken(SECRET, legacyId);
  const legacyReq = new Request("https://tier-list.org/api/entitlement", {
    headers: { cookie: `${PRO_COOKIE}=${legacyToken}` },
  });
  assert.deepEqual(await proUnlocked(legacyReq, env), { order_id: legacyId, sku: "pro_export_monthly" });

  // 30-day pack unlocks within 30 days and expires after 30 days
  const packId = await recordOrder(db, { sku: "hd_export_pack", now: new Date().toISOString() });
  await markPaid(db, { id: packId, amountCents: 1900, currency: "usd", now: new Date().toISOString() });
  const packToken = await issueProToken(SECRET, packId);
  const packReq = new Request("https://tier-list.org/api/entitlement", {
    headers: { cookie: `${PRO_COOKIE}=${packToken}` },
  });
  assert.deepEqual(await proUnlocked(packReq, env), { order_id: packId, sku: "hd_export_pack" });
  db.rows.get(packId).paid_at = new Date(Date.now() - 31 * 24 * 60 * 60 * 1000).toISOString();
  assert.equal(await proUnlocked(packReq, env), null);
});

test("a leftover package request is refused and writes nothing", async () => {
  const response = await quoteHandler({
    request: new Request("https://tier-list.org/api/quote", { method: "POST", body: "{}" }),
    env: {},
    site: SITE,
  });
  assert.equal(response.status, 410);
  const body = await response.json();
  assert.match(body.error, /not for sale/);
});

test("admin lists sign-ins and paid orders ahead of the queue", () => {
  const view = renderAdminOverview({
    site: SITE,
    summary: {
      keywordCounts: { pending: 2, approved: 4 },
      indexableCount: 4,
      readyCount: 1,
      lists: 0,
      votes: 0,
      pending: [
        { id: 1, display_name: "Ready Game", term: "ready game", trend_score: 3, item_count: 12, window: "now 7-d", first_seen_at: "2026-11-04" },
        { id: 2, display_name: "Short Game", term: "short game", trend_score: 9, item_count: 4, window: "now 1-d", first_seen_at: "2026-11-04" },
      ],
      approved: [{ id: 9, slug: "ready-game", display_name: "Ready Game", category: "gaming", trend_score: 1, approved_at: "2026-11-04" }],
      runs: [],
      events: [],
      eventsAllTime: [],
      feedback: [],
      feedbackCount: 0,
      accounts: [{ email: "owner@example.com", created_at: "2026-11-01", last_login_at: "2026-11-04" }],
      orderCounts: { pending: 1, paid: 0 },
      recentOrders: [{ id: "ord_probe", sku: "pro-export", status: "pending", email: "checkout-probe-20261029@example.com", amount_cents: 900, created_at: "2026-10-29" }],
    },
  });
  assert.match(view.body, /owner@example.com/);
  assert.match(view.body, /0 paid orders/);
  assert.match(view.body, /Ready Game/);
  assert.match(view.body, /Short Game/);
  assert.match(view.body, /probe/);
  assert.equal(view.body.includes("Approve all pending"), false);
  assert.equal(view.body.includes(">Unpublish<"), false);
});

test("the pricing page answers the tier comparison with data, not adjectives", () => {
  const view = renderPricing({ site: SITE, pro: false });
  // The table's prices are read from PLANS, so a reprice cannot leave the
  // comparison quoting the old number.
  for (const plan of PLANS.filter((entry) => entry.mode !== "free")) {
    assert.ok(view.body.includes(formatUsd(plan.priceCents)), `${plan.id} price missing from the page`);
  }
  // Every row that separates the tiers has to be present; a table that drops a
  // row silently changes what the buyer is comparing.
  for (const row of ["Who builds the board", "PNG width", "Site credit on the export", "Delivery"]) {
    assert.ok(view.body.includes(row), `comparison row missing: ${row}`);
  }
  assert.match(view.body, /<table>/);
  assert.match(view.body, /<caption class="sr-only">/);
});

test("the pricing FAQ is marked up as an FAQPage, not only drawn as details", () => {
  const view = renderPricing({ site: SITE, pro: false });
  const faq = view.schema.find((entry) => entry["@type"] === "FAQPage");
  assert.ok(faq, "pricing ships no FAQPage schema");
  assert.ok(faq.mainEntity.length >= 8);
  for (const question of faq.mainEntity) {
    assert.ok(question.name.length > 8 && question.acceptedAnswer.text.length > 40);
  }
  // Every question in the schema must be visible on the page: markup that
  // describes content the reader cannot see is a dead rich result.
  for (const question of faq.mainEntity) assert.ok(view.body.includes(question.name));
});

test("a buyer who already unlocked is not sold the same export twice", () => {
  const locked = renderPricing({ site: SITE, pro: false });
  const unlocked = renderPricing({ site: SITE, pro: true });
  assert.match(locked.body, /data-buy="creator_lifetime"/);
  assert.ok(!unlocked.body.includes('data-buy="'));
  assert.match(unlocked.body, /Unlocked on this browser/);
});

test("no page names the payment provider in copy the buyer can read", () => {
  for (const pro of [false, true]) {
    const html = renderPricing({ site: SITE, pro }).body + renderOrderSuccess({
      site: SITE,
      order: { status: "paid", amount_cents: 900, currency: "usd" },
    }).body;
    assert.ok(!/yito/i.test(html), "pricing and receipt pages must not mention the gateway");
  }
});

test("third-party payment hosts are allow-listed only where a card is taken", () => {
  const plain = securityHeaders("n1")["content-security-policy"];
  const paying = securityHeaders("n1", { payments: true })["content-security-policy"];
  assert.ok(!plain.includes("pay.yito.ai"));
  assert.ok(!plain.includes("js.stripe.com"));
  assert.match(paying, /script-src[^;]*https:\/\/pay\.yito\.ai/);
  assert.match(paying, /frame-src[^;]*https:\/\/js\.stripe\.com/);
  // The sheet injects a <style> inside a shadow root, which cannot carry this
  // page's nonce. A nonce in the same directive makes 'unsafe-inline' inert —
  // Chrome ignores it — so a paying page must not carry both.
  assert.match(paying, /style-src[^;]*'unsafe-inline'/);
  assert.ok(!/style-src[^;]*'nonce-/.test(paying), "a nonce makes 'unsafe-inline' inert");
  assert.match(plain, /style-src[^;]*'nonce-n1'/);
  assert.ok(!/script-src[^;]*'unsafe-inline'/.test(paying));
});

test("the analytics container may answer on its own beacon host", () => {
  // GA4 arrives through a GTM container that posts back to
  // www.googletagmanager.com/td. Allowing the script but not the beacon fails
  // silently on the page and loudly in the console.
  for (const policy of [
    securityHeaders("n1")["content-security-policy"],
    securityHeaders("n1", { payments: true })["content-security-policy"],
  ]) {
    assert.match(policy, /connect-src[^;]*https:\/\/www\.googletagmanager\.com/);
  }
});

// ------------------------------------------------- the page that takes money

test("no ad script loads on the pages where money changes hands", () => {
  const advertised = createSiteConfig({
    SITE_ORIGIN: "https://tier-list.org",
    ADSENSE_CLIENT: "ca-pub-6518671486815701",
    GA_MEASUREMENT_ID: "G-TEST",
  });
  const page = (path) =>
    renderDocument({ site: advertised, meta: { title: "t", description: "d" }, body: "", nonce: "n1", path });
  // A reader page wires strict PVUV AdGuard instead of static adsbygoogle.js.
  const readerHtml = page("/tier-lists");
  assert.equal(readerHtml.includes("adsbygoogle.js"), false);
  assert.match(readerHtml, /https:\/\/pvuv\.liangchenmei\.com\/f\.js/);
  assert.match(readerHtml, /data-adguard="strict"/);
  assert.match(readerHtml, /data-adclient="ca-pub-6518671486815701"/);
  assert.match(readerHtml, /googletagmanager\.com/);
  // Checkout stays clean of advertising but keeps the purchase measurable.
  for (const path of ["/pricing", "/order/success"]) {
    const html = page(path);
    assert.ok(!html.includes("adsbygoogle.js"), `${path} must not load an ad script`);
    assert.ok(!html.includes("data-adguard"), `${path} must not emit data-adguard`);
    assert.ok(!html.includes("data-adclient"), `${path} must not emit data-adclient`);
    assert.match(html, /googletagmanager\.com/);
  }
});

// ------------------------------------------------------------------- helpers

function webRequest(url, body, headers = {}) {
  return new Request(url, {
    method: "POST",
    body,
    headers: { "content-type": "application/json", ...headers },
  });
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: { "content-type": "application/json" },
  });
}

// The client takes its fetcher from the global, so a test swaps it for the
// duration of one handler call and always puts the original back — through
// `t.after`, so a failing assertion cannot leave the stub behind for the next
// test in the file.
function stubFetch(t, handler) {
  const original = globalThis.fetch;
  const calls = { count: 0 };
  globalThis.fetch = async (url, init) => {
    calls.count += 1;
    return handler(url, init);
  };
  t.after(() => {
    globalThis.fetch = original;
  });
  return calls;
}

// Just enough D1 to prove the transitions, which are the part that has to be
// correct. Anything this fake cannot model is not covered by a test here and is
// exercised against the real binding after deploy.
function fakeDb() {
  const rows = new Map();
  const limits = new Map();
  return {
    rows,
    prepare(sql) {
      let bound = [];
      const statement = {
        bind(...values) {
          bound = values;
          return statement;
        },
        async run() {
          if (sql.includes("INSERT OR IGNORE INTO events")) return { meta: { changes: 1 } };
          if (sql.includes("INSERT INTO orders")) {
            const [id, sku, email, amountCents, currency, createdAt] = bound;
            if (rows.has(id)) return { meta: { changes: 0 } };
            rows.set(id, {
              id,
              yito_order_id: null,
              sku,
              status: "pending",
              email,
              amount_cents: amountCents,
              currency,
              created_at: createdAt,
              paid_at: null,
              refunded_at: null,
            });
            return { meta: { changes: 1 } };
          }
          if (sql.includes("INSERT INTO quote_requests")) {
            const [id] = bound;
            rows.set(id, { id, kind: "quote" });
            return { meta: { changes: 1 } };
          }
          if (sql.includes("INSERT INTO rate_limits")) {
            const [key, windowStart, count] = bound;
            limits.set(key, { window_start: windowStart, count });
            return { meta: { changes: 1 } };
          }
          if (sql.includes("SET yito_order_id = ?")) {
            const [yitoOrderId, amountCents, currency, id] = bound;
            const row = rows.get(id);
            if (!row || row.yito_order_id) return { meta: { changes: 0 } };
            row.yito_order_id = yitoOrderId;
            if (amountCents != null) row.amount_cents = amountCents;
            if (currency != null) row.currency = currency;
            return { meta: { changes: 1 } };
          }
          if (sql.includes("SET status = 'paid'")) {
            const [paidAt, amountCents, currency, email, id] = bound;
            const row = rows.get(id);
            if (!row || row.status !== "pending") return { meta: { changes: 0 } };
            row.status = "paid";
            row.paid_at = paidAt;
            if (amountCents != null) row.amount_cents = amountCents;
            if (currency != null) row.currency = currency;
            if (!row.email && email) row.email = email;
            return { meta: { changes: 1 } };
          }
          if (sql.includes("SET status = 'refunded'")) {
            const [refundedAt, id] = bound;
            const row = rows.get(id);
            if (!row || row.status !== "paid") return { meta: { changes: 0 } };
            row.status = "refunded";
            row.refunded_at = refundedAt;
            return { meta: { changes: 1 } };
          }
          throw new Error(`fake db does not understand: ${sql.slice(0, 60)}`);
        },
        async first() {
          if (sql.includes("INSERT INTO rate_limits")) {
            const [key, windowStart] = bound;
            const old = limits.get(key);
            const row = { window_start: windowStart, count: old?.window_start === windowStart ? old.count + 1 : 1 };
            limits.set(key, row);
            return row;
          }
          if (sql.includes("FROM rate_limits")) return limits.get(bound[0]) || null;
          return rows.get(bound[0]) || null;
        },
      };
      return statement;
    },
  };
}
