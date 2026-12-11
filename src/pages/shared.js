import { pageMeta } from "../seo/meta.js";
import { breadcrumbs, ctaBand } from "../ui/components.js";
import { escapeHtml } from "../ui/escape.js";
import { makerChip, rowTierClass } from "../ui/maker.js";
import { normaliseRowColor } from "../lib/list-data.js";
import { formatDate } from "./keyword.js";

export function renderShared({ site, list }) {
  const data = parseData(list.data);
  const meta = pageMeta({
    site,
    title: list.title,
    description: `A shared tier list: ${list.title}. Open the board, then remix it into your own ranking.`,
    path: `/t/${list.id}`,
    robots: "noindex,follow",
  });
  const shareUrl = `${site.origin}/t/${list.id}`;
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Shared list", href: `/t/${list.id}` },
  ])}
  <p class="eyebrow">Shared board</p>
  <h1>${escapeHtml(list.title)}</h1>
  <div class="meta-row"><span>Created ${escapeHtml(formatDate(list.created_at))}</span><span class="meta-sep" aria-hidden="true">·</span><span>${countItems(data)} items</span><span class="meta-sep" aria-hidden="true">·</span><span>Read-only</span></div>
  <div class="hero-actions">
    <a class="btn btn-primary" href="/tier-list-maker?remix=${encodeURIComponent(list.id)}">Remix this list</a>
    <a class="btn" href="/tier-list-maker">Start blank</a>
  </div>
</div>

<section class="section-tight"><div class="wrap">
  <div class="board">
    ${data.rows
      .map((row, index) => rowHtml(row, index))
      .join("")}
    ${data.pool.length ? `<div class="tier">
      <div class="tier-label t-queue">Queue</div>
      <div class="tier-items">${data.pool.map((item) => makerChip(item.name, null, { draggable: false, image: item.image })).join("")}</div>
    </div>` : ""}
  </div>
  <div class="maker-share visible">
    <label class="hp" for="share-url">Share this list</label>
    <input class="input" id="share-url" value="${escapeHtml(shareUrl)}" readonly>
    <button class="btn btn-sm" type="button" data-copy data-copy-target="#share-url">Copy link</button>
  </div>
  <details class="embed-panel">
    <summary>Embed this board on your site</summary>
    <p class="small muted">Paste this iframe into any page. The embedded board is read-only and links back to the remixable original.</p>
    <textarea class="input" id="embed-code" readonly rows="3">&lt;iframe src="${escapeHtml(site.origin)}/embed/t/${escapeHtml(list.id)}" width="100%" height="520" style="border:0;border-radius:10px" loading="lazy" title="${escapeHtml(list.title)}"&gt;&lt;/iframe&gt;</textarea>
    <button class="btn btn-sm" type="button" data-copy data-copy-target="#embed-code">Copy embed code</button>
  </details>
  <p class="small muted">This page is read-only and excluded from search. Remixing creates a new board; the original stays untouched.</p>
  <nav class="chips" aria-label="Related ranking tools" data-shared-next-tools style="margin-top:1rem">
    <a class="chip" href="/tier-list-maker">Blank tier list maker</a>
    <a class="chip" href="/blind-rank">Blind Rank 1–10</a>
    <a class="chip" href="/alignment-chart-maker">3×3 alignment chart</a>
    <a class="chip" href="/templates">Starter templates</a>
    <a class="chip" href="/tier-lists">Browse all tier lists</a>
  </nav>
</div></section>

${ctaBand({
  site,
  title: "Disagree with this board?",
  text: "Remix it, move the items, and publish a version with your own order.",
})}
`;
  return { meta, schema: [], body, includeMaker: false };
}

function rowHtml(row, index) {
  const label = String(row.label || "Tier");
  const tier = rowTierClass(row, index);
  return `<div class="tier">
    <div class="tier-label t-${tier}">${escapeHtml(label)}</div>
    <div class="tier-items">${row.items.map((item) => makerChip(item.name, null, { draggable: false, image: item.image })).join("")}</div>
  </div>`;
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
              items: (Array.isArray(row?.items) ? row.items : []).map((item) => ({
                name: String(item?.name || "").slice(0, 80),
                image: imageUrl(item?.image),
              })),
            };
          })
        : [],
      pool: (Array.isArray(value.pool) ? value.pool : []).map((item) => ({
        name: String(item?.name || "").slice(0, 80),
        image: imageUrl(item?.image),
      })),
    };
  } catch {
    return { rows: [], pool: [] };
  }
}

function imageUrl(value) {
  const raw = String(value || "");
  return /^\/api\/images\/u_[A-Za-z0-9_-]+\.(?:jpg|png|webp|gif)$/.test(raw) ? raw : null;
}

function countItems(data) {
  return data.rows.reduce((sum, row) => sum + row.items.length, 0) + data.pool.length;
}
