#!/usr/bin/env node
// Local collector; schedules are installed by scripts/growth/schedule.py.
// Only curated, sourced rosters can become public. Trends never writes rankings.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { WINDOWS } from "../src/trends/google-trends.js";
import { collectWindow, retryTrends } from "./growth/collect-trends.mjs";
import { fetchProviderQueries, supportsFallback } from "./growth/webcafe-trends.mjs";

const args = parseArgs(process.argv.slice(2));
const windows = args.window ? [args.window] : WINDOWS;
for (const window of windows) {
  if (!WINDOWS.includes(window)) throw new Error(`unknown Trends window: ${window}`);
}
const dryRun = Boolean(args["dry-run"]);
const token = process.env.INGEST_TOKEN || readToken();
if (!token && !dryRun) throw new Error("missing INGEST_TOKEN");
const endpoint = args.url || process.env.INGEST_URL || "https://tier-list.org/api/admin/ingest";
const target = new URL(endpoint);
if (target.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(target.hostname)) {
  throw new Error("INGEST_URL must use HTTPS outside local development");
}
const runAt = new Date().toISOString();
const root = fileURLToPath(new URL("..", import.meta.url));
const output = args["output-dir"] || join(root, "artifacts", "growth", runAt.replace(/[:.]/g, "-"), "trends");
mkdirSync(output, { recursive: true });
const reports = [];
const budget = { remaining: 32 };
for (const window of windows) {
  const report = await collectWindow(window, { fetchQueries: fetchWithFallback, deliver, dryRun });
  reports.push(report);
  writeFileSync(join(output, `${window.replace(/\s+/g, "-")}.json`), JSON.stringify(report, null, 2));
  console.log(`${window}: ${report.status}; ${report.fetched} candidates${report.error ? " — " + report.error : ""}`);
  await new Promise((resolve) => setTimeout(resolve, 1200));
}
const summary = {
  runAt, finishedAt: new Date().toISOString(), dryRun,
  status: reports.every((report) => report.status === "ok") ? "ok" : "degraded",
  successful: reports.filter((report) => report.status === "ok").length,
  providerCreditsReservedOrCharged: 32 - budget.remaining,
  windows: reports.map(({ items, ...report }) => report),
};
writeFileSync(join(output, "summary.json"), JSON.stringify(summary, null, 2));
console.log(`${summary.successful}/${windows.length} windows refreshed; ${dryRun ? "dry run, nothing posted" : "receipts checked"}`);
if (summary.status !== "ok") process.exitCode = 1;

async function fetchWithFallback(window) {
  try { return await retryTrends(window); }
  catch (error) {
    if (!process.env.WEBCAFE_TOKEN || !supportsFallback(window)) throw error;
    console.warn(`${window}: direct source failed; trying the matching provider window`);
    return fetchProviderQueries(window, { token: process.env.WEBCAFE_TOKEN, budget });
  }
}

async function deliver(report) {
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
    body: JSON.stringify({ ...report, source: report.source || "local-growth-refresh" }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) throw new Error(`ingest HTTP ${response.status}`);
  return response.json();
}

function readToken() {
  const file = join(homedir(), ".config", "tier-list-org", "ingest.env");
  try {
    return readFileSync(file, "utf8").match(/^INGEST_TOKEN=(.+)$/m)?.[1]?.trim() || "";
  } catch (error) {
    if (error.code === "ENOENT") return "";
    throw new Error("cannot read the project ingest configuration");
  }
}

function parseArgs(argv) {
  const parsed = {};
  const values = new Set(["--window", "--url", "--output-dir"]);
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === "--dry-run") parsed["dry-run"] = true;
    else if (values.has(flag) && argv[index + 1] && !argv[index + 1].startsWith("--")) parsed[flag.slice(2)] = argv[++index];
    else throw new Error(`unknown or incomplete argument: ${flag}`);
  }
  return parsed;
}
