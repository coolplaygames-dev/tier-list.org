// The shelf.
//
// Amounts here are display copy only. The gateway holds the real price for
// every SKU, the browser never sends a number, and a request for a SKU that is
// not in this list is refused before it reaches the gateway — so this file
// decides what can be bought, while the gateway decides what it costs.
//
// `mode` is the promise the page makes:
//   free     — no account, no charge
//   instant  — pays now, unlocked in the browser in seconds, nothing to deliver
// Custom "request a package" tiers were removed on 2026-11-04. Nothing on the
// shelf is quoted, briefed or invoiced by a person.

export const PLANS = Object.freeze([
  Object.freeze({
    id: "free",
    mode: "free",
    sku: null,
    name: "Free",
    priceCents: 0,
    popular: false,
    defaultSelected: false,
    durationDays: null,
    tagline: "Everything you need to build and share a board.",
    features: [
      "Unlimited boards and drag-and-drop ranking",
      "Upload your own images; starter art on every board",
      "Share link, embed code and 1400 px PNG export",
      "A small site credit sits at the foot of the export",
    ],
    cta: "Open the maker",
    href: "/tier-list-maker",
  }),
  Object.freeze({
    id: "hd_export_pack",
    mode: "instant",
    sku: "hd_export_pack",
    name: "HD Export Pack",
    priceCents: 1900,
    popular: false,
    defaultSelected: false,
    durationDays: 30,
    tagline: "30-day pass for watermark-free 4K exports and custom templates.",
    features: [
      "3850 px 4K PNG & print-ready PDF exports for 30 days",
      "Transparent background for slides and overlays",
      "No credit line, no watermark",
      "Custom tier templates and palette presets",
      "One-time payment — never auto-renews",
    ],
    cta: "Get 30-Day HD Pack",
    note: "Instant 30-day browser unlock the moment the card clears.",
  }),
  Object.freeze({
    id: "creator_lifetime",
    mode: "instant",
    sku: "creator_lifetime",
    name: "Creator Lifetime",
    priceCents: 4900,
    popular: true,
    defaultSelected: true,
    durationDays: null,
    tagline: "Unlimited 4K exports, custom branding and cloud save forever.",
    features: [
      "Unlimited 3850 px 4K PNG/PDF exports forever",
      "Transparent background & custom brand header",
      "No credit line, no watermark",
      "Cloud board save & cross-device receipt re-unlock",
      "One-time lifetime payment — no subscription",
    ],
    cta: "Unlock Creator Lifetime",
    note: "Most popular — lifetime unlock delivered in seconds.",
  }),
  Object.freeze({
    id: "team_lifetime",
    mode: "instant",
    sku: "team_lifetime",
    name: "Team / Streamer Studio",
    priceCents: 14900,
    popular: false,
    defaultSelected: false,
    durationDays: null,
    tagline: "Commercial stream overlays, multi-seat access and live voting pack.",
    features: [
      "Everything in Creator Lifetime, forever",
      "Commercial stream, broadcast & YouTube overlay pack",
      "Multi-seat studio access via shared receipt link",
      "Live audience voting & co-ranking studio boards",
      "One-time studio payment — no recurring fee",
    ],
    cta: "Unlock Studio Pack",
    note: "Lifetime commercial & multi-seat unlock for teams and streamers.",
  }),
]);

// Retired SKUs remain valid in server-side fulfillment and cookie verification
// so historical buyers and in-flight checkouts continue working without drift.
export const LEGACY_PAID_SKUS = Object.freeze({
  "pro-export": Object.freeze({
    sku: "pro-export",
    entitlement: "pro-export",
    durationDays: null,
  }),
  pro_export_monthly: Object.freeze({
    sku: "pro_export_monthly",
    entitlement: "pro-export",
    durationDays: null,
  }),
});

export const SELF_SERVE_SKUS = Object.freeze(
  PLANS.filter((plan) => plan.mode === "instant").map((plan) => plan.sku),
);

export function planBySku(sku) {
  const value = String(sku || "");
  return PLANS.find((plan) => plan.sku && plan.sku === value) || null;
}

export function instantPlan(sku) {
  const plan = planBySku(sku);
  return plan && plan.mode === "instant" ? plan : null;
}

export function defaultInstantPlan() {
  return (
    PLANS.find((plan) => plan.mode === "instant" && plan.popular) ||
    PLANS.find((plan) => plan.mode === "instant") ||
    null
  );
}

export function recognizedPaidSku(sku) {
  const value = String(sku || "");
  return Boolean(instantPlan(value) || LEGACY_PAID_SKUS[value]);
}

// What the money buys, as opposed to what the page says. Both current public
// SKUs and retired SKUs map cleanly to their entitlement key.
export function entitlementForSku(sku) {
  const value = String(sku || "");
  if (instantPlan(value)) return "pro-export";
  return LEGACY_PAID_SKUS[value]?.entitlement || null;
}

export function quotePlan(id) {
  const plan = PLANS.find((entry) => entry.id === String(id || ""));
  return plan && plan.mode === "quote" ? plan : null;
}

// Cents in, dollars out. Whole amounts drop the ".00" because a price list is
// read at a glance; anything with cents keeps them, so a future $9.99 cannot
// silently render as $10.
export function formatUsd(cents) {
  const value = (Number(cents) || 0) / 100;
  const whole = Number.isInteger(value);
  return `$${value.toLocaleString("en-US", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}
