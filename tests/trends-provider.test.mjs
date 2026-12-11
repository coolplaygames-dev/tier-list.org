import test from "node:test";
import assert from "node:assert/strict";
import { parseProviderQueries, fetchProviderQueries, supportsFallback } from "../scripts/growth/webcafe-trends.mjs";

const payload = { ok: true, credits: { charged: 2 }, data: { range: "7d", source: "cache", related: { fetchedAt: 1793205621, top: [{ query: "manga tier list", value: 90 }], rising: [{ query: "pokemon survivor tier list", value: "Breakout", breakout: true }] } } };

test("fallback never relabels twelve-month data as a short window", () => {
  assert.equal(supportsFallback("now 1-H"), false);
  assert.throws(() => parseProviderQueries({ data: { range: "12m" } }, "now 1-H"), /range mismatch/);
  assert.throws(() => parseProviderQueries({ data: { range: "12m" } }, "now 7-d"), /range mismatch/);
  const parsed = parseProviderQueries(payload, "now 7-d");
  assert.equal(parsed.observedAt, new Date(1793205621 * 1000).toISOString());
  assert.equal(parsed.rising[0].score, 90);
  assert.equal(parsed.source, "webcafe-cache");
});

test("fallback reserves its budget before network access and reconciles cache charges", async () => {
  let calls = 0;
  const request = async () => { calls += 1; return Response.json(payload); };
  await assert.rejects(fetchProviderQueries("now 7-d", { token: "test-only", budget: { remaining: 7 }, request }), /budget/);
  assert.equal(calls, 0);
  const budget = { remaining: 8 };
  await fetchProviderQueries("now 7-d", { token: "test-only", budget, request });
  assert.equal(budget.remaining, 6);
  assert.equal(calls, 1);
});

test("unknown network outcome keeps its credit reservation", async () => {
  const budget = { remaining: 8 };
  await assert.rejects(fetchProviderQueries("now 7-d", { token: "test-only", budget, request: async () => { throw new Error("timeout"); } }), /timeout/);
  assert.equal(budget.remaining, 0);
});
