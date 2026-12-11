// Server side of the shared checkout gateway.
//
// The app key never leaves the Worker. The browser receives a publishable key,
// a client secret and a same-origin status URL, and nothing else — in
// particular it never receives the amount, because the gateway holds the price
// and a tampered request can choose what to buy but not what it costs.

import { hmacSha256Hex, timingSafeEqualHex } from "../lib/crypto.js";

const REQUEST_TIMEOUT_MS = 10_000;
const REQUEST_ATTEMPTS = 2;
const RETRY_DELAY_MS = 100;

// The shape a live gateway key has. Kept beside the credential it validates so
// the check that guards a request and the check that reports readiness cannot
// drift apart.
const APP_KEY_PATTERN = /^yp_[A-Za-z0-9_-]{28,156}$/;

export class YitoCallbackError extends Error {
  constructor(code, status) {
    super(status >= 500 ? "Payment callback is unavailable" : "Invalid payment callback");
    this.name = "YitoCallbackError";
    this.code = code;
    this.status = status;
  }
}

export class YitoApiError extends Error {
  constructor(path, providerStatus) {
    super(`Checkout gateway ${path} failed with HTTP ${providerStatus}`);
    this.name = "YitoApiError";
    this.code = "checkout_gateway_error";
    this.status = 502;
    this.providerStatus = providerStatus;
  }
}

// A credential this Worker is meant to hold and does not. It is the one payment
// failure a redeploy fixes, so it is not a server fault: the buyer is told to
// come back, and /api/health reports the deploy as unable to take a card
// instead of waiting for a buyer to find out.
export class YitoConfigurationError extends Error {
  constructor(message = "Missing paid checkout configuration: YITO_PAY_APP_KEY") {
    super(message);
    this.name = "YitoConfigurationError";
    this.code = "checkout_unavailable";
    this.status = 503;
  }
}

// A probe that drives live checkout leaves a customer behind in the shared
// provider account, where those rows are read as buyers and an operator cannot
// tell them apart from sales. A probe cannot be trusted to label itself, but
// its address gives it away: example.com, .net and .org are reserved by RFC
// 2606, and invalid, localhost and test never resolve, so no buyer can be
// behind one. The label goes in `source`, the one field a callback does not
// re-check, so a probe can still pay and be delivered — it just cannot look
// like a sale while doing it.
const PROBE_EMAIL = /@(?:example\.(?:com|net|org)|invalid|localhost|test)$/i;

export function checkoutSource(host, email) {
  return `${host}${PROBE_EMAIL.test(String(email ?? "").trim()) ? "-probe" : "-web"}`;
}

export function createCheckoutClient(environment, fetcher = fetch) {
  const appKey = requireAppKey(environment.YITO_PAY_APP_KEY);
  const baseUrl = String(environment.YITO_PAY_BASE_URL || "https://pay.yito.ai").replace(/\/$/, "");
  return {
    createCheckout: (input) =>
      requestJson({
        appKey,
        baseUrl,
        fetcher,
        method: "POST",
        path: "/v1/checkout-sessions",
        body: input,
        idempotencyKey: input.external_order_id,
      }),
    retrieveOrder: (orderId) =>
      requestJson({
        appKey,
        baseUrl,
        fetcher,
        method: "GET",
        path: `/v1/orders/${encodeURIComponent(orderId)}`,
      }),
  };
}

// The gateway signs `${timestamp}.${rawBody}` with the per-app callback secret
// and sends one `v1=` signature. The body must be the exact bytes received: a
// framework that re-serialises JSON changes the bytes and breaks the HMAC, so
// the caller passes the raw text through untouched.
export async function verifyCallback(rawBody, headers, callbackSecret, now = new Date()) {
  if (!rawBody) throw new YitoCallbackError("empty_payload", 400);
  const timestamp = String(headers?.get?.("x-yito-pay-timestamp") ?? headers?.["x-yito-pay-timestamp"] ?? "");
  const signatureHeader = String(headers?.get?.("x-yito-pay-signature") ?? headers?.["x-yito-pay-signature"] ?? "");
  const secret = String(callbackSecret || "");
  if (secret.length < 32) throw new YitoCallbackError("missing_callback_secret", 500);
  if (!timestamp || !signatureHeader) throw new YitoCallbackError("missing_auth_headers", 401);
  const signatureMatch = /^v1=([a-f0-9]{64})$/.exec(signatureHeader);
  if (!signatureMatch) throw new YitoCallbackError("invalid_signature", 401);
  const timestampSeconds = Number(timestamp);
  if (!Number.isFinite(timestampSeconds) || Math.abs(now.getTime() / 1000 - timestampSeconds) > 300) {
    throw new YitoCallbackError("invalid_timestamp", 401);
  }
  const computed = await hmacSha256Hex(secret, `${timestamp}.${rawBody}`);
  if (!timingSafeEqualHex(computed, signatureMatch[1])) {
    throw new YitoCallbackError("invalid_signature", 401);
  }
  try {
    return JSON.parse(rawBody);
  } catch {
    throw new YitoCallbackError("invalid_payload", 400);
  }
}

// Whether this deploy can take a card at all. Answered without throwing so the
// health check can report the gap before a buyer does.
export function hasCheckoutCredentials(environment) {
  return APP_KEY_PATTERN.test(String(environment?.YITO_PAY_APP_KEY ?? "").trim());
}

async function requestJson({ appKey, baseUrl, fetcher, method, path, body, idempotencyKey }) {
  const requestInit = {
    method,
    headers: {
      authorization: `Bearer ${appKey}`,
      accept: "application/json",
      ...(body ? { "content-type": "application/json" } : {}),
      ...(idempotencyKey ? { "idempotency-key": idempotencyKey } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  };
  for (let attempt = 1; attempt <= REQUEST_ATTEMPTS; attempt += 1) {
    let response;
    try {
      response = await fetcher(`${baseUrl}${path}`, {
        ...requestInit,
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
    } catch {
      if (attempt === REQUEST_ATTEMPTS) throw new YitoApiError(path, 0);
      await waitBeforeRetry();
      continue;
    }
    if (!response.ok) {
      if (!isRetryableStatus(response.status) || attempt === REQUEST_ATTEMPTS) {
        throw new YitoApiError(path, response.status);
      }
      await waitBeforeRetry();
      continue;
    }
    try {
      return await response.json();
    } catch {
      throw new YitoApiError(path, response.status);
    }
  }
  throw new YitoApiError(path, 0);
}

function isRetryableStatus(status) {
  return status === 408 || status === 409 || status === 425 || status === 429 || status >= 500;
}

async function waitBeforeRetry() {
  await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
}

function requireAppKey(value) {
  const appKey = String(value || "").trim();
  if (!APP_KEY_PATTERN.test(appKey)) throw new YitoConfigurationError();
  return appKey;
}
