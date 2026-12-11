// Small, boring validators. They return a value or throw an HttpError-shaped
// object, so the API layer does not repeat the same branches.

import { MAX_ITEMS } from "./list-data.js";

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function requireDb(env) {
  if (!env?.DB) {
    const error = new Error("database binding is not configured");
    error.status = 503;
    throw error;
  }
  return env.DB;
}

export function email(value) {
  const normalised = String(value || "").trim().toLowerCase();
  if (normalised.length > 254 || !EMAIL.test(normalised)) {
    const error = new Error("enter a valid email address");
    error.status = 400;
    throw error;
  }
  return normalised;
}

export function text(value, { min = 1, max = 200, field = "value" } = {}) {
  const result = String(value ?? "").trim();
  if (result.length < min || result.length > max) {
    const error = new Error(`${field} must be ${min}-${max} characters`);
    error.status = 400;
    throw error;
  }
  return result;
}

export function slug(value) {
  const result = String(value || "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  if (!result || !SLUG.test(result)) {
    const error = new Error("invalid slug");
    error.status = 400;
    throw error;
  }
  return result;
}

export function int(value, { min = 0, max = 1_000_000, fallback = 0 } = {}) {
  const parsed = Number.parseInt(String(value ?? ""), 10);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(max, Math.max(min, parsed));
}

export function safeNext(value, origin) {
  const raw = String(value || "").trim();
  if (!raw.startsWith("/") || raw.startsWith("//") || raw.includes("\\")) return "/";
  try {
    const url = new URL(raw, origin);
    if (url.origin !== origin) return "/";
    return `${url.pathname}${url.search}`;
  } catch {
    return "/";
  }
}

export function tier(value) {
  const normalised = String(value || "").trim().toUpperCase();
  if (!["S", "A", "B", "C", "D", "F"].includes(normalised)) {
    const error = new Error("invalid tier");
    error.status = 400;
    throw error;
  }
  return normalised;
}

const ITEM_TIERS = new Set(["S", "A", "B", "C", "D", "F"]);

export function parseItems(raw) {
  if (!raw) return [];
  const values = Array.isArray(raw)
    ? raw
    : String(raw)
        .split(/\n/)
        .map((value) => value.trim());
  const seen = new Set();
  const items = [];
  for (const value of values) {
    if (!value) continue;
    if (typeof value === "object") {
      const name = String(value.name || "").trim().replace(/\s+/g, " ").slice(0, 80);
      if (!name || seen.has(name.toLowerCase())) continue;
      seen.add(name.toLowerCase());
      const tier = String(value.starter || "").toUpperCase();
      items.push(ITEM_TIERS.has(tier) ? { name, starter: tier } : { name });
      if (items.length >= MAX_ITEMS) break;
      continue;
    }
    const [rawName, rawTier] = String(value).split("|");
    const name = rawName.trim().replace(/\s+/g, " ").slice(0, 80);
    if (!name || seen.has(name.toLowerCase())) continue;
    seen.add(name.toLowerCase());
    const tier = String(rawTier || "").trim().toUpperCase();
    items.push(ITEM_TIERS.has(tier) ? { name, starter: tier } : { name });
    if (items.length >= MAX_ITEMS) break;
  }
  return items;
}
