import { escapeHtml } from "../ui/escape.js";
import {
  ctaBand,
  faqList,
  keywordCard,
  scoreMeter,
  sectionHead,
  tierBoard,
} from "../ui/components.js";
import { renderMaker } from "../ui/maker.js";
import { pageMeta } from "../seo/meta.js";
import { faqPageSchema, webAppSchema, webSiteSchema } from "./schema-helpers.js";

const FAQS = [
  [
    "What are tier lists and how do they work?",
    "Tier lists group games, anime, characters or foods into horizontal S–F bands. Compare dated starter boards, view separate community votes (3+ votes per item), or build and share your own tier list in the browser.",
  ],
  [
    "Where can I browse popular tier lists and starter templates?",
    "Search every published board in the All Tier Lists directory, load pre-built rosters from Templates, start from a blank template, or try Blind Rank 1–10 and the 3×3 alignment chart.",
  ],
  [
    "Is the tier list maker free?",
    "Yes. The tier list maker, public boards, community votes and standard PNG export are free with no account required.",
  ],
  [
    "Do I need an account to save a tier list?",
    "No. Saving generates a public share link right away, and your editing key stays in the browser. Sign in only if you want cross-device edits.",
  ],
  [
    "How are tier list rankings decided?",
    "Editorial starter rankings are dated; live community votes stay separate and require at least three votes per item before assigning a tier.",
  ],
  [
    "Can I share or embed a tier list?",
    "Yes. Every saved tier list gets a public share link, a downloadable PNG image and a read-only iframe embed with one-click remixing.",
  ],
  [
    "What do S, A, B, C, D and F mean?",
    "S is the top tier above A, followed by A (excellent), B (solid), C (average), D (below average) and F (bottom tier).",
  ],
];

export function renderHome({ site, pages, categories, updated }) {
  const featured = [...pages].sort((a, b) => b.score - a.score).slice(0, 6);
  const sample = pages.find((page) => page.slug === "genshin-impact") || pages[0];
  const sampleBoard = sample
    ? {
        S: (sample.board.S || []).slice(0, 3),
        A: (sample.board.A || []).slice(0, 3),
        B: (sample.board.B || []).slice(0, 3),
        C: (sample.board.C || []).slice(0, 2),
        D: [],
        F: [],
        unranked: [],
      }
    : { S: [], A: [], B: [], C: [], D: [], F: [], unranked: [] };
  const totalItems = pages.reduce((sum, page) => sum + page.roster.length, 0);
  const meta = pageMeta({
    site,
    title: "Tier List Maker — Create & Share Tier Lists Free",
    description:
      "Make a tier list free in your browser. Drag items into S, A, B, C, D and F, compare community rankings for games, anime and movies, then share a link or PNG.",
    path: "/",
  });
  const schema = [
    webSiteSchema(site),
    webAppSchema(site),
    faqPageSchema(FAQS),
  ];
  const body = `
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <p class="eyebrow">Free · No sign-up · English</p>
      <h1>Make tier lists free.<br>Rank anything.</h1>
      <p class="lede">A tier list maker that works on the first click, plus public boards for the games, shows and snacks people argue about. Drag, tap, share a link, export a PNG.</p>
      <div class="hero-actions">
        <a class="btn btn-primary" href="/tier-list-maker" data-track="hero:maker">Make a tier list</a>
        <a class="btn" href="/tier-lists" data-track="hero:browse">Browse ${pages.length} tier lists</a>
      </div>
      <div class="hero-proof">
        <span><b>${pages.length}</b> published boards</span>
        <span><b>${totalItems}</b> rankable items</span>
        <span><b>0</b> accounts required</span>
      </div>
      <nav class="chips" aria-label="Featured topics">${["pokebonk", "bfdi-characters", "z-universe-energy-burst", "aba", "anime-dimensions"].map((slug) => pages.find((page) => page.slug === slug)).filter(Boolean).map((page) => `<a class="chip" href="${page.path}">${escapeHtml(page.name)} tier list</a>`).join("")}</nav>
      <a class="small" href="/tier-lists#board-search">Search topics and templates →</a>
    </div>
    <div class="hero-board">
      <div class="between">
        <span class="badge badge-live"><span class="dot"></span>Starter board</span>
        ${sample ? `<a class="small muted" href="${sample.path}">${escapeHtml(sample.name)} →</a>` : ""}
      </div>
      <div class="stack-sm">
        ${tierBoard({ board: sampleBoard, compact: true, showUnranked: false })}
      </div>
      <p class="tiny muted">The starter board is editorial and dated. Community votes are separate and live.</p>
    </div>
  </div>
</section>

${sample ? `<section class="section-tight" id="maker"><div class="wrap">
  ${sectionHead({
    eyebrow: "Rank it here",
    title: `Start from the ${sample.name} board`,
    description: "The rows in the corner are the comparison. This is the same roster, already placed, ready to drag. Saving makes your own list and does not change the public board.",
  })}
  ${renderMaker({
    title: `${sample.name} Tier List`,
    board: sampleBoard,
    pool: sampleBoard.unranked || [],
    slug: sample.slug,
    mode: "new",
    note: "Drag a name, or tap it and then tap a tier.",
  })}
</div></section>` : ""}

<section class="section-tight">
  <div class="wrap">
    ${sectionHead({
      eyebrow: "Trending boards",
      title: "What people are ranking now",
      description: "Ordered by the site's trend score, which is built from Google Trends related searches for “tier list” and refreshed daily.",
      action: `<a class="btn btn-sm" href="/trending">See the trend log</a>`,
    })}
    <div class="grid cols-3">
      ${featured.map((page) => keywordCard(page)).join("") || `<div class="empty">No pages are published yet. Open the maker and build the first board.</div>`}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    ${sectionHead({
      eyebrow: "Categories",
      title: "Browse tier lists by category",
      description: "Explore published tier lists across games, anime, movies and food.",
    })}
    <div class="grid cols-4">
      ${categories
        .map(
          (category) => `<a class="card card-hover" href="/tier-lists/${category.slug}">
            <p class="card-kicker">${escapeHtml(category.emoji)} ${category.count} boards</p>
            <h3>${escapeHtml(category.name)}</h3>
            <p class="small muted">${escapeHtml(category.blurb)}</p>
            <span class="small">Browse →</span>
          </a>`,
        )
        .join("") || `<div class="empty">Nothing has been published yet.</div>`}
    </div>
  </div>
</section>

<section class="section">
  <div class="wrap">
    <div class="panel">
      <div class="detail-grid">
        <div>
          <p class="eyebrow">Tier list maker</p>
          <h2>Build a tier list in under a minute</h2>
          <p class="lede">Drag on desktop or tap-to-place on mobile. Rename S–F rows, add custom images, undo any move and export a clean PNG with zero login wall.</p>
          <div class="hero-actions">
            <a class="btn btn-primary" href="/tier-list-maker">Open tier list maker</a>
            <a class="btn" href="/blind-rank">Try Blind Rank 1–10</a>
            <a class="btn" href="/alignment-chart-maker">3×3 alignment chart</a>
          </div>
        </div>
        <div class="card">
          <p class="card-kicker">Why creators use tier-list.org</p>
          <ul class="prose">
            <li>No sign-up wall before your first drag.</li>
            <li>Dated starter boards kept separate from live community votes.</li>
            <li>Instant public share links, embeds and PNG exports.</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section-tight">
  <div class="wrap">
    ${sectionHead({
      eyebrow: "Recently reviewed",
      title: "Recently updated tier lists",
      description: "Checked starter boards with current item counts.",
    })}
    <div class="list">
      ${updated
        .slice(0, 4)
        .map(
          (page) => `<div class="list-item">
            <div><a href="${page.path}">${escapeHtml(page.name)} Tier List</a></div>
            <div class="row">${scoreMeter(page.score)}<span class="badge">${page.roster.length} items</span></div>
          </div>`,
        )
        .join("") || `<div class="empty">Nothing has been published yet.</div>`}
    </div>
  </div>
</section>

<section class="section-tight">
  <div class="wrap">
    ${sectionHead({ eyebrow: "Popular searches", title: "Jump straight in" })}
    <div class="chips">
      ${[
        ...featured,
        ...["z-universe-energy-burst", "aba", "pokebonk", "bfdi-characters", "anime-dimensions", "afk-arena", "bleach-brave-souls", "animal-crossing"]
          .map((slug) => pages.find((page) => page.slug === slug))
          .filter((page) => page && !featured.some((entry) => entry.slug === page.slug)),
      ]
        .map((page) => `<a class="chip" href="${page.path}">${escapeHtml(page.name)} tier list <span class="n">${page.roster.length}</span></a>`)
        .join("")}
      <a class="chip" href="/acnh-tier-list">ACNH tier list <span class="n">417</span></a>
      <a class="chip" href="/templates">Starter templates</a>
      <a class="chip" href="/tier-list-maker">Custom tier list maker</a>
      <a class="chip" href="/alignment-chart-maker">Alignment chart maker</a>
      <a class="chip" href="/tier-lists">All tier lists <span class="n">${pages.length}</span></a>
    </div>
  </div>
</section>

<section class="section-tight">
  <div class="wrap stack-sm">
    ${sectionHead({
      eyebrow: "Practical examples",
      title: "Popular tier lists and ranking formats",
      description: `Compare ${pages.length} published tier lists (${totalItems} named items) or open a dedicated workflow for blank templates, custom rankings and blind 1–10 runs.`,
      action: `<a class="btn btn-sm" href="/tier-lists">Explore all tier lists</a>`,
    })}
    <div class="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Format</th>
            <th>Best for</th>
            <th>How it works</th>
            <th>Start here</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row"><a href="/tier-lists">Published tier lists</a></th>
            <td>Comparing games, anime, movies, music &amp; food</td>
            <td>Dated starter rosters with separate live community votes (3+ votes per item) and one-click remixing.</td>
            <td><a href="/tier-lists">Browse ${pages.length} boards →</a></td>
          </tr>
          <tr>
            <th scope="row"><a href="/tier-list-template">Blank &amp; starter tier list templates</a></th>
            <td>Custom row labels, class debates &amp; team workshops</td>
            <td>Rename S–F rows, pick tier colours, upload your own images and export a free 1400 px PNG.</td>
            <td><a href="/tier-list-template">Open template →</a></td>
          </tr>
          <tr>
            <th scope="row"><a href="/ranking-maker">Visual ranking maker</a></th>
            <td>Creators, reviewers &amp; ranked shortlists</td>
            <td>Drag on desktop or tap-to-place on mobile with instant Undo, share links and read-only embeds.</td>
            <td><a href="/ranking-maker">Open ranking maker →</a></td>
          </tr>
          <tr>
            <th scope="row"><a href="/blind-rank">Blind Rank 1–10</a></th>
            <td>Quick challenge runs &amp; stream segments</td>
            <td>Place random items from published rosters into slots 1–10 one at a time without moving earlier picks.</td>
            <td><a href="/blind-rank">Play blind rank →</a></td>
          </tr>
          <tr>
            <th scope="row"><a href="/templates">Starter template library</a></th>
            <td>Skipping manual typing on popular rosters</td>
            <td>Pick a checked roster by category or collection and open it directly in the interactive editor.</td>
            <td><a href="/templates">Browse templates →</a></td>
          </tr>
        </tbody>
      </table>
    </div>
    <nav class="chips" aria-label="Tier list guides and tools">
      <a class="chip" href="/blog/tier-list-examples">Tier list examples guide</a>
      <a class="chip" href="/blog/what-is-a-tier-list">What is a tier list?</a>
      <a class="chip" href="/blog/s-tier-meaning">S-tier meaning</a>
      <a class="chip" href="/4k-tier-list-export">4K PNG &amp; transparent export</a>
      <a class="chip" href="/alignment-chart-maker">3×3 alignment chart maker</a>
    </nav>
  </div>
</section>

<section class="section">
  <div class="wrap narrow">
    ${sectionHead({ eyebrow: "FAQ", title: "Tier list maker FAQ" })}
    ${faqList(FAQS)}
  </div>
</section>

${ctaBand({ site })}
`;
  return { meta, schema, body, includeMaker: true };
}
