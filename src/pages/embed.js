import { escapeHtml } from "../ui/escape.js";
import { makerChip, rowTierClass } from "../ui/maker.js";
import { normaliseRowColor } from "../lib/list-data.js";

export function renderEmbed({ site, list }) {
  const data = parseData(list.data);
  const items = data.rows.reduce((sum, row) => sum + row.items.length, 0) + data.pool.length;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex,nofollow">
<title>${escapeHtml(list.title)} — embedded tier list</title>
<style>
:root{color-scheme:dark;--bg:#0a0b0f;--surface:#12141c;--surface-2:#171a23;--border:#262a36;--fg:#f3f5f9;--muted:#9aa3b4;--s:#ff5a5f;--a:#ff9f43;--b:#ffd93d;--c:#4cd97b;--d:#4aa8ff;--f:#8b93a7;--font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.5 var(--font);padding:16px}
.embed-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:0 0 12px}.embed-head h1{font-size:20px;margin:0;letter-spacing:-.02em;min-width:0;overflow-wrap:anywhere}.embed-head span{color:var(--muted);font-size:11px}
.board{display:grid;gap:4px;border:1px solid var(--border);border-radius:10px;overflow:hidden}.tier{display:grid;grid-template-columns:42px minmax(0,1fr);min-height:56px;background:var(--surface)}.tier-label{display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;min-width:0;overflow-wrap:anywhere;text-align:center;line-height:1.15;padding:3px;color:#0a0b0f;background:var(--tier)}.tier-items{display:flex;flex-wrap:wrap;gap:4px;padding:7px;align-content:flex-start}.item{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--border);border-radius:6px;padding:4px 7px;background:var(--surface-2);font-size:12px}.mono-badge{display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;border-radius:4px;background:var(--tier);color:#0a0b0f;font:700 10px ui-monospace,monospace}.t-s{--tier:var(--s)}.t-a{--tier:var(--a)}.t-b{--tier:var(--b)}.t-c{--tier:var(--c)}.t-d{--tier:var(--d)}.t-f{--tier:var(--f)}.t-none{--tier:var(--border)}.t-queue{background:var(--border);color:var(--fg);font-size:10px}.muted{color:var(--muted)}.embed-foot{margin:10px 0 0;color:var(--muted);font-size:11px}.embed-foot a{color:var(--accent);text-decoration:none}
@media(max-width:480px){body{padding:10px}.tier{grid-template-columns:36px minmax(0,1fr)}.tier-label{font-size:15px}.tier-label.t-queue{font-size:10px}}
</style>
</head>
<body>
<header class="embed-head"><h1>${escapeHtml(list.title)}</h1><span>${items} items · read-only</span></header>
<div class="board">
${data.rows.map(rowHtml).join("")}
${data.pool.length ? `<div class="tier"><div class="tier-label t-queue">Queue</div><div class="tier-items">${data.pool.map((item) => makerChip(item.name, null, { draggable: false, image: item.image })).join("")}</div></div>` : ""}
</div>
<p class="embed-foot">Embedded from <a href="${escapeHtml(site.origin)}/t/${escapeHtml(list.id)}" target="_blank" rel="noopener">${escapeHtml(site.name)}</a> · <a href="${escapeHtml(site.origin)}/tier-list-maker?remix=${escapeHtml(list.id)}" target="_blank" rel="noopener">Remix this board</a></p>
</body>
</html>`;
}

function rowHtml(row, index) {
  const label = String(row.label || "Tier");
  const tier = rowTierClass(row, index);
  return `<div class="tier"><div class="tier-label t-${tier}">${escapeHtml(label)}</div><div class="tier-items">${row.items.map((item) => makerChip(item.name, null, { draggable: false, image: item.image })).join("")}</div></div>`;
}

function parseData(raw) {
  try {
    const value = JSON.parse(raw);
    return {
      rows: Array.isArray(value.rows)
        ? value.rows.map((row) => {
            const color = normaliseRowColor(row?.color);
            return {
              label: String(row?.label || "Tier").slice(0, 24),
              ...(color ? { color } : {}),
              items: (Array.isArray(row?.items) ? row.items : []).map(normaliseItem),
            };
          })
        : [],
      pool: (Array.isArray(value.pool) ? value.pool : []).map(normaliseItem),
    };
  } catch {
    return { rows: [], pool: [] };
  }
}

function normaliseItem(item) {
  return {
    name: String(item?.name || "").slice(0, 80),
    image: /^\/api\/images\/u_[A-Za-z0-9_-]+\.(?:jpg|png|webp|gif)$/.test(String(item?.image || "")) ? item.image : null,
  };
}
