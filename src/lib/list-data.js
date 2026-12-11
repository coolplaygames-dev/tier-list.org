import { TIERS } from "../data/keywords.js";

const MAX_ROWS = 12;
// A cap protects the save endpoint from an unbounded body, not from a real
// roster. The 2026-11-01 pass published boards of 417 villagers and 706 heroes,
// and a 240 cap silently dropped everything past the cap on the first save.
// 1200 clears the largest board with room for hand-added items; the 64 KB body
// limit on /api/lists is what actually bounds the request.
export const MAX_ITEMS = 1200;
const MAX_NAME = 80;
const ROW_COLORS = new Set(["s", "a", "b", "c", "d", "f", "none"]);

export function normaliseListData(input) {
  const rowsInput = Array.isArray(input?.rows) ? input.rows : [];
  const poolInput = Array.isArray(input?.pool) ? input.pool : [];
  const rows = [];
  let total = 0;
  for (const row of rowsInput.slice(0, MAX_ROWS)) {
    const label = clean(row?.label, 24) || "New";
    const color = normaliseRowColor(row?.color);
    const items = [];
    for (const item of Array.isArray(row?.items) ? row.items : []) {
      const name = clean(item?.name, MAX_NAME);
      if (!name) continue;
      items.push(withImage({ name }, item?.image));
      total += 1;
      if (total >= MAX_ITEMS) break;
    }
    rows.push(color ? { label, color, items } : { label, items });
    if (total >= MAX_ITEMS) break;
  }
  const pool = [];
  for (const item of poolInput) {
    if (total >= MAX_ITEMS) break;
    const name = clean(item?.name, MAX_NAME);
    if (!name) continue;
    pool.push(withImage({ name }, item?.image));
    total += 1;
  }
  if (!rows.length) rows.push(...TIERS.map((tier) => ({ label: tier, items: [] })));
  return { rows, pool };
}

export function normaliseRowColor(value) {
  const color = String(value || "").toLowerCase();
  return ROW_COLORS.has(color) ? color : "";
}

function withImage(item, value) {
  const image = String(value || "").trim();
  // Only objects served by this Worker are accepted. A saved list must not be
  // able to point the public share page at an arbitrary third-party URL.
  if (/^\/api\/images\/u_[A-Za-z0-9_-]+\.(?:jpg|png|webp|gif)$/.test(image)) {
    return { ...item, image };
  }
  return item;
}

function clean(value, max) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function listTitle(value) {
  const title = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 90);
  return title || "Untitled tier list";
}
