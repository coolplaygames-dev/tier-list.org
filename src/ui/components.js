import { CATEGORY_BY_SLUG, TIERS } from "../data/keywords.js";
import { escapeHtml } from "./escape.js";

export function tierClass(tier) {
  return TIERS.includes(tier) ? `t-${tier.toLowerCase()}` : "t-none";
}

export function itemChip(item, { tier = null, count = 0, interactive = false, attrs = "" } = {}) {
  const initial = String(item?.name || "?").trim().charAt(0).toUpperCase() || "?";
  const label = escapeHtml(item?.name || "");
  const body = `<span class="mono-badge" aria-hidden="true">${escapeHtml(initial)}</span><span>${label}</span>${
    count > 0 ? `<span class="n" title="${count} votes">${count}</span>` : ""
  }`;
  if (interactive) {
    return `<button type="button" class="item ${tierClass(tier)}" ${attrs}>${body}</button>`;
  }
  return `<span class="item ${tierClass(tier)}" title="${count > 0 ? `${count} community votes` : ""}">${body}</span>`;
}

export function tierBoard({
  board,
  counts = new Map(),
  compact = false,
  showUnranked = true,
  label = "Tier",
} = {}) {
  const rows = TIERS.map((tier) => {
    const items = board?.[tier] || [];
    return `<div class="tier">
      <div class="tier-label ${tierClass(tier)}" aria-label="${label} ${tier}">${tier}</div>
      <div class="tier-items">${items
        .map((item) =>
          itemChip(item, { tier, count: counts.get(itemKey(item.name))?.total || 0 }),
        )
        .join("")}</div>
    </div>`;
  }).join("");
  const unranked = board?.unranked || [];
  const unrankedRow = showUnranked && unranked.length
    ? `<div class="tier">
        <div class="tier-label t-queue">Queue</div>
        <div class="tier-items">${unranked
          .map((item) =>
            itemChip(item, { count: counts.get(itemKey(item.name))?.total || 0 }),
          )
          .join("")}</div>
      </div>`
    : "";
  return `<div class="board${compact ? " compact" : ""}">${rows}${unrankedRow}</div>`;
}

export function sectionHead({ eyebrow, title, description, action = "" }) {
  return `<div class="section-head">
    <div>${eyebrow ? `<p class="eyebrow">${escapeHtml(eyebrow)}</p>` : ""}<h2>${escapeHtml(title)}</h2>${
      description ? `<p>${escapeHtml(description)}</p>` : ""
    }</div>
    ${action}
  </div>`;
}

// Category and template hubs are mostly navigation. This block turns the same
// boards into prose a reader cannot get from the cards: which names actually sit
// at the top of each roster. Every line is read from the starter board, so it
// goes stale the moment the data does — never hand-written.
export function topPicks(pages, { limit = 6, heading = "What the top of each board looks like" } = {}) {
  const rows = pages
    .filter((page) => page.board?.S?.length)
    .slice(0, limit)
    .map(({ path, name, board }) => {
      const line = (tier) => {
        const names = (board[tier] || []).slice(0, tier === "S" ? 5 : 4).map((item) => item.name);
        return names.length
          ? `<p class="small"><span class="tier-tag ${tierClass(tier)}">${tier}</span> ${escapeHtml(names.join(", "))}</p>`
          : "";
      };
      return `<a class="card card-hover" href="${escapeHtml(path)}">
        <p class="card-kicker">${escapeHtml(name)}</p>
        ${line("S")}${line("A")}
      </a>`;
    });
  if (rows.length < 3) return "";
  const scope = rows.length < pages.length ? `Showing ${rows.length} of ${pages.length} boards. ` : "";
  return `<section class="section-tight"><div class="wrap">
    ${sectionHead({
      eyebrow: "Straight from the boards",
      title: heading,
      description: `${scope}Every name below is taken from the dated starter board on that page, not written for this summary. Open a board to see the rest of the roster and where readers voted differently.`,
    })}
    <div class="grid cols-2">${rows.join("")}</div>
  </div></section>`;
}

export function breadcrumbs(trail) {
  return `<nav class="breadcrumbs" aria-label="Breadcrumb">${trail
    .map((entry, index) => {
      const label = escapeHtml(entry.label);
      const last = index === trail.length - 1;
      const piece = entry.href && !last
        ? `<a href="${escapeHtml(entry.href)}">${label}</a>`
        : `<span${last ? ' aria-current="page"' : ""}>${label}</span>`;
      return index === 0 ? piece : `<span aria-hidden="true">/</span>${piece}`;
    })
    .join("")}</nav>`;
}

export function scoreMeter(score) {
  const value = Math.max(0, Math.min(100, Number(score) || 0));
  // The number alone read as an unexplained counter on every card; name it.
  return `<span class="score" title="Trend score ${value} of 100"><progress class="meter" max="100" value="${value}" aria-label="Trend score ${value} of 100"></progress>Trend ${value}</span>`;
}

export function categoryLabel(slug) {
  const category = CATEGORY_BY_SLUG.get(slug);
  return category ? `${category.emoji} ${category.name}` : "Tier list";
}

export function categoryBadge(slug) {
  return `<a class="badge" href="/tier-lists/${escapeHtml(slug)}">${escapeHtml(categoryLabel(slug))}</a>`;
}

export function keywordCard(page, { showItems = true, showCategory = true } = {}) {
  const tops = [];
  for (const tier of TIERS) {
    for (const item of page.board?.[tier] || []) {
      tops.push({ item, tier });
      if (tops.length >= 3) break;
    }
    if (tops.length >= 3) break;
  }
  const about = String(page.about || "").replace(/\s+/g, " ");
  return `<a class="card card-hover" href="${escapeHtml(page.path)}" data-track="card:${escapeHtml(page.slug)}">
    ${showCategory ? `<p class="card-kicker">${escapeHtml(categoryLabel(page.category))}</p>` : ""}
    <h3>${escapeHtml(page.name)} Tier List</h3>
    <p class="small muted">${escapeHtml(about.length > 118 ? `${about.slice(0, 117)}…` : about)}</p>
    ${showItems && tops.length ? `<div class="row">${tops.map(({ item, tier }) => itemChip(item, { tier })).join("")}</div>` : ""}
    <div class="between"><span class="small muted">${page.roster.length} items</span>${scoreMeter(page.score)}</div>
  </a>`;
}

export function faqList(faqs, { id = "faq" } = {}) {
  return `<div class="faq" id="${escapeHtml(id)}">${faqs
    .map(
      ([question, answer]) => `<details>
        <summary>${escapeHtml(question)}</summary>
        <div class="answer"><p>${escapeHtml(answer)}</p></div>
      </details>`,
    )
    .join("")}</div>`;
}

export function ctaBand({ site, title = "Make your own tier list", text = "Drag, rank and share a clean S–F board in under a minute. No sign-up required." }) {
  return `<section class="section-tight"><div class="wrap"><div class="cta-band">
    <div><h2>${escapeHtml(title)}</h2><p>${escapeHtml(text)}</p></div>
    <div class="row"><a class="btn" href="/tier-list-maker">Open the tier list maker</a><a class="btn btn-ghost" href="/tier-lists">Browse tier lists</a></div>
  </div></div></section>`;
}

export function emptyState(text) {
  return `<div class="empty">${escapeHtml(text)}</div>`;
}

export function itemKey(name) {
  return String(name || "")
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function asBoard(items, starters = new Map()) {
  const board = { S: [], A: [], B: [], C: [], D: [], F: [], unranked: [] };
  for (const item of items) {
    const tier = starters.get(item.name) || item.starter || null;
    if (tier && board[tier]) board[tier].push(item);
    else board.unranked.push(item);
  }
  return board;
}
