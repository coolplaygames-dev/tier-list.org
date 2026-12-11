/* Only named product actions and non-personal properties leave this page. */
(() => {
  "use strict";
  const allowed = new Set(["view_board", "start_maker", "first_item_ranked", "maker_open", "maker_activate", "image_upload", "png_export", "list_save", "list_update", "list_share", "remix", "cta_click", "help_open", "help_answer", "pricing_view", "sign_up", "login", "next_step", "pro_nudge_shown", "pro_nudge_click", "agreement_view", "hot_take_copy", "blind_rank_start", "blind_rank_complete", "blind_rank_export", "blind_rank_copy", "duel_land", "duel_share", "duel_story_export"]);
  const propertyNames = new Set(["slug", "label", "count", "pro", "format", "topic", "arm", "channel"]);
  const aliases = { png_export: "export_png", list_share: "share_board" };
  const identity = () => globalThis.crypto?.randomUUID?.() || `event_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const context = (() => {
    try {
      const existing = JSON.parse(sessionStorage.getItem("tl:analytics-context") || "null");
      if (existing?.sessionId) return existing;
    } catch { /* Storage is optional. */ }
    const path = /^\/(?:tier-list(?:s|-maker)?|templates|blog|pricing|blind-rank)(?:\/|$)/.test(location.pathname) ? location.pathname : "/";
    let source = "direct";
    try {
      const ref = typeof document !== "undefined" && document.referrer ? new URL(document.referrer) : null;
      if (ref && ref.origin !== location.origin) source = /(^|\.)google\./.test(ref.hostname) ? "google" : /(^|\.)bing\.com$/.test(ref.hostname) ? "bing" : /(^|\.)(reddit|facebook|twitter|x|youtube)\.com$/.test(ref.hostname) ? "social" : "referral";
      if (new URLSearchParams(location.search || "").has("utm_source")) source = "campaign";
    } catch { /* Unparseable referrers have no attribution. */ }
    const value = { sessionId: identity(), landingPage: path, source, device: typeof window.matchMedia === "function" && window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop" };
    try { sessionStorage.setItem("tl:analytics-context", JSON.stringify(value)); } catch { /* No persistent identity. */ }
    return value;
  })();

  function track(name, properties = {}, { server = true } = {}) {
    if (!allowed.has(name)) return;
    const props = Object.fromEntries(Object.entries(properties).filter(([key, value]) =>
      propertyNames.has(key) && ["string", "number", "boolean"].includes(typeof value)
    ).map(([key, value]) => [key, typeof value === "string" ? value.slice(0, 80) : value]));
    if (typeof window.gtag === "function") window.gtag("event", name, props);
    // The self-hosted tracker treats all custom events as interactions and
    // lacks the newer interactive:false option. Keep view impressions in
    // GA4/D1 without letting them artificially reduce Plausible bounce rate.
    const passive = name === "maker_open" || name === "pricing_view" || name === "view_board" || name === "pro_nudge_shown" || name === "agreement_view";
    if (!passive && typeof window.plausible === "function") window.plausible(name, { props });
    if (typeof window.pvuv === "function") { try { window.pvuv("event", name, props); } catch {} }
    if (!server) return;
    fetch("/api/events", {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: aliases[name] || name, path: location.pathname, props, eventId: identity(), context }), keepalive: true,
    }).then((response) => {
      if (!response.ok) console.warn(`analytics_event_failed: ${name} HTTP ${response.status}`);
    }).catch(() => console.warn(`analytics_event_unavailable: ${name}`));
  }

  window.TierAnalytics = Object.freeze({ track, context: () => ({ ...context }) });
  if (/^\/(?:tier-list\/[^/]+|tier-list-maker)?$/.test(location.pathname)) track("view_board");
  if (location.pathname === "/pricing") track("pricing_view");
  // The sign-in endpoint owns D1 auth counts. Send only the event name to GA/Plausible.
  try {
    const event = sessionStorage.getItem("tl:auth-event");
    if (event && (typeof window.gtag === "function" || typeof window.plausible === "function")) {
      sessionStorage.removeItem("tl:auth-event");
      if (event === "sign_up" || event === "login") track(event, {}, { server: false });
    }
  } catch { /* Storage is optional; a blocked store must not prevent sign-in. */ }
})();
