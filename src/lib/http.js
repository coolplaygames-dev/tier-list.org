// Response and request plumbing shared by the page renderer and the API.

const NO_STORE = "no-store";

export function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": NO_STORE,
      "x-content-type-options": "nosniff",
      ...headers,
    },
  });
}

export function text(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8", ...headers },
  });
}

export function xml(body, status = 200, headers = {}) {
  return new Response(body, {
    status,
    headers: { "content-type": "application/xml; charset=utf-8", ...headers },
  });
}

export function redirect(location, status = 302) {
  return new Response(null, { status, headers: { location } });
}

export function readCookie(header, name) {
  if (!header) return null;
  for (const part of String(header).split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    const key = part.slice(0, separator).trim();
    if (key === name) {
      try { return decodeURIComponent(part.slice(separator + 1).trim()); }
      catch { return null; }
    }
  }
  return null;
}

export async function readJson(request, { limit = 64 * 1024 } = {}) {
  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/json")) {
    const error = new Error("content-type must be application/json");
    error.status = 415;
    throw error;
  }
  const raw = new TextDecoder().decode(await readBytes(request, limit));
  try {
    return JSON.parse(raw);
  } catch {
    const error = new Error("invalid JSON body");
    error.status = 400;
    throw error;
  }
}

// Enforce bytes while reading, including chunked requests without a length.
// Reading arrayBuffer()/text() first permits a large allocation before refusal.
export async function readBytes(request, limit) {
  const tooLarge = () => Object.assign(new Error("request body too large"), { status: 413 });
  if (Number(request.headers.get("content-length")) > limit) throw tooLarge();
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) { await reader.cancel(); throw tooLarge(); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const result = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { result.set(chunk, offset); offset += chunk.byteLength; }
  return result;
}

export function clientIp(request) {
  return (
    request.headers.get("cf-connecting-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "0.0.0.0"
  );
}

// A browser form post is same-origin. Rejecting everything else also covers the
// case where a cookie was sent from an unrelated page. Local dev and the
// workers.dev preview are served from a different origin than SITE_ORIGIN, so
// they compare against the request's own origin; production stays strict.
export function sameOrigin(request, site) {
  const requestUrl = new URL(request.url);
  const host = requestUrl.hostname;
  const flexible =
    host === "localhost" ||
    host === "127.0.0.1" ||
    host === "::1" ||
    host.endsWith(".workers.dev");
  const expected = flexible ? requestUrl.origin : site.origin;
  const origin = request.headers.get("origin");
  // `wrangler dev` rewrites the request host and Origin to the configured
  // custom domain, even with routes removed. That makes a local browser form
  // look cross-origin. Relax only when SITE_ORIGIN is itself local.
  const devSite =
    site.origin.startsWith("http://localhost") || site.origin.startsWith("http://127.0.0.1");
  if (origin) {
    if (origin === expected) return true;
    return devSite && (origin === "http://tier-list.org" || origin === "https://tier-list.org");
  }
  const referer = request.headers.get("referer");
  if (!referer) return false;
  try {
    return new URL(referer).origin === expected;
  } catch {
    return false;
  }
}

export function securityHeaders(nonce, { payments = false, analyticsOrigin = "" } = {}) {
  // The payment sheet is the one place that loads third-party script. Its hosts
  // are listed only on the pages that render it: a board page has no reason to
  // trust a checkout script, and a policy that is wide everywhere is a policy
  // nobody can reason about.
  const payScripts = (payments ? " https://pay.yito.ai https://js.stripe.com" : "") + (analyticsOrigin ? ` ${analyticsOrigin}` : "");
  const payConnect = payments
    ? " https://pay.yito.ai https://api.stripe.com https://checkout.stripe.com https://r.stripe.com"
    : "";
  const payFrames = payments
    ? " https://js.stripe.com https://hooks.stripe.com https://checkout.stripe.com https://pay.yito.ai"
    : "";
  const payImages = payments ? " https://pay.yito.ai https://*.stripe.com" : "";
  return {
    "content-security-policy": [
      "default-src 'self'",
      `script-src 'self' 'nonce-${nonce}' https://pvuv.liangchenmei.com https:// https://www.googletagmanager.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.googlesyndication.com${payScripts}`,
      // The checkout sheet injects its own <style> inside a shadow root, and a
      // shadow root cannot carry this page's nonce. `'unsafe-inline'` is the
      // only thing that admits it — and a nonce in the same directive makes the
      // browser ignore `'unsafe-inline'` entirely, which is how the sheet
      // arrived unstyled the first time this shipped. So the two pages that
      // take money drop the nonce and keep `'unsafe-inline'`; every other page
      // keeps the nonce and drops it. Scripts stay nonce-gated everywhere, so
      // an injected style rule still cannot execute code.
      payments
        ? "style-src 'self' 'unsafe-inline' https://pay.yito.ai"
        : `style-src 'self' 'nonce-${nonce}'`,
      // AdSense positions its own slot with a style attribute ("display:none"
      // while it measures). Nonces cannot cover attributes, so without this the
      // browser blocks the attribute and logs a CSP error on every board page.
      // This relaxes style attributes only; <style> blocks stay nonce-gated.
      "style-src-attr 'unsafe-inline'",
      `img-src 'self' data: blob: https://*.google.com https://*.google-analytics.com https://www.googletagmanager.com https://*.googlesyndication.com https://*.adtrafficquality.google${payImages}`,
      "font-src 'self'",
      // GA4 is loaded through a Google Tag Manager container, and that container
      // sends its own `td` beacon back to www.googletagmanager.com as well as to
      // Google Analytics. Listing only the analytics hosts blocks the container's
      // own ping, which shows up as a CSP console error on an otherwise clean
      // page and quietly costs measurement.
      `connect-src 'self' https://in-pvuv.liangchenmei.com https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.google.com https:// https://*.googlesyndication.com https://*.adtrafficquality.google${payConnect}${analyticsOrigin ? ` ${analyticsOrigin}` : ""}`,
      "media-src 'self' blob:",
      // AdSense frames two more origins that the slot itself never shows: an
      // ad-traffic-quality runner and a reCAPTCHA check. Neither renders user
      // content, and blocking them is how a publisher accidentally tells Google
      // its invalid-traffic signal was tampered with — the frames are how that
      // signal arrives. They are allowed by name, not by wildcard.
      `frame-src https://googleads.g.doubleclick.net https://tpc.googlesyndication.com https://*.googlesyndication.com https://*.adtrafficquality.google https://www.google.com${payFrames}`,
      "object-src 'none'",
      "base-uri 'none'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
    "x-frame-options": "DENY",
    "permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
  };
}

export function randomNonce() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return btoa(String.fromCharCode(...bytes)).replace(/=+$/, "");
}
