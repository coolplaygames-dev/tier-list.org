import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, collectionSchema } from "../seo/schema.js";
import { resolveCollections } from "../data/template-collections.js";
import { makerLandingHref, searchMakerLandings } from "../data/maker-landings.js";
import { categoryCopyFor } from "../content/category-copy.js";
import { TIERS } from "../data/keywords.js";
import { breadcrumbs, ctaBand, faqList, keywordCard, sectionHead, topPicks } from "../ui/components.js";
import { liveBoardAndMaker } from "../ui/live-board.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";
import { searchBoards } from "../content/search.js";

// The directory is one of the 36 URLs this property shows in Search, and it had
// no conclusion of its own: a searcher landed on an H1 and a wall of chips. The
// count, the category split and the two-ranking rule are all facts the page
// already renders, so the answer can be stated without a new claim.
export function directoryAnswer({ pages, categories }) {
  const groups = categories.filter((category) => category.pages.length);
  const items = pages.reduce((sum, page) => sum + (page.roster?.length || 0), 0);
  const grouped = String(items).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const top = [...groups].sort((a, b) => b.count - a.count).slice(0, 2);
  const split = top.length < 2 ? "" : ` ${top[0].name} carries ${top[0].count} of them and ${top[1].name} ${top[1].count}.`;
  return `tier-list.org publishes ${pages.length} tier lists across ${groups.length} categories, covering ${grouped} named items.${split} Editorial opinions and community votes stay separate; unverified rosters remain unranked. Community tiers require three votes per item, and source checks are labelled separately from human review. Each roster opens in a free drag-and-drop maker, and a finished board exports as a PNG without an account.`;
}

export function renderDirectory({ site, pages, categories, query = "", activeCategory = "" }) {
  query = String(query).slice(0, 80);
  const visible = searchBoards(pages, query, activeCategory);
  const matchingMakers = query ? searchMakerLandings(query, activeCategory, pages) : [];
  const searching = Boolean(query || activeCategory);
  const meta = pageMeta({
    site,
    title: "Tier List Directory — All Tier Lists for Games & Anime",
    description:
      "Browse every published tier list: games, anime, movies, music, food, sports, tech and memes. Each page has a dated starter board, live votes and a free maker.",
    path: "/tier-lists",
    robots: searching ? "noindex,follow" : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
  });
  const directoryFaqs = [
    [
      "How many tier lists are in the directory?",
      `The directory currently publishes ${pages.length} verified tier lists across ${categories.filter((c) => c.count).length} categories, each with at least 10 named items ready to drag into S–F rows.`,
    ],
    [
      "How do editorial starter boards differ from live community votes?",
      "Every board separates its dated editorial starter placement (or unranked neutral roster) from live community votes. An item earns a community tier only after at least three recorded votes.",
    ],
    [
      "Can I open any directory board in the tier list maker without signing in?",
      "Yes. Click Make your own on any board to load its full roster into the drag-and-drop maker, customize labels, save a public share link, or download a clean 1400 px PNG with zero login.",
    ],
    [
      "How do I find a specific game or anime tier list quickly?",
      "Use the directory search box with either the full title or a common community alias (such as ABA, BFDI, Pokebonk, or AFK Arena), or jump into a genre hub like Gaming or Anime & Manga.",
    ],
    [
      "Are high-resolution 4K exports available for boards in this directory?",
      "Yes. Free 1400 px PNG exports work on every board. Creators who want watermark-free 3850 px 4K PNGs or transparent stream overlays can unlock a one-time pack from $19 ($49 Creator Lifetime) with no subscription.",
    ],
  ];
  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Tier lists", href: "/tier-lists" },
    ]),
    collectionSchema({
      site,
      name: "All tier lists",
      description: "Every published tier list on the site.",
      path: "/tier-lists",
      pages,
    }),
    ...(!searching ? [faqPageSchema(directoryFaqs)] : []),
  ];
  const groups = categories.map((category) => ({ ...category, pages: visible.filter((page) => page.category === category.slug) }))
    .map((category) => ({ ...category, count: category.pages.length })).filter((category) => category.pages.length);
  const collections = searching ? [] : resolveCollections(pages);
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Tier lists", href: "/tier-lists" },
  ])}
  <p class="eyebrow">Directory</p>
  <h1>Every tier list</h1>
  <p class="lede">${pages.length} published boards. Compare editorial opinions where available, explore unranked rosters and make your own list. Community votes are separate.</p>
  <form action="/tier-lists" method="get" class="stack-sm" role="search">
    <label for="board-search">Find a topic or alias</label>
    <input id="board-search" type="search" name="q" maxlength="80" value="${escapeHtml(query)}" placeholder="Pokebonk, BFDI, ABA…">
    <label for="board-category">Category</label>
    <select id="board-category" name="category"><option value="">All categories</option>${categories.map((category) => `<option value="${escapeHtml(category.slug)}"${category.slug === activeCategory ? " selected" : ""}>${escapeHtml(category.name)}</option>`).join("")}</select>
    <div class="row"><button type="submit" class="btn btn-primary">Search boards</button>${searching ? '<a class="btn" href="/tier-lists">Clear search</a>' : ""}</div>
    ${searching ? `<p role="status">${visible.length} matching boards</p>` : ""}
  </form>
  <div class="chips">
    ${categories
      .map(
        (category) =>
          `<a class="chip" href="/tier-lists/${category.slug}">${escapeHtml(category.emoji)} ${escapeHtml(category.name)} <span class="n">${category.count}</span></a>`,
      )
      .join("")}
    <a class="chip" href="/4k-tier-list-export">✨ 4K PNG export</a>
    <a class="chip" href="/tier-list-template">🧩 Tier list templates</a>
    <a class="chip" href="/ranking-maker">⚡ Ranking maker</a>
    <a class="chip" href="/blind-rank">🎲 Blind rank</a>
    <a class="chip" href="/templates">📚 Starter packs</a>
    <a class="chip" href="/blog">📝 Ranking guides</a>
    <a class="chip" href="/b42-map-project-zomboid">🗺️ PZ B42 interactive map</a>
    <a class="chip" href="/fgo-material-simulator">🧮 FGO material simulator</a>
  </div>
  ${
    collections.length
      ? `<div class="chips">
    ${collections
      .map(
        (collection) =>
          `<a class="chip" href="${escapeAttr(collection.path)}">${escapeHtml(collection.emoji)} ${escapeHtml(collection.name)} <span class="n">${collection.count}</span></a>`,
      )
      .join("")}
  </div>`
      : ""
  }
  <section class="article-summary" id="answer" aria-label="Quick answer">
    <p class="card-kicker">Quick answer</p>
    <div class="prose"><p class="answer-verdict">${escapeHtml(directoryAnswer({ pages, categories }))}</p></div>
  </section>
</div>

${searching ? "" : `<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker({ page: pages.find((page) => page.roster?.some((item) => item.starter)) || pages[0] })}
  <div class="start-strip" data-directory-next-tools>
    <p class="card-kicker">More interactive ranking tools</p>
    <div class="chips">
      <a class="chip" href="/tier-list-maker">📊 Custom Tier List Maker →</a>
      <a class="chip" href="/alignment-chart-maker">🧭 3×3 Alignment Chart Maker →</a>
      <a class="chip" href="/blind-rank">🎲 Blind Rank 1–10 →</a>
      <a class="chip" href="/with-friends">🎮 Live Rank With Friends →</a>
      <a class="chip" href="/4k-tier-list-export">✨ 4K 3850px Transparent PNG ($19 once) →</a>
    </div>
  </div>
</div></section>`}

${
  matchingMakers.length
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Interactive makers",
    title: "Matching preset tier list makers",
    description: "Open a pre-loaded roster directly in the S–F editor with mode filter tags.",
  })}
  <div class="chips">
    ${matchingMakers
      .map((entry) => `<a class="chip" href="${escapeAttr(makerLandingHref(entry))}">${escapeHtml(entry.h1)}</a>`)
      .join("")}
  </div>
</div></section>`
    : ""
}

${groups.length ? groups
  .map(
    (category) => `<section class="section-tight"><div class="wrap">
      ${sectionHead({
        eyebrow: `${category.count} boards`,
        title: category.name,
        description: category.blurb,
        action: `<a class="btn btn-sm" href="/tier-lists/${category.slug}">Category page</a>`,
      })}
      <div class="grid cols-3">${category.pages.slice(0, searching ? category.pages.length : 9).map((page) => keywordCard(page, { showCategory: false })).join("")}</div>
      ${!searching && category.pages.length > 9 ? `<div class="chips">${category.pages.slice(9).map((page) => `<span class="chip"><a href="${escapeAttr(page.path)}">${escapeHtml(page.name)} tier list</a><span class="n">${page.roster.length}</span></span>`).join("")}</div>` : ""}
    </div></section>`,
  )
  .join("") : `<section class="section-tight"><div class="wrap"><div class="empty">No matching boards. Try a shorter topic, remove the category filter, or <a href="/tier-list-maker">make your own board</a>. Explore <a href="/tier-list/pokebonk">Pokebonk</a>, <a href="/tier-list/bfdi-characters">BFDI</a>, or <a href="/tier-list/aba">ABA</a>.</div></div></section>`}

${!searching && groups.length ? `<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({
    eyebrow: "Directory overview",
    title: "Tier list categories & roster depth",
    description: "Compare board counts, named items, and flagship starter boards across every active category.",
  })}
  <div class="table-wrap">
    <table>
      <thead><tr><th>Category</th><th>Boards</th><th>Named items</th><th>Flagship board</th></tr></thead>
      <tbody>
        ${groups.map((cat) => {
          const catItems = cat.pages.reduce((s, p) => s + (p.roster?.length || 0), 0);
          const lead = cat.pages[0];
          return `<tr><th scope="row"><a href="/tier-lists/${escapeAttr(cat.slug)}">${escapeHtml(cat.name)}</a></th><td class="num">${cat.count}</td><td class="num">${catItems}</td><td>${lead ? `<a href="${escapeAttr(lead.path)}">${escapeHtml(lead.name)} tier list</a>` : "—"}</td></tr>`;
        }).join("")}
      </tbody>
    </table>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="directory-faq">
  ${sectionHead({ eyebrow: "FAQ", title: "Tier lists directory questions" })}
  ${faqList(directoryFaqs)}
</div></section>` : ""}

${ctaBand({
  site,
  title: "Nothing here fits?",
  text: "The maker starts blank. Add your own items, rank them, and publish a board that does not exist yet.",
})}
`;
  return { meta, schema, body, includeMaker: true };
}

// Answer engines lift a self-contained paragraph; a page of chips and cards
// gives them nothing to quote. This one names the real boards and the real
// rule (three votes), so it is true of this category alone. `categoryAnswer`
// must stay inside the 134–167 word window the citability scorer treats as
// ideal — tests/unit.test.mjs fails if a sentence pushes it out.
export function categoryAnswer(category, pages) {
  const label = category.name.toLowerCase();
  const names = pages.slice(0, 3).map((page) => page.name);
  const listed = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  const items = pages.reduce((sum, page) => sum + (page.roster?.length || 0), 0);
  // Quoted paragraphs read better with thousands separators, and the regex is
  // deterministic across the Worker runtime and Node.
  const grouped = String(items).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return `A ${label} tier list ranks ${label} options from best to worst in labelled rows, usually S, A, B, C, D and F. S means best in class, F means skip it, and the letters between separate reliable picks from situational ones. tier-list.org publishes ${pages.length} ${label} boards covering ${grouped} named items, including ${listed}. Editorial opinions and community votes stay separate; unverified rosters remain unranked. Community tiers require three votes per item, and source checks are labelled separately from human review. Nothing on a board is locked. Each roster opens in a free drag-and-drop maker where you can rename tiers, add your own entries and export a 1400-pixel PNG without an account, and a shared link reopens the board you built on any device. Each page prints when its board was last checked, so you can judge how current a ranking is.`;
}

function formatCategoryDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function starterHighlights(page, limit = 3) {
  const picks = (page.roster || [])
    .filter((item) => item.starter)
    .sort((left, right) => TIERS.indexOf(left.starter) - TIERS.indexOf(right.starter))
    .slice(0, limit)
    .map((item) => `${item.name} (${item.starter})`);
  return picks.length ? picks.join(", ") : "Community & maker ranked";
}

function renderCategoryComparisonTable(copy, pages) {
  if (!copy?.featuredCompareSlugs?.length) return "";
  const bySlug = new Map(pages.map((page) => [page.slug, page]));
  const rows = copy.featuredCompareSlugs.map((slug) => bySlug.get(slug)).filter(Boolean);
  const selected = rows.length >= 3 ? rows : pages.slice(0, 8);
  if (!selected.length) return "";
  return `<section class="section-tight" id="category-compare"><div class="wrap stack-sm">
  ${sectionHead({
    eyebrow: copy.compareEyebrow,
    title: copy.compareTitle,
    description: copy.compareDescription,
  })}
  <div class="table-wrap">
    <table>
      <thead><tr><th>Board</th><th>Roster</th><th>Type</th><th>Top starter picks</th><th>Last checked</th></tr></thead>
      <tbody>
        ${selected
          .map((page) => {
            const ranked = page.roster?.some((item) => item.starter);
            const checked = formatCategoryDate(page.reviewedAt || page.sourceCheckedAt);
            return `<tr>
              <th scope="row"><a href="${escapeAttr(page.path)}">${escapeHtml(page.name)} tier list</a></th>
              <td class="num">${page.roster.length} items</td>
              <td>${ranked ? "Editorial + Community" : "Unranked roster"}</td>
              <td>${escapeHtml(starterHighlights(page))}</td>
              <td>${escapeHtml(checked || "Editable roster")}</td>
            </tr>`;
          })
          .join("")}
      </tbody>
    </table>
  </div>
</div></section>`;
}

function renderCategoryMethodology(copy, category) {
  if (!copy?.methodology?.length) return "";
  return `<section class="section-tight" id="category-method"><div class="wrap stack">
  ${sectionHead({
    eyebrow: copy.overviewEyebrow,
    title: copy.overviewTitle,
    description: copy.overviewIntro,
  })}
  <div class="grid cols-3">
    ${copy.methodology
      .map(
        (item) => `<div class="card">
      <p class="card-kicker">${escapeHtml(item.kicker)}</p>
      <h3>${escapeHtml(item.title)}</h3>
      <p class="small muted">${escapeHtml(item.body)}</p>
    </div>`,
      )
      .join("")}
  </div>
  ${
    copy.templateLinkLabel
      ? `<div class="card between">
    <div>
      <h3>${escapeHtml(copy.templateLinkTitle)}</h3>
      <p class="small muted">${escapeHtml(copy.templateLinkBody)}</p>
    </div>
    <a class="btn btn-sm" href="/templates/${escapeAttr(category.slug)}">${escapeHtml(copy.templateLinkLabel)} →</a>
  </div>`
      : ""
  }
</div></section>`;
}

export function renderCategory({ site, category, pages, categories }) {
  const indexable = pages.length >= 3;
  const copy = categoryCopyFor(category.slug);
  const meta = pageMeta({
    site,
    title: `${category.name} Tier Lists — Rankings & Makers`,
    description: `${pages.length} ${category.name.toLowerCase()} tier lists with dated starter boards, live community votes and a free maker. Compare the rosters, then rank your own and export a PNG.`,
    path: `/tier-lists/${category.slug}`,
    robots: indexable ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" : "noindex,follow",
  });
  const faqs = copy?.faqs
    ? copy.faqs(category, pages)
    : [
        [
          `How many ${category.name.toLowerCase()} tier lists are there?`,
          `There are ${pages.length} published boards in this category right now. The list grows when a keyword passes review; it is not padded with empty template pages.`,
        ],
        [
          "How is each category board ranked?",
          "Each page has a dated starter board and a separate community vote. An item gets a community tier after three votes. The page shows both, so you can see where the editorial pass and the readers disagree.",
        ],
        [
          "Can I make my own board in this category?",
          `Yes. Open the maker, start from any ${category.name.toLowerCase()} roster or a blank board, then share a link or download a PNG. No account is required for the image export.`,
        ],
      ];
  const schema = [
    collectionSchema({
      site,
      name: `${category.name} tier lists`,
      description: category.blurb,
      path: `/tier-lists/${category.slug}`,
      pages,
    }),
    faqPageSchema(faqs),
  ];
  const trail = [
    { label: "Home", href: "/" },
    { label: "Tier lists", href: "/tier-lists" },
    { label: category.name, href: `/tier-lists/${category.slug}` },
  ];
  const featuredSlugs =
    category.slug === "gaming"
      ? ["sf6", "z-universe-energy-burst", "aba", "pokebonk", "anime-dimensions"]
      : category.slug === "anime-manga"
        ? ["bfdi-characters", "haikyuu-characters", "one-piece-arcs", "anime", "manga"]
        : [];
  const featuredCategoryPages = featuredSlugs
    .map((slug) => pages.find((page) => page.slug === slug))
    .filter(Boolean);
  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <p class="eyebrow">${escapeHtml(category.emoji)} Category</p>
  <h1>${escapeHtml(category.name)} tier lists</h1>
  <p class="lede">${escapeHtml(category.intro)}</p>
  <div class="row"><span class="badge">${pages.length} boards</span><span class="badge">${pages.reduce((sum, page) => sum + page.roster.length, 0)} items</span></div>
</div>

<section class="section-tight"><div class="wrap">
  <div class="answer-block" data-answer-block>
    <p class="eyebrow">In short</p>
    <p>${escapeHtml(categoryAnswer(category, pages))}</p>
  </div>
</div></section>

${
  featuredCategoryPages.length
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Popular rosters",
    title: `Featured ${category.name.toLowerCase()} tier lists`,
    description: "Jump directly to frequently searched rosters with full source notes, live community votes and a free browser maker.",
  })}
  <div class="chips">
    ${featuredCategoryPages
      .map(
        (page) =>
          `<a class="chip" href="${escapeAttr(page.path)}">${escapeHtml(page.name)} tier list <span class="n">${page.roster.length}</span></a>`,
      )
      .join("")}
  </div>
</div></section>`
    : ""
}

${renderCategoryComparisonTable(copy, pages)}

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: `${pages.length} boards`,
    title: `Every ${category.name.toLowerCase()} tier list`,
    description:
      "Each card opens a dated editorial board with a separate community vote. The chips are that board's top picks — open it to see the full roster and to rank your own version.",
  })}
  <div class="grid cols-3">${pages.slice(0, 18).map((page) => keywordCard(page, { showCategory: false })).join("")}</div>
  ${pages.length > 18 ? `<div class="stack-sm"><h3>All ${pages.length} ${escapeHtml(category.name.toLowerCase())} tier lists A–Z</h3><div class="chips">${pages.slice(18).map((page) => `<span class="chip"><a href="${escapeAttr(page.path)}">${escapeHtml(page.name)} tier list</a><span class="n">${page.roster.length}</span></span>`).join("")}</div></div>` : ""}
</div></section>

${topPicks(pages, { heading: `What the top of each ${category.name.toLowerCase()} board looks like` })}

${renderCategoryMethodology(copy, category)}

<section class="section-tight"><div class="wrap">
  ${sectionHead({ eyebrow: "Other categories", title: "Keep browsing" })}
  <div class="chips">
    ${categories
      .filter((entry) => entry.slug !== category.slug && entry.count)
      .map(
        (entry) =>
          `<a class="chip" href="/tier-lists/${entry.slug}">${escapeHtml(entry.emoji)} ${escapeHtml(entry.name)} <span class="n">${entry.count}</span></a>`,
      )
      .join("")}
    <a class="chip" href="/tier-lists">All boards</a>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "FAQ", title: `${category.name} questions` })}
  <div class="faq">
    ${faqs
      .map(
        ([question, answer]) => `<details><summary>${escapeHtml(question)}</summary><div class="answer"><p>${escapeHtml(answer)}</p></div></details>`,
      )
      .join("")}
  </div>
</div></section>

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker({ page: pages.find((page) => page.roster?.some((item) => item.starter)) || pages[0] })}
</div></section>

${ctaBand({ site })}
`;
  return { meta, schema, body, includeMaker: true };
}
