const PROPERTY_NAMES = new Set(["slug", "label", "count", "pro", "format", "topic"]);

/** @param {unknown} input */
export function eventProperties(input) {
  if (!input || typeof input !== "object" || Array.isArray(input)) return {};
  return Object.fromEntries(Object.entries(input).filter(([key, value]) =>
    PROPERTY_NAMES.has(key) && (
      typeof value === "boolean" ||
      (typeof value === "number" && Number.isFinite(value)) ||
      (typeof value === "string" && !value.includes("@") && !/https?:\/\//i.test(value))
    )
  ).map(([key, value]) => [key, typeof value === "string" ? value.slice(0, 80) : value]));
}

/** @param {unknown} input */
export function eventPath(input) {
  if (typeof input !== "string" || !input.startsWith("/") || input.startsWith("//")) return null;
  const path = input.split(/[?#]/, 1)[0].slice(0, 160);
  if (/^\/(t|embed|order|d|api)(\/|$)/.test(path)) return null;
  return /^\/[a-z0-9/_-]*$/i.test(path) ? path : null;
}

/** @param {unknown} input */
export function eventIdentity(input) {
  return typeof input === "string" && /^[a-zA-Z0-9_-]{16,80}$/.test(input) ? input : null;
}

/** @param {unknown} input */
export function eventContext(input) {
  const value = input && typeof input === "object" ? /** @type {Record<string,unknown>} */ (input) : {};
  return {
    sessionId: eventIdentity(value.sessionId),
    landingPage: eventPath(value.landingPage),
    device: ["mobile", "desktop", "tablet"].includes(String(value.device)) ? String(value.device) : "unknown",
    source: ["google", "bing", "social", "referral", "direct", "campaign"].includes(String(value.source)) ? String(value.source) : "unknown",
  };
}
