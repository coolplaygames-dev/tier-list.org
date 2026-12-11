// Google Trends has no public API. The explore + widgetdata pair is what the
// chart itself calls, and it needs an NID cookie from a warm-up request. This
// module is shared by the Worker's optional direct run and the local collector
// so both parse the same payload and assign the same score.

import { canonicalTerm, shouldInclude } from "../lib/terms.js";

export const WINDOWS = ["now 1-H", "now 4-H", "now 1-d", "now 7-d", "today 1-m", "today 3-m", "today 12-m", "today 5-y", "all"];

export const WINDOW_LABELS = {
  "now 1-H": "Past hour",
  "now 4-H": "Past 4 hours",
  "now 1-d": "Past day",
  "now 7-d": "Past 7 days",
  "today 1-m": "Past 30 days",
  "today 3-m": "Past 90 days",
  "today 12-m": "Past 12 months",
  "today 5-y": "Past 5 years",
  all: "Since 2004",
};

const USER_AGENT =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export function parseWidgetPayload(text) {
  const start = String(text || "").indexOf("{");
  if (start < 0) throw new Error("Trends payload is not JSON");
  let data;
  try {
    data = JSON.parse(text.slice(start));
  } catch {
    throw new Error("Trends payload contains invalid JSON");
  }
  const lists = data?.default?.rankedList;
  if (!Array.isArray(lists)) throw new Error("Trends payload is missing rankedList");
  return {
    top: normaliseRanked(lists[0]?.rankedKeyword || [], "top"),
    rising: normaliseRanked(lists[1]?.rankedKeyword || [], "rising"),
  };
}

function normaliseRanked(rows, kind) {
  return rows
    .map((row) => {
      const term = canonicalTerm(row?.query);
      if (!shouldInclude(term)) return null;
      const raw = row?.formattedValue ?? row?.value ?? "";
      return {
        term,
        score: scoreFor(raw, kind),
        raw: String(raw),
        kind,
      };
    })
    .filter(Boolean);
}

export function scoreFor(raw, kind) {
  if (kind === "top") {
    const value = Number(String(raw).replace(/,/g, ""));
    return Number.isFinite(value) ? Math.max(0, Math.min(100, Math.round(value))) : 30;
  }
  const text = String(raw).toLowerCase();
  if (text.includes("breakout")) return 90;
  const percent = Number(text.replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(percent)) return 40;
  if (percent >= 1000) return 88;
  if (percent >= 500) return 78;
  if (percent >= 200) return 68;
  if (percent >= 100) return 58;
  if (percent >= 50) return 48;
  return Math.max(20, Math.min(46, Math.round(28 + percent / 8)));
}

export async function fetchRelatedQueries(window, { geo = "", timeoutMs = 20_000 } = {}) {
  const cookie = await warmUp(timeoutMs);
  const request = {
    comparisonItem: [{ keyword: "tier list", geo, time: window }],
    category: 0,
    property: "",
  };
  const exploreUrl =
    "https://trends.google.com/trends/api/explore?hl=en-US&tz=0&req=" +
    encodeURIComponent(JSON.stringify(request));
  const explore = await fetchJson(exploreUrl, cookie, timeoutMs);
  const widget = explore?.widgets?.find((entry) => entry.id === "RELATED_QUERIES");
  if (!widget) {
    throw new Error("related-queries widget missing");
  }
  const widgetUrl =
    "https://trends.google.com/trends/api/widgetdata/relatedsearches?hl=en-US&tz=0&req=" +
    encodeURIComponent(JSON.stringify(widget.request)) +
    "&token=" +
    encodeURIComponent(widget.token);
  const text = await fetchText(widgetUrl, cookie, timeoutMs);
  return parseWidgetPayload(text);
}

export async function collectAllWindows({ geo = "", timeoutMs = 25_000 } = {}) {
  const results = [];
  for (const window of WINDOWS) {
    try {
      const parsed = await fetchRelatedQueries(window, { geo, timeoutMs });
      results.push({ window, ok: true, ...parsed });
      // Trends throttles aggressively. A small gap is cheaper than a retry storm.
      await sleep(1200);
    } catch (error) {
      results.push({ window, ok: false, error: String(error?.message || error), top: [], rising: [] });
    }
  }
  return results;
}

async function warmUp(timeoutMs) {
  const response = await fetch(
    `https://trends.google.com/trends/explore?q=${encodeURIComponent("tier list")}&date=now%207-d`,
    {
      headers: { "user-agent": USER_AGENT, "accept-language": "en-US,en;q=0.9" },
      signal: AbortSignal.timeout(timeoutMs),
    },
  );
  const raw = response.headers.get("set-cookie") || "";
  const nid = raw
    .split(/,(?=[^;]+?=)/)
    .map((part) => part.split(";")[0].trim())
    .find((part) => part.startsWith("NID="));
  if (!nid) throw new Error(`trends warm-up returned ${response.status} without NID`);
  return nid;
}

async function fetchJson(url, cookie, timeoutMs) {
  const text = await fetchText(url, cookie, timeoutMs);
  return JSON.parse(text.slice(text.indexOf("{")));
}

async function fetchText(url, cookie, timeoutMs) {
  const response = await fetch(url, {
    headers: {
      "user-agent": USER_AGENT,
      "accept-language": "en-US,en;q=0.9",
      referer: "https://trends.google.com/trends/explore",
      cookie,
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) {
    throw new Error(`trends ${response.status}`);
  }
  return response.text();
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
