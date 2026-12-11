import { canonicalTerm, shouldInclude } from "../../src/lib/terms.js";
import { scoreFor } from "../../src/trends/google-trends.js";

// This provider silently turns unsupported URL windows into 12m. Never send
// short windows or 'all', and verify the returned range before ingesting it.
const RANGES = { "now 7-d": "7d", "today 1-m": "30d", "today 3-m": "90d", "today 12-m": "12m", "today 5-y": "5y" };
export const supportsFallback = (window) => Boolean(RANGES[window]);

export function parseProviderQueries(payload, window) {
  const range = RANGES[window];
  if (!range || payload?.data?.range !== range) throw new Error(`provider range mismatch for ${window}: ${payload?.data?.range || "missing"}`);
  const related = payload.data.related;
  if (!related || !Array.isArray(related.top) || !Array.isArray(related.rising)) throw new Error(`provider related queries missing for ${window}`);
  const timestamp = Number(related.fetchedAt || payload.data.fetchedAt) * 1000;
  if (!Number.isFinite(timestamp) || timestamp <= 0 || timestamp > Date.now() + 60_000) throw new Error(`provider observation time invalid for ${window}`);
  const result = { observedAt: new Date(timestamp).toISOString(), source: `webcafe-${payload.data.source === "cache" ? "cache" : "live"}` };
  for (const kind of ["top", "rising"]) result[kind] = related[kind].map((row) => {
    const term = canonicalTerm(row.query);
    const raw = row.breakout ? "Breakout" : row.value;
    return { term, score: scoreFor(raw, kind), kind };
  }).filter((row) => shouldInclude(row.term));
  return result;
}

export async function fetchProviderQueries(window, { token, budget, request = fetch } = {}) {
  if (!token) throw new Error("WEBCAFE_TOKEN missing for Trends fallback");
  if (!supportsFallback(window)) throw new Error(`provider does not support ${window}`);
  if (!budget || budget.remaining < 8) throw new Error("Trends fallback credit budget reached");
  // Reserve the documented worst case before the call. A timeout consumes its
  // reservation, so retries can never silently exceed the configured allowance.
  budget.remaining -= 8;
  const response = await request("https://seo.web.cafe/api/v1/google_trends", {
    method: "POST", headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ keyword: "tier list", range: RANGES[window], related: true }),
    signal: AbortSignal.timeout(70_000),
  });
  if (!response.ok) throw new Error(`Trends fallback HTTP ${response.status}`);
  const payload = await response.json();
  const charged = Number(payload.credits?.charged);
  if (!Number.isInteger(charged) || charged < 0 || charged > 8) {
    budget.remaining = 0;
    throw new Error("Trends fallback returned an unexpected credit charge; further calls stopped");
  }
  budget.remaining += 8 - charged;
  if (payload.ok !== true) throw new Error("Trends fallback did not return a successful result");
  return { ...parseProviderQueries(payload, window), providerCredits: charged };
}
