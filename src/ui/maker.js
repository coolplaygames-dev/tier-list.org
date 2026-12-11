import { TIERS } from "../data/keywords.js";
import { escapeAttr, escapeHtml } from "./escape.js";

const PALETTE = ["s", "a", "b", "c", "d", "f"];
// Below this the pool is short enough to scan; above it, 417 villagers or 706
// heroes are a wall of chips, so the editor offers a filter.
const FILTER_AT = 40;
const makerLabel = (text) => `<span data-maker-label="${escapeAttr(text)}">${escapeHtml(text)}</span>`;
const SWATCHES = [
  ["s", "S"],
  ["a", "A"],
  ["b", "B"],
  ["c", "C"],
  ["d", "D"],
  ["f", "F"],
  ["none", "Neutral"],
];

export function makerChip(name, tier, { draggable = true, image = null, tags = [] } = {}) {
  const cls = tier ? `t-${String(tier).toLowerCase()}` : "t-none";
  const initial = String(name || "?").trim().charAt(0).toUpperCase() || "?";
  const tagAttr = Array.isArray(tags) && tags.length ? ` data-tags="${escapeAttr(tags.join("|"))}"` : "";
  const visual = image
    ? `<img class="item-img" src="${escapeAttr(image)}" alt="" width="28" height="28" loading="lazy">`
    : `<span class="mono-badge" aria-hidden="true">${escapeHtml(initial)}</span>`;
  return `<button type="button" class="item ${cls}" draggable="${draggable}" data-item="${escapeAttr(name)}"${tagAttr} aria-label="Select ${escapeAttr(name)}"${draggable ? "" : ' tabindex="-1"'}>
    ${visual}<span>${escapeHtml(name)}</span>
  </button>`;
}

export function rowTierClass(row, index) {
  const color = String(row?.color || "").toLowerCase();
  if (color === "none" || PALETTE.includes(color)) return color;
  const label = String(row?.label || "").toUpperCase();
  if (TIERS.includes(label)) return label.toLowerCase();
  return PALETTE[index % PALETTE.length];
}

export function makerRow(row, index) {
  const label = String(row?.label || "Tier");
  const tier = rowTierClass(row, index);
  const items = Array.isArray(row?.items) ? row.items : [];
  return `<div class="maker-row" data-row-index="${index}">
    <div class="tier-label t-${tier}" data-row-label tabindex="0" role="button" aria-label="Rename tier ${escapeAttr(label)}"><span>${escapeHtml(label)}</span></div>
    <div class="maker-items" data-row-items>${items.map((item) => makerChip(item.name, tier, { image: item.image, tags: item.tags })).join("")}</div>
    <div class="maker-row-tools">
      <button type="button" class="maker-tool" data-row-action="up" aria-label="Move ${escapeAttr(label)} up">↑</button>
      <button type="button" class="maker-tool" data-row-action="down" aria-label="Move ${escapeAttr(label)} down">↓</button>
      <button type="button" class="maker-tool" data-row-settings aria-label="Edit settings for ${escapeAttr(label)}">Edit</button>
      <button type="button" class="maker-tool" data-row-delete aria-label="Delete tier ${escapeAttr(label)}">×</button>
    </div>
  </div>`;
}

export function renderMaker({
  title,
  board,
  rows: customRows = null,
  pool = [],
  filterTags = [],
  slug = "",
  listId = "",
  mode = "new",
  signedIn = false,
  note = "",
}) {
  const rows = Array.isArray(customRows)
    ? customRows.map((row, index) => ({ label: row.label, color: row.color, items: row.items || [], index }))
    : TIERS.map((tier, index) => ({
        label: tier,
        items: board?.[tier] || [],
        index,
      }));
  const serializeItem = (item) => ({
    name: item.name,
    ...(item.image ? { image: item.image } : {}),
    ...(Array.isArray(item.tags) && item.tags.length ? { tags: item.tags } : {}),
  });
  const baseline = {};
  if (mode === "new") {
    for (const row of rows) {
      const label = String(row.label || "").trim().toUpperCase();
      if (!TIERS.includes(label)) continue;
      for (const item of row.items) {
        if (item?.name) baseline[item.name] = label;
      }
    }
  }
  const data = {
    title,
    slug,
    listId,
    mode,
    ...(Object.keys(baseline).length >= 3 ? { baseline } : {}),
    ...(Array.isArray(filterTags) && filterTags.length ? { filterTags } : {}),
    rows: rows.map((row) => ({
      label: row.label,
      ...(row.color ? { color: row.color } : {}),
      items: row.items.map(serializeItem),
    })),
    pool: pool.map(serializeItem),
  };
  const tagChips =
    Array.isArray(filterTags) && filterTags.length
      ? `<div class="chips maker-tags" data-maker-tags role="group" aria-label="Filter items by dimension">
      <button type="button" class="chip" data-maker-tag="" aria-pressed="true">${makerLabel("All")}</button>
      ${filterTags
        .map(
          (tag) =>
            `<button type="button" class="chip" data-maker-tag="${escapeAttr(tag)}" aria-pressed="false">${escapeHtml(tag)}</button>`,
        )
        .join("")}
    </div>`
      : "";
  const json = JSON.stringify(data).replace(/</g, "\\u003c");
  return `<div class="maker-shell" data-maker data-slug="${escapeAttr(slug)}" data-list-id="${escapeAttr(listId)}" data-mode="${escapeAttr(mode)}" data-signed-in="${signedIn ? "1" : "0"}">
    <div class="maker-toolbar">
      <div class="row">
        <span class="badge badge-live"><span class="dot"></span>${makerLabel("Live editor")}</span>
        <span class="maker-status" data-maker-status role="status" aria-live="polite">${escapeHtml(note || "Drag items, or tap one and then tap a tier.")}</span>
      </div>
      <div class="row">
        <button type="button" class="btn btn-sm" data-maker-action="autodraft">${makerLabel("Auto-draft")}</button>
        <button type="button" class="btn btn-sm" data-maker-action="undo">${makerLabel("Undo")}</button>
        <button type="button" class="btn btn-sm" data-maker-action="add-tier">${makerLabel("Add tier")}</button>
        <button type="button" class="btn btn-sm" data-maker-action="reset">${makerLabel("Reset")}</button>
        <button type="button" class="btn btn-sm btn-primary" data-maker-action="save">${makerLabel("Save")}</button>
        <button type="button" class="btn btn-sm" data-maker-action="share">${makerLabel("Share")}</button>
        <button type="button" class="btn btn-sm" data-maker-action="images">${makerLabel("Add images")}</button>
        <button type="button" class="btn btn-sm" data-maker-action="png">${makerLabel("PNG")}</button>
        <a class="btn btn-sm maker-pro-link" href="/pricing#creator_lifetime" data-maker-pro>${makerLabel("4K PNG — from $19")}</a>
        <label class="maker-toggle" data-maker-transparent-wrap hidden><input type="checkbox" data-maker-transparent> ${makerLabel("Transparent")}</label>
        <label class="maker-toggle"><input type="checkbox" data-maker-names checked> ${makerLabel("Names")}</label>
        <label class="maker-toggle"><input type="checkbox" data-maker-compact> ${makerLabel("Compact")}</label>
      </div>
    </div>
    <div class="maker-draft-hint" data-maker-draft-hint hidden>
      <p><strong>${makerLabel("Draft ready across S–D.")}</strong> <span>${makerLabel("Export a 1400 px PNG free, or unlock watermark-free 3850 px 4K & transparent PNGs ($19 30-Day HD or $49 Creator Lifetime).")}</span></p>
      <div class="row">
        <a class="btn btn-sm" href="/pricing#creator_lifetime" data-maker-draft-hint-link>${makerLabel("4K PNG — from $19")}</a>
        <a class="btn btn-sm btn-ghost" href="/4k-tier-list-export">${makerLabel("Compare 4K packs")}</a>
        <button type="button" class="maker-next-close" data-maker-draft-hint-close aria-label="Dismiss">×</button>
      </div>
    </div>
    <div class="maker-coach" data-maker-coach hidden>
      <p data-maker-coach-text>The board above is the comparison. Tap a name in the tray, then tap a tier. Saving is what publishes your order.</p>
      <button type="button" class="btn btn-sm" data-maker-coach-close>Start ranking</button>
    </div>
    <div class="maker-upsell" data-maker-upsell hidden>
      <p><strong data-maker-upsell-lede>${makerLabel("That PNG is 1400 px wide.")}</strong> <span data-maker-upsell-body>${makerLabel("4K Pro exports the same board at 3850 px, drops the credit line, and can draw a transparent background. One-time packs from $19 (or $49 Creator Lifetime) — no subscription.")}</span></p>
      <div class="row">
        <a class="btn btn-sm btn-primary" href="/pricing#creator_lifetime" data-maker-upsell-link>${makerLabel("See 4K export packs")}</a>
        <button type="button" class="maker-next-close" data-maker-upsell-close aria-label="Dismiss">×</button>
      </div>
    </div>
    <div class="maker-next" data-maker-next role="status" hidden>
      <p data-maker-next-text>${makerLabel("First pick placed.")} <span data-maker-next-hint>${makerLabel("Save the link so you can come back, or download the PNG to show someone.")}</span></p>
      <div class="row">
        <button type="button" class="btn btn-sm btn-primary" data-next-action="share">${makerLabel("Copy share link")}</button>
        <button type="button" class="btn btn-sm" data-next-action="png">${makerLabel("Download PNG")}</button>
        <button type="button" class="maker-next-close" data-next-action="dismiss" aria-label="Dismiss">×</button>
      </div>
    </div>
    <div class="maker-agreement" data-maker-agreement role="status" aria-live="polite" hidden>
      <div class="maker-agreement-main">
        <span class="badge badge-live" data-agreement-badge><span class="dot"></span><span data-agreement-score>0%</span> ${makerLabel("Agreement")}</span>
        <p class="maker-agreement-take" data-agreement-take></p>
      </div>
      <div class="maker-agreement-actions">
        <button type="button" class="btn btn-sm btn-primary" data-agreement-copy>${makerLabel("Copy Hot Take")}</button>
      </div>
    </div>
    <div class="maker-selection-bar" data-maker-selection-bar hidden>
      <p class="maker-selection" data-maker-selection></p>
      <button type="button" class="btn btn-sm" data-maker-remove>${makerLabel("Remove selected")}</button>
    </div>
    <label class="hp" for="maker-title">${makerLabel("Tier list title")}</label>
    <input id="maker-title" class="maker-title" data-maker-title value="${escapeAttr(title)}" maxlength="90" autocomplete="off">
    ${tagChips}
    <div class="maker-board" data-maker-board>
      ${rows.map((row) => makerRow(row, row.index)).join("")}
    </div>
    <div class="maker-pool">
      <h3>${makerLabel("Unranked")} <span class="muted tiny" data-maker-unranked-count>${pool.length}</span></h3>
      ${pool.length > FILTER_AT ? `<label class="hp" for="maker-filter">${makerLabel("Filter unranked items")}</label>
      <input id="maker-filter" class="input maker-filter" type="search" data-maker-filter placeholder="Filter by name — ${pool.length} items" maxlength="40" autocomplete="off">` : ""}
      <div class="items" data-maker-pool>
        ${pool.map((item) => makerChip(item.name, null, { image: item.image, tags: item.tags })).join("") || `<p class="maker-tip">Every roster item is ranked. Add your own below.</p>`}
      </div>
    </div>
    <label class="hp" for="maker-files">Item images</label>
    <input id="maker-files" class="hp" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple data-maker-files>
    <form class="maker-add" data-maker-add toolname="add_tier_item" tooldescription="Adds one item by name to the tier list board. The item lands in the unranked pool, ready to be dragged into a tier.">
      <label class="hp" for="maker-new-item">Add an item</label>
      <input id="maker-new-item" class="input" data-maker-new placeholder="Add an item (e.g. a character, snack, album)" maxlength="80" autocomplete="off">
      <button class="btn btn-sm" type="submit">${makerLabel("Add")}</button>
    </form>
    <div class="maker-actions">
      <span class="maker-tip">${makerLabel("Tap an item, then tap a tier. Drag also works on desktop. Add images (JPEG/PNG/WebP/GIF, 5 MB each); they upload when you choose them. Share link and PNG export work without an account.")}</span>
      <span class="maker-tip" data-maker-pro-note>Want watermark-free 3850 px 4K or transparent stream PNGs? <a href="/pricing#hd_export_pack">$19 30-Day HD</a> · <a href="/pricing#creator_lifetime">$49 Creator Lifetime</a> · <a href="/4k-tier-list-export">4K export details</a>.</span>
    </div>
    <div class="maker-share" data-maker-share>
      <label class="hp" for="maker-share-url">Share link</label>
      <input id="maker-share-url" class="input" data-maker-share-url readonly>
      <button type="button" class="btn btn-sm" data-maker-copy>${makerLabel("Copy link")}</button>
      <button type="button" class="btn btn-sm btn-ghost" data-maker-open>${makerLabel("Open")}</button>
    </div>
    <button type="button" class="btn btn-primary" data-maker-share-image hidden>${makerLabel("Share the PNG")}</button>
    <div class="maker-signup" data-maker-signup hidden>
      <span>${makerLabel("Saved as an anonymous board. Log in to keep future boards across devices.")}</span>
      <a class="btn btn-sm btn-primary" href="/login?next=/tier-list-maker" rel="nofollow">${makerLabel("Log in")}</a>
      <button type="button" class="maker-signup-close" data-maker-signup-close aria-label="Dismiss">×</button>
    </div>
    <aside class="maker-nudge" data-maker-nudge aria-label="Level up your export" hidden>
      <div class="maker-nudge-head">
        <div>
          <p class="card-kicker">${makerLabel("Next step")}</p>
          <p class="maker-nudge-title">${makerLabel("Your Board Looks Ready — Level Up Your Export")}</p>
        </div>
        <button type="button" class="maker-next-close" data-nudge-close aria-label="Dismiss">×</button>
      </div>
      <div class="maker-nudge-list">
        <div class="maker-nudge-item maker-nudge-item-pro" data-nudge-pro>
          <p><strong>${makerLabel("4K Retina (3850 px) Watermark-Free PNG")}</strong> — ${makerLabel("Crisp YouTube thumbnails, transparent overlays, and zero credit line. One-time $19 (30-day) or $49 Creator Lifetime.")}</p>
          <div class="maker-nudge-actions">
            <a class="btn btn-sm btn-primary" href="/pricing?from=maker_export" data-nudge-cta="pro_pricing">${makerLabel("Unlock 4K from $19")}</a>
            <a class="btn btn-sm btn-ghost" href="/4k-tier-list-export" data-nudge-cta="pro_details">${makerLabel("See 4K examples")}</a>
          </div>
        </div>
        <div class="maker-nudge-item" data-nudge-login>
          <p><strong>${makerLabel("Save to Free Account (Magic Link)")}</strong> — ${makerLabel("Keep edit access to your saved boards across phone and desktop.")}</p>
          <div class="maker-nudge-actions">
            <a class="btn btn-sm" href="/login?next=/tier-list-maker" rel="nofollow" data-nudge-cta="magic_login">${makerLabel("Free magic-link sign in")}</a>
          </div>
        </div>
        <div class="maker-nudge-item">
          <p><strong>${makerLabel("Try Another Ranking Format or Hot Board")}</strong> — ${makerLabel("Keep ranking with Blind Rank 1–10, 3×3 alignment charts, or ready-made templates.")}</p>
          <div class="maker-nudge-actions">
            <a class="btn btn-sm" href="/tier-list/genshin-impact" data-nudge-board data-nudge-cta="hot_board">${makerLabel("Rank Genshin Impact →")}</a>
            <a class="btn btn-sm btn-ghost" href="/blind-rank" data-nudge-cta="blind_rank">${makerLabel("Blind Rank 1–10")}</a>
            <a class="btn btn-sm btn-ghost" href="/alignment-chart-maker" data-nudge-cta="alignment">${makerLabel("3×3 Alignment Chart")}</a>
            <a class="btn btn-sm btn-ghost" href="/templates" data-nudge-cta="templates">${makerLabel("Browse Templates")}</a>
            <button type="button" class="btn btn-sm btn-ghost" data-nudge-close>${makerLabel("Keep editing")}</button>
          </div>
        </div>
      </div>
    </aside>
    <dialog class="maker-dialog" data-tier-dialog aria-labelledby="tier-dialog-title">
      <div class="maker-dialog-panel">
        <div class="between"><h2 id="tier-dialog-title">${makerLabel("Tier settings")}</h2><button type="button" class="maker-dialog-close" data-tier-cancel aria-label="Close">×</button></div>
        <div class="field">
          <label for="tier-name">${makerLabel("Tier name")}</label>
          <input class="input" id="tier-name" data-tier-name maxlength="24">
        </div>
        <fieldset class="maker-fieldset">
          <legend>${makerLabel("Color")}</legend>
          <div class="maker-swatches">
            ${SWATCHES.map(
              ([value, label]) =>
                `<label class="maker-swatch t-${value}"><input type="radio" name="tier-color" value="${value}">${makerLabel(label)}</label>`,
            ).join("")}
          </div>
        </fieldset>
        <p class="small muted">${makerLabel("The color is part of the board. Use Neutral for a row that is not a grade.")}</p>
        <div class="row"><button type="button" class="btn" data-tier-cancel>${makerLabel("Cancel")}</button><button type="button" class="btn btn-primary" data-tier-save>${makerLabel("Save changes")}</button></div>
      </div>
    </dialog>
    <script type="application/json" data-maker-data>${json}</script>
  </div>`;
}
