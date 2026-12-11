import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, collectionSchema } from "../seo/schema.js";
import { faqPageSchema } from "./schema-helpers.js";
import { TEMPLATE_COVERS } from "../data/covers.js";
import { MAKER_LANDINGS, isMakerLandingIndexable, makerLandingHref } from "../data/maker-landings.js";
import { resolveCollectionBySlug, resolveCollections } from "../data/template-collections.js";
import { TEMPLATE_HUB, templateCopyFor } from "../content/template-copy.js";
import { breadcrumbs, categoryLabel, ctaBand, sectionHead, topPicks } from "../ui/components.js";
import { liveBoardAndMaker } from "../ui/live-board.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";

export function renderTemplates({ site, pages, categories, activeCategory = "", activeCollection = "" }) {
  const collection = activeCollection ? resolveCollectionBySlug(activeCollection, pages) : null;
  const indexableCollections = resolveCollections(pages);
  if (collection) {
    return renderCollectionTemplates({ site, pages, categories, collection, indexableCollections });
  }

  const active = categories.find((category) => category.slug === activeCategory) || null;
  const indexableMakers = !active
    ? MAKER_LANDINGS.filter((landing) => isMakerLandingIndexable(landing, pages))
    : [];
  const filtered = active ? pages.filter((page) => page.category === active.slug) : pages;
  const groups = active ? [active] : categories.filter((category) => category.count);
  // The category pages carry a written method and a FAQ of their own; the index
  // carries the definition that the bare "tier list template" query is asking for.
  const copy = active ? templateCopyFor(active.slug) : null;
  const hub = active ? null : TEMPLATE_HUB;
  const faqs = copy?.faqs || hub?.faqs || [];
  const itemCount = filtered.reduce((sum, page) => sum + (page.roster?.length || 0), 0);
  const path = active ? `/templates/${active.slug}` : "/templates";
  const meta = pageMeta({
    site,
    title: active ? `${active.name} Tier List Templates — Free Starter Boards` : "Tier List Templates — Free Starter Boards",
    description: active
      ? `${filtered.length} ${active.name.toLowerCase()} tier list templates with real rosters. Open one, rank your own version, compare it with community votes and share it without an account.`
      : "Browse ready-to-use tier list templates for games, anime, movies, food and more. Open a board, rank the roster and share your own version without an account.",
    path,
    robots: active && filtered.length < 3 ? "noindex,follow" : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
  });
  const trail = [
    { label: "Home", href: "/" },
    { label: "Templates", href: "/templates" },
    ...(active ? [{ label: active.name, href: path }] : []),
  ];
  const schema = [
    breadcrumbSchema(site, trail),
    collectionSchema({
      site,
      name: active ? `${active.name} tier list templates` : "Tier list templates",
      description: active ? active.blurb : "Ready-to-use starter boards for the tier list maker.",
      path,
      pages: filtered.map((page) => ({ name: page.name, path: page.path })),
    }),
    ...(faqs.length ? [faqPageSchema(faqs)] : []),
  ];
  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <p class="eyebrow">Template library</p>
  <h1>${escapeHtml(active ? `${active.name} tier list templates` : "Tier list templates")}</h1>
  <p class="lede">${
    copy?.lede ||
    hub?.lede ||
    `${filtered.length} starter boards with real rosters. Each cover previews the board's subject; open one, change the tiers, then share a link or export a PNG. No account needed.`
  }</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="/tier-list-maker">Start blank</a>
    <a class="btn" href="${active ? `/tier-lists/${encodeURIComponent(active.slug)}` : "/tier-lists"}">${
      active ? `Browse every ${escapeHtml(active.name.toLowerCase())} tier list` : "Browse all boards"
    }</a>
    <a class="btn btn-ghost" href="/4k-tier-list-export">4K PNG export</a>
  </div>
  <div class="chips">
    <a class="chip" href="/templates"${active ? "" : ' aria-current="page"'}>All <span class="n">${pages.length}</span></a>
    ${categories
      .filter((category) => category.count)
      .map(
        (category) =>
          `<a class="chip" href="/templates/${encodeURIComponent(category.slug)}"${active?.slug === category.slug ? ' aria-current="page"' : ""}>${escapeHtml(category.emoji)} ${escapeHtml(category.name)} <span class="n">${category.count}</span></a>`,
      )
      .join("")}
    <a class="chip" href="/tier-list-template">Blank S–F template</a>
    <a class="chip" href="/ranking-maker">Ranking maker</a>
  </div>
</div>

${
  indexableCollections.length
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Curated sub-verticals",
    title: "Focused template collections",
    description:
      "Jump straight into a genre or fandom sub-hub — every collection groups checked rosters with custom ranking steps.",
    action: `<a class="btn btn-sm" href="/4k-tier-list-export">3850 px 4K export</a>`,
  })}
  <div class="chips">
    ${indexableCollections
      .map(
        (entry) =>
          `<a class="chip" href="${escapeAttr(entry.path)}">${escapeHtml(entry.emoji)} ${escapeHtml(entry.name)} <span class="n">${entry.count}</span></a>`,
      )
      .join("")}
  </div>
</div></section>`
    : ""
}

${
  indexableMakers.length
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Ready-to-rank rosters",
    title: "Dedicated game tier list makers",
    description:
      "Open a pre-loaded roster directly in the S–F maker, reorder picks for your patch or ruleset, and save a separate board.",
  })}
  <div class="chips">
    ${indexableMakers
      .map((entry) => `<a class="chip" href="${escapeAttr(makerLandingHref(entry))}">${escapeHtml(entry.h1)}</a>`)
      .join("")}
  </div>
</div></section>`
    : ""
}

${
  copy || hub
    ? `<section class="section-tight"><div class="wrap">
  <div class="answer-block" data-answer-block>
    <p class="eyebrow">In short</p>
    <p>${
      active
        ? `There ${filtered.length === 1 ? "is" : "are"} ${filtered.length} ${escapeHtml(active.name)} board${filtered.length === 1 ? "" : "s"} you can open as a template right now, covering ${itemCount} named picks. Each one loads into the maker already filled in, so you move names between the tiers instead of typing them, and the 1400 px PNG export needs no account.`
        : `There ${filtered.length === 1 ? "is" : "are"} ${filtered.length} ready-made board${filtered.length === 1 ? "" : "s"} across ${groups.length} categories, covering ${itemCount} named picks. Every one opens in the maker with its roster already in place, and the 1400 px PNG export needs no account.`
    }</p>
  </div>
</div></section>`
    : ""
}

${groups
  .map((category) => {
    const own = pages.filter((page) => page.category === category.slug);
    const visible = active
      ? own
      : [...own]
          .sort(
            (a, b) =>
              Number(Boolean(TEMPLATE_COVERS[b.slug])) - Number(Boolean(TEMPLATE_COVERS[a.slug])),
          )
          .slice(0, 6);
    if (!visible.length) return "";
    return `<section class="section-tight"><div class="wrap">
      ${sectionHead({
        eyebrow: `${category.count} templates`,
        title: category.name,
        description: category.blurb,
        action: active
          ? `<a class="btn btn-sm" href="/templates">All templates</a>`
          : `<a class="btn btn-sm" href="/templates/${encodeURIComponent(category.slug)}">See all ${category.count}</a>`,
      })}
      <div class="grid cols-3">${visible.map((page) => templateCard(page)).join("")}</div>
    </div></section>`;
  })
  .join("")}

${active ? topPicks(filtered, { heading: `What the top of each ${active.name.toLowerCase()} template looks like` }) : ""}

${
  copy
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "How to fill it in",
    title: `Filling in a ${active.name.toLowerCase()} tier list template`,
    description:
      "Three decisions matter more than the order itself. The board is quick; these are the parts people skip and then abandon the list over.",
  })}
  <div class="grid cols-3">${copy.steps
    .map(
      ([title, text], index) => `<div class="card">
      <p class="card-kicker">Step ${index + 1}</p>
      <h3>${escapeHtml(title)}</h3>
      <p class="small muted">${escapeHtml(text)}</p>
    </div>`,
    )
    .join("")}</div>
</div></section>`
    : ""
}

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker({ page: (filtered.length ? filtered : pages).find((page) => page.roster?.some((item) => item.starter)) || filtered[0] || pages[0] })}
  <div class="start-strip" data-templates-next-tools>
    <p class="card-kicker">Switch ranking format or upgrade export resolution</p>
    <div class="chips">
      <a class="chip" href="/tier-list-maker">📊 Blank S–F Tier List Maker →</a>
      <a class="chip" href="/alignment-chart-maker">🧭 3×3 Alignment Chart Maker →</a>
      <a class="chip" href="/blind-rank">🎲 Blind Rank 1–10 →</a>
      <a class="chip" href="/with-friends">🎮 Rank With Friends →</a>
      <a class="chip" href="/4k-tier-list-export">✨ 4K 3850px Watermark-Free Pack ($19 once) →</a>
    </div>
  </div>
</div></section>

${!active ? `<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({
    eyebrow: "Format comparison",
    title: "Which tier list template format fits your topic?",
    description: "Pick a preloaded starter roster to save typing, or switch to a blank board or two-axis grid when comparing custom criteria.",
  })}
  <div class="table-wrap">
    <table>
      <thead><tr><th>Format</th><th>Best use case</th><th>Starting state</th><th>Export resolution</th></tr></thead>
      <tbody>
        <tr><th scope="row"><a href="/templates">Starter Roster Templates</a></th><td>Games, anime, movies &amp; snacks with established casts</td><td>Preloaded named chips ready to drag</td><td>1400 px free · 3850 px 4K ($19 once)</td></tr>
        <tr><th scope="row"><a href="/tier-list-template">Blank S–F Template</a></th><td>Custom projects, team retros &amp; personal uploads</td><td>Empty S–F rows with custom labels &amp; colors</td><td>1400 px free · 3850 px 4K ($19 once)</td></tr>
        <tr><th scope="row"><a href="/alignment-chart-maker">3×3 Alignment Chart</a></th><td>Two competing axes (quality vs rewatch, cost vs speed)</td><td>Editable 9-cell grid with axis presets</td><td>1200×1200 crisp local PNG (free)</td></tr>
        <tr><th scope="row"><a href="/blind-rank">Blind Rank 1–10</a></th><td>Streams, group challenges &amp; no-takebacks hot takes</td><td>Random draw from 260+ rosters into slots 1–10</td><td>Shareable result card &amp; PNG (free)</td></tr>
      </tbody>
    </table>
  </div>
</div></section>` : ""}

${
  faqs.length
    ? `<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "FAQ", title: active ? `${active.name} template questions` : "Tier list template questions" })}
  <div class="faq">
    ${faqs
      .map(
        ([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><div class="answer"><p>${escapeHtml(answer)}</p></div></details>`,
      )
      .join("")}
  </div>
</div></section>`
    : ""
}

${ctaBand({
  site,
  title: "Cannot find the list you want?",
  text: "Start with a blank board, add your own items and publish a template that does not exist yet.",
})}
`;
  return { meta, schema, body, includeMaker: true };
}

function renderCollectionTemplates({ site, pages, categories, collection, indexableCollections }) {
  const filtered = collection.pages;
  const itemCount = collection.itemCount;
  const groupedItems = String(itemCount).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const path = collection.path;
  const parent = categories.find((category) => category.slug === collection.parentCategory) || null;
  const meta = pageMeta({
    site,
    title: collection.seoTitle,
    description: collection.seoDescription,
    path,
    robots: collection.indexable ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" : "noindex,follow",
  });
  const trail = [
    { label: "Home", href: "/" },
    { label: "Templates", href: "/templates" },
    { label: collection.name, href: path },
  ];
  const schema = [
    breadcrumbSchema(site, trail),
    collectionSchema({
      site,
      name: `${collection.name} tier list templates`,
      description: collection.seoDescription,
      path,
      pages: filtered.map((page) => ({ name: page.name, path: page.path })),
    }),
    ...(collection.faqs?.length ? [faqPageSchema(collection.faqs)] : []),
  ];

  const sampleNames = filtered.slice(0, 4).map((page) => page.name);
  const sampleList =
    sampleNames.length > 1
      ? `${sampleNames.slice(0, -1).join(", ")} and ${sampleNames[sampleNames.length - 1]}`
      : sampleNames[0] || "";

  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <p class="eyebrow">${escapeHtml(collection.emoji)} Curated template collection</p>
  <h1>${escapeHtml(`${collection.name} tier list templates`)}</h1>
  <p class="lede">${escapeHtml(collection.lede)}</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="/tier-list-maker">Start blank</a>
    <a class="btn" href="${parent ? `/tier-lists/${encodeURIComponent(parent.slug)}` : "/tier-lists"}">${
      parent ? `Browse ${escapeHtml(parent.name.toLowerCase())} boards` : "Browse all boards"
    }</a>
    <a class="btn btn-ghost" href="/4k-tier-list-export">4K PNG export — from $19</a>
  </div>
  <div class="chips">
    <a class="chip" href="/templates">All templates <span class="n">${pages.length}</span></a>
    ${indexableCollections
      .map(
        (entry) =>
          `<a class="chip" href="${escapeAttr(entry.path)}"${entry.slug === collection.slug ? ' aria-current="page"' : ""}>${escapeHtml(entry.emoji)} ${escapeHtml(entry.name)} <span class="n">${entry.count}</span></a>`,
      )
      .join("")}
  </div>
</div>

<section class="section-tight"><div class="wrap">
  <div class="answer-block" data-answer-block>
    <p class="eyebrow">In short</p>
    <p>There ${filtered.length === 1 ? "is" : "are"} ${filtered.length} ${escapeHtml(collection.name)} starter board${filtered.length === 1 ? "" : "s"} you can open right now, covering ${groupedItems} named picks${sampleList ? ` across rosters including ${escapeHtml(sampleList)}` : ""}. Each template loads directly into the browser maker — drag items across S to F, tap Auto-draft to seed an instant draft, and export a 1400 px PNG free without an account, or unlock <a href="/4k-tier-list-export">3850 px watermark-free 4K &amp; transparent PNG exports</a> from $19.</p>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: `${filtered.length} templates · ${groupedItems} items`,
    title: `${collection.name} starter boards`,
    description:
      "Every card opens its checked roster inside the tier list maker. Your edits stay private until you press Save or download a PNG.",
    action: `<a class="btn btn-sm" href="/templates">All templates</a>`,
  })}
  <div class="grid cols-3">${filtered.map((page) => templateCard(page)).join("")}</div>
  <div class="stack-sm mt-4">
    <p class="card-kicker">Browse full tier list &amp; community vote pages</p>
    <div class="chips">
      ${filtered
        .map(
          (page) =>
            `<a class="chip" href="${escapeAttr(page.path)}">${escapeHtml(page.name)} tier list</a>`,
        )
        .join("")}
    </div>
  </div>
</div></section>

${topPicks(filtered, { heading: `What the top of each ${collection.shortName.toLowerCase()} template looks like` })}

${
  collection.steps?.length
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "How to rank this collection",
    title: `Filling in a ${collection.name.toLowerCase()} tier list template`,
    description:
      "Three rules keep a shared board clear enough that people debate your picks instead of arguing over what the rows mean.",
  })}
  <div class="grid cols-3">${collection.steps
    .map(
      ([title, text], index) => `<div class="card">
      <p class="card-kicker">Step ${index + 1}</p>
      <h3>${escapeHtml(title)}</h3>
      <p class="small muted">${escapeHtml(text)}</p>
    </div>`,
    )
    .join("")}</div>
</div></section>`
    : ""
}

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker({ page: (filtered.length ? filtered : pages).find((page) => page.roster?.some((item) => item.starter)) || filtered[0] || pages[0] })}
  <div class="start-strip" data-templates-next-tools>
    <p class="card-kicker">Switch ranking format or upgrade export resolution</p>
    <div class="chips">
      <a class="chip" href="/tier-list-maker">📊 Blank S–F Tier List Maker →</a>
      <a class="chip" href="/alignment-chart-maker">🧭 3×3 Alignment Chart Maker →</a>
      <a class="chip" href="/blind-rank">🎲 Blind Rank 1–10 →</a>
      <a class="chip" href="/with-friends">🎮 Rank With Friends →</a>
      <a class="chip" href="/4k-tier-list-export">✨ 4K 3850px Watermark-Free Pack ($19 once) →</a>
    </div>
  </div>
</div></section>

${
  collection.faqs?.length
    ? `<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "FAQ", title: `${collection.name} template questions` })}
  <div class="faq">
    ${collection.faqs
      .map(
        ([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><div class="answer"><p>${escapeHtml(answer)}</p></div></details>`,
      )
      .join("")}
  </div>
</div></section>`
    : ""
}

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Browse by category",
    title: "More template hubs",
  })}
  <div class="chips">
    ${categories
      .filter((category) => category.count)
      .map(
        (category) =>
          `<a class="chip" href="/templates/${encodeURIComponent(category.slug)}">${escapeHtml(category.emoji)} ${escapeHtml(category.name)} <span class="n">${category.count}</span></a>`,
      )
      .join("")}
    <a class="chip" href="/4k-tier-list-export">✨ 4K PNG &amp; Stream Export</a>
  </div>
</div></section>

${ctaBand({
  site,
  title: "Need a custom roster or 4K overlay?",
  text: "Start with a blank maker board, upload your own images, or unlock 3850 px transparent 4K exports for videos and streams.",
})}
`;
  return { meta, schema, body, includeMaker: true };
}

function templateCard(page) {
  return `<a class="card template-card" href="/tier-list-maker?list=${encodeURIComponent(page.slug)}">
    <div class="template-cover" data-category="${escapeAttr(page.category)}">${coverArt(page)}</div>
    <div class="template-copy">
      <h3>${escapeHtml(page.name)} template</h3>
      <p class="small muted">${escapeHtml(page.about)}</p>
      <span class="text-link">Use this template →</span>
    </div>
  </a>`;
}

function coverArt(page) {
  const images = TEMPLATE_COVERS[page.slug] || [];
  if (images.length) {
    return `<div class="template-art cover-grid">${images
      .map(
        (src, index) =>
          `<img src="${escapeAttr(src)}" alt="${escapeAttr(page.name)} preview ${index + 1}" width="320" height="320" loading="lazy" decoding="async">`,
      )
      .join("")}</div>`;
  }
  const roster = page.roster || [];
  const byTier = new Map();
  for (const item of roster) {
    const tier = item.starter || "C";
    if (!byTier.has(tier)) byTier.set(tier, item);
  }
  const picks = ["S", "A", "B", "C", "D", "F"]
    .map((tier) => byTier.get(tier))
    .filter(Boolean)
    .slice(0, 4);
  const fallbackTiers = ["S", "A", "B", "C"];
  const rows = picks
    .map((item, index) => {
      const starter = String(item.starter || fallbackTiers[index] || "C").toLowerCase();
      const label = item.starter || "•";
      return `<g>
        <rect class="cover-band cover-${starter}" x="16" y="${60 + index * 23}" width="38" height="17" rx="4"></rect>
        <text class="cover-tier" x="35" y="${72 + index * 23}" text-anchor="middle">${escapeHtml(label)}</text>
        <text class="cover-item" x="62" y="${72 + index * 23}">${escapeHtml(clip(item.name, 28))}</text>
      </g>`;
    })
    .join("");
  return `<svg class="template-art" viewBox="0 0 320 160" role="img" aria-label="${escapeAttr(page.name)} template preview">
    <rect class="cover-bg" x="0" y="0" width="320" height="160"></rect>
    <rect class="cover-accent" x="0" y="0" width="6" height="160"></rect>
    <text class="cover-kicker" x="18" y="26">${escapeHtml(categoryLabel(page.category))}</text>
    <text class="cover-count" x="304" y="26" text-anchor="end">${page.roster.length} items</text>
    <text class="cover-title" x="18" y="48">${escapeHtml(clip(page.name, 30))}</text>
    ${rows}
  </svg>`;
}

function clip(value, max) {
  const text = String(value || "");
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
