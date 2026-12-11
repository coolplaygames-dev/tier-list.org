import { fetchRelatedQueries } from "../../src/trends/google-trends.js";

export function mergeQueries({ top, rising }) {
  const queries = new Map();
  for (const row of [...top, ...rising]) {
    if (!queries.has(row.term) || row.score > queries.get(row.term).score) {
      queries.set(row.term, { term: row.term, score: row.score, kind: row.kind });
    }
  }
  return [...queries.values()].sort((left, right) => right.score - left.score);
}

export async function collectWindow(window, { fetchQueries = fetchRelatedQueries, deliver, dryRun = false, now = () => new Date().toISOString() } = {}) {
  const observedAt = now();
  let queries;
  let observations;
  try {
    observations = await fetchQueries(window);
    queries = mergeQueries(observations);
  } catch (error) {
    const report = { window, observedAt, status: "error", error: String(error.message).slice(0, 200), fetched: 0 };
    if (!dryRun) {
      try { await deliver(report); }
      catch (deliveryError) { report.deliveryError = deliveryError.message; }
    }
    return report;
  }
  const report = { window, collectedAt: observedAt, observedAt: observations.observedAt || observedAt, source: observations.source || "google-trends", providerCredits: observations.providerCredits || 0, status: queries.length ? "ok" : "empty", fetched: queries.length, items: queries };
  if (dryRun) return report;
  try {
    const receipt = await deliver(report);
    if (!receipt || receipt.ok !== true) throw new Error("ingest did not acknowledge the observations");
    report.receipt = receipt;
  } catch (error) {
    report.status = "delivery_failed";
    report.error = String(error.message).slice(0, 200);
  }
  return report;
}

export async function retryTrends(window, { fetchQueries = fetchRelatedQueries, pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms)), attempts = 3 } = {}) {
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try { return await fetchQueries(window); }
    catch (error) {
      if (attempt === attempts || !/429|timeout|timed out|fetch failed|5\d\d/i.test(error.message)) throw error;
      await pause(attempt * 8000);
    }
  }
}
