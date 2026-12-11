import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema } from "../seo/schema.js";
import { resolveCollections } from "../data/template-collections.js";
import { renderMaker } from "../ui/maker.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { breadcrumbs, ctaBand, faqList, sectionHead } from "../ui/components.js";
import { faqPageSchema, webAppSchema } from "./schema-helpers.js";

const FAQS = [
  [
    "Is a tier maker the same thing as a tier list maker?",
    "Yes. A tier maker, a tier list maker and a tier list creator are three names for one tool: a board where you arrange items into ordered tiers and then share the result. The name changes with the search term, not with the product, so anything written about a tier maker applies to this page.",
  ],
  [
    "What is a tier list website?",
    "A tier list website is a site built around that one job — arranging items into tiers and sharing the result. This one pairs the maker with ready-made boards covering games, anime, movies, music, sports, tech and tabletop, so you can start from a checked roster instead of an empty tray, and the result is still yours to rearrange.",
  ],
  [
    "Can I use the tier list maker without an account?",
    "Yes. Building a board, renaming tiers, saving a share link and exporting the 1400 px PNG all work without signing in. An account only matters if you want several boards tied to one login, and even then the boards you made earlier keep their links.",
  ],
  [
    "Is this tier list maker really free?",
    "Yes. Building, renaming tiers, saving a share link and exporting a PNG cost nothing and need no account. Optional one-time 4K export packs start at $19 ($49 for Creator Lifetime), and are never required to finish or download a board.",
  ],
  [
    "How do I make a tier list on a phone?",
    "Tap an item to select it, then tap a tier to place it. Drag-and-drop also works on desktop. The board reflows into vertical rows on narrow screens, and the export is generated at 1400px (3850px with an optional 4K pack) regardless of screen size.",
  ],
  [
    "Can I add my own items and rename tiers?",
    "Yes. Add any text item from the tray below the board. Click a tier label to rename it, or use Edit to change its name or color. The row arrows move it; the Names toggle hides labels. The board supports up to twelve rows; keeping it near six is usually easier to read.",
  ],
  [
    "What size is the PNG export?",
    "The free export is 1400 pixels wide, sized to fit the board, with no watermark over the items. Optional 4K export packs (from $19 once, or $49 Creator Lifetime) draw the same board at 3850 pixels, can leave the background transparent, and drop the credit line at the foot of the image.",
  ],
  [
    "Does saving a list change the public ranking?",
    "No. Your saved board is yours. The public community vote on a keyword page is a separate board, and saving a personal list never overwrites it.",
  ],
  [
    "Can I embed a tier list on my site?",
    "Yes. Save the board, open its share page, and copy the iframe snippet. The embed is read-only; anyone can remix it into a new board.",
  ],
];

export function renderMakerPage({ site, board, rows = null, pool, title, slug, listId, mode, pages = [], signedIn = false }) {
  const collections = resolveCollections(pages);
  const meta = pageMeta({
    site,
    title: "Free Tier List Maker — Drag, Rank & Share",
    description:
      "Create a tier list free in your browser. Drag or tap items into S, A, B, C, D and F, rename tiers, export a 1400px PNG and share a link. No sign-up required.",
    path: "/tier-list-maker",
    robots: mode === "edit" || mode === "remix" ? "noindex,follow" : "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1",
  });
  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Tier list maker", href: "/tier-list-maker" },
    ]),
    webAppSchema(site),
    faqPageSchema(FAQS),
  ];
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Tier list maker", href: "/tier-list-maker" },
  ])}
  <p class="eyebrow">Free · No sign-up · Works on mobile</p>
  <h1>Tier list maker</h1>
  <p class="lede">Drag items into S through F, rename the rows, add your own picks, then share a link or download a clean PNG. The board is yours; nothing is published until you press Save.</p>
  <div class="row"><span class="badge badge-live"><span class="dot"></span>Live editor below</span><span class="badge">1400px PNG</span><span class="badge">Share link</span><span class="badge">No account needed</span></div>
  <div class="answer-block" data-answer-block>
    <p class="eyebrow">In short</p>
    <p>A tier list maker, a tier maker and a tier list creator are the same tool — a board where you arrange items into ordered tiers and then share the result. The one below runs in your browser: drag or tap items into S through F, rename the rows, add your own picks, then share a link or export a 1400 px PNG. No account, nothing published until you press Save. Starting from a checked roster instead of an empty tray? Open the <a href="/templates">template library</a> or <a href="/tier-lists">browse every board</a>.</p>
  </div>
  <div class="start-strip" data-maker-quick-presets>
    <p class="card-kicker">1-Click starter presets (zero upload · loads straight into editor)</p>
    <div class="chips">
      <a class="chip" href="/tier-list-maker?list=pokebonk" data-track="maker:preset-pokebonk">Pokebonk (79 partners)</a>
      <a class="chip" href="/tier-list-maker?list=bfdi-characters" data-track="maker:preset-bfdi">BFDI Characters (26)</a>
      <a class="chip" href="/tier-list-maker?list=afk-arena" data-track="maker:preset-afk">AFK Arena Heroes (16)</a>
      <a class="chip" href="/tier-list-maker?list=fast-food" data-track="maker:preset-food">Fast Food Showdown</a>
      <a class="chip" href="/tier-list-maker?list=genshin-impact" data-track="maker:preset-genshin">Genshin Impact</a>
    </div>
  </div>
</div>

<section class="section-tight"><div class="wrap">
  <h2 class="sr-only">Edit your tier list</h2>
  ${renderMaker({
    title,
    board,
    rows,
    pool,
    slug,
    listId,
    mode,
    signedIn,
    note: mode === "remix" ? "Remix loaded. Saving creates a new list. Draft stays auto-saved in this browser." : "Drag, or tap an item and then a tier. Draft stays auto-saved locally if you switch tabs.",
  })}
  <div class="start-strip" data-maker-next-tools>
    <p class="card-kicker">Continue after exporting your tier list</p>
    <div class="chips">
      <a class="chip" href="/blind-rank" data-track="maker:next-blind-rank">🎲 Blind Rank 1–10 →</a>
      <a class="chip" href="/alignment-chart-maker" data-track="maker:next-alignment">🧭 3×3 Alignment Chart Maker →</a>
      <a class="chip" href="/with-friends" data-track="maker:next-with-friends">🎮 Live Rank With Friends →</a>
      <a class="chip" href="/templates" data-track="maker:next-templates">📚 Preloaded Roster Templates →</a>
      <a class="chip" href="/4k-tier-list-export" data-track="maker:next-4k">✨ 4K 3850px Transparent PNG ($19 once) →</a>
    </div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Start from a roster",
    title: "Preloaded boards",
    description: "Opening a roster fills the unranked tray with real items. You can still add or remove anything.",
  })}
  <div class="chips">
    ${pages
      .slice(0, 16)
      .map(
        (page) =>
          `<a class="chip" href="/tier-list-maker?list=${encodeURIComponent(page.slug)}">${escapeHtml(page.name)} <span class="n">${page.roster.length}</span></a>`,
      )
      .join("")}
    <a class="chip" href="/tier-lists">All boards</a>
    <a class="chip" href="/tier-list-template">Blank S–F template</a>
    <a class="chip" href="/ranking-maker">Ranking maker</a>
    <a class="chip" href="/4k-tier-list-export">4K PNG export</a>
  </div>
</div></section>

${
  collections.length
    ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Sub-vertical collections",
    title: "Browse templates by genre & fandom",
    description: "Every collection groups checked rosters with custom ranking advice and one-click maker links.",
    action: `<a class="btn btn-sm" href="/templates">All templates</a>`,
  })}
  <div class="chips">
    ${collections
      .map(
        (collection) =>
          `<a class="chip" href="${escapeAttr(collection.path)}">${escapeHtml(collection.emoji)} ${escapeHtml(collection.name)} <span class="n">${collection.count}</span></a>`,
      )
      .join("")}
  </div>
</div></section>`
    : ""
}

<section class="section"><div class="wrap">
  ${sectionHead({ eyebrow: "Features", title: "Everything a tier list needs" })}
  <div class="grid cols-3">
    <div class="card"><p class="card-kicker">01</p><h3>Drag, tap, undo</h3><p class="small muted">Desktop uses drag-and-drop. Mobile uses tap-to-place. Every move is undoable and the draft is kept in your browser.</p></div>
    <div class="card"><p class="card-kicker">02</p><h3>Your rows, your labels</h3><p class="small muted">Rename S through F, add a row, remove a row. The tier colours adapt to the label so the board stays readable.</p></div>
    <div class="card"><p class="card-kicker">03</p><h3>Share or export</h3><p class="small muted">A public link opens without an account. The PNG is drawn in your browser at 1400px and downloads immediately; optional one-time 4K packs (from $19) raise it to 3850px.</p></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="how-it-works">
  ${sectionHead({ eyebrow: "How it works", title: "Three steps, no tutorial" })}
  <div class="steps">
    <div class="step"><div><h3>Add your items</h3><p>Type them into the tray, or open a preloaded roster from a keyword page.</p></div></div>
    <div class="step"><div><h3>Rank them</h3><p>Drag each item into a tier, or select it and tap a tier. Rename rows to fit the topic.</p></div></div>
    <div class="step"><div><h3>Share it</h3><p>Save to get a public link, or export a PNG for a group chat, Discord or a post.</p></div></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="use-cases">
  ${sectionHead({
    eyebrow: "Use-case matrix",
    title: "Best board setups by ranking scenario",
    description: "Match your row count, roster size, and export format to how people will read or debate your board.",
  })}
  <div class="table-wrap">
    <table>
      <thead><tr><th>Scenario</th><th>Rows</th><th>Ideal roster</th><th>Rule to put in the title</th><th>Best output</th></tr></thead>
      <tbody>
        <tr><td>Competitive game patch meta</td><td>S–F (6)</td><td>15–40 picks</td><td>State mode and patch date (e.g., Solo Queue, 1v1, Raid DPS)</td><td>Share link + 1400 px PNG</td></tr>
        <tr><td>Anime, movie or album debate</td><td>S–D (5)</td><td>12–24 titles</td><td>Pick one lens: rewatch value, writing, or hype</td><td>1400 px PNG for group chat</td></tr>
        <tr><td>YouTube video or Twitch overlay</td><td>S–F (6)</td><td>18–35 items</td><td>Short item labels so text stays legible at 1080p</td><td>4K 3850 px or transparent PNG</td></tr>
        <tr><td>Food, snacks or travel group chat</td><td>S–F (6)</td><td>10–18 items</td><td>Define price or everyday craving so S tier means something</td><td>Public link so friends remix</td></tr>
        <tr><td>Classroom, book club or team retro</td><td>4 custom rows</td><td>8–16 topics</td><td>Rename rows to Must Keep / Try / Revisit / Drop</td><td>Saved read-only embed or PNG</td></tr>
        <tr><td>Two-axis trade-off (quality vs cost)</td><td>3×3 grid</td><td>9–18 items</td><td>Switch to the <a href="/alignment-chart-maker">alignment chart maker</a> when two qualities compete</td><td>1200×1200 alignment PNG</td></tr>
      </tbody>
    </table>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="calibration-guide">
  ${sectionHead({
    eyebrow: "Practical guide",
    title: "Four habits that make a tier list worth debating",
    description: "Most boards fail because every pick gets pushed into S or A. Use this quick calibration loop before hitting export.",
  })}
  <div class="grid cols-2">
    <div class="card"><h3>1. Name one yardstick first</h3><p class="small muted">“Best characters” invites circular arguments. “Best blind picks in solo queue” or “Best comfort rewatches” gives every tier a testable meaning.</p></div>
    <div class="card"><h3>2. Anchor C tier before filling S</h3><p class="small muted">Place three average, baseline items in C tier first. Once average is visible on screen, S tier stops absorbing half the roster.</p></div>
    <div class="card"><h3>3. Cap S tier at 10–15%</h3><p class="small muted">On a 25-item board, two to four S-tier picks keep the top row sharp. If ten items sit in S, split the top band or tighten the rule.</p></div>
    <div class="card"><h3>4. Keep labels short for mobile &amp; PNG</h3><p class="small muted">Use recognizable short names in chips and put patch notes or role qualifiers in the board title so exported images stay clean on phones.</p></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="export-specs">
  ${sectionHead({
    eyebrow: "Finished output specs",
    title: "Free 1400 px PNG vs One-Time 4K Creator Export",
    description: "Every board exports free at 1400 px with no login. Need crisp 3850 px YouTube thumbnails or transparent Twitch overlays? Unlock one-time 4K packs with zero monthly subscription.",
  })}
  <div class="grid cols-2">
    <div class="card">
      <p class="card-kicker">Free · $0 · No sign-up</p>
      <h3>1400 px Standard PNG &amp; Share Link</h3>
      <p class="small muted">Clean 1400 px board PNG rendered locally in your browser, custom S–F row names, undo history, browser draft recovery, and an instant public share URL.</p>
    </div>
    <div class="card">
      <p class="card-kicker">One-Time Creator Pack · From $19 (or $49 Lifetime)</p>
      <h3>3850 px 4K &amp; Transparent Stream Overlay PNG</h3>
      <p class="small muted">Built for YouTube thumbnails, OBS overlays, and client decks: razor-sharp 3850 px width, optional transparent background, zero footer credit line, commercial usage rights, and one-time payment that never auto-renews. <a href="/4k-tier-list-export">Compare 4K export specs →</a></p>
    </div>
  </div>
</div></section>

<section class="section"><div class="wrap narrow" id="faq">
  ${sectionHead({ eyebrow: "FAQ", title: "Maker questions" })}
  ${faqList(FAQS)}
</div></section>

${ctaBand({
  site,
  title: "Prefer to start from a board?",
  text: "Open any published tier list, then remix its roster into your own version.",
})}
`;
  return { meta, schema, body, includeMaker: true };
}

export function blankBoard() {
  return {
    S: [],
    A: [],
    B: [],
    C: [],
    D: [],
    F: [],
    unranked: ["Pizza", "Sushi", "Burgers", "Tacos", "Ramen", "Donuts"].map((name) => ({ name })),
  };
}
