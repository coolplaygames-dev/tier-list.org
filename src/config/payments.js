// One place decides whether the site can take money.
//
// The amount is not in this repository. The shared gateway holds the price for
// every SKU and the code only knows the SKU name, so changing what something
// costs never becomes a code change and a stale constant can never charge the
// old amount. When the app key is missing the checkout endpoint answers 503 and
// every other page behaves exactly as it does today — an external dependency
// that is not configured must degrade, not half-work.

import { hasCheckoutCredentials } from "../payments/yito.js";

function clean(value) {
  return String(value == null ? "" : value).trim();
}

export function readPaymentConfig(env = {}) {
  const appKey = clean(env.YITO_PAY_APP_KEY);
  const callbackSecret = clean(env.YITO_PAY_CALLBACK_SECRET);
  return Object.freeze({
    // The key opens a session; the callback secret is only needed to accept
    // money back, so it is checked separately at that endpoint.
    enabled: hasCheckoutCredentials({ YITO_PAY_APP_KEY: appKey }),
    appKey,
    callbackSecret,
  });
}
