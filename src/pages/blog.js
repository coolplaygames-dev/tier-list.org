import { BLOG_POSTS, postPath, readingTime, relatedPosts } from "../content/blog.js";
import { KEYWORD_BY_SLUG } from "../data/keywords.js";
import { RETIRED_PAGES } from "../data/curation.js";
import { pageMeta } from "../seo/meta.js";
import { articleSchema, breadcrumbSchema, collectionSchema, faqSchema } from "../seo/schema.js";
import { breadcrumbs, ctaBand, sectionHead, tierBoard } from "../ui/components.js";
import { liveBoardAndMaker } from "../ui/live-board.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { renderMaker } from "../ui/maker.js";
import { blankBoard } from "./maker.js";

const POPULAR_DISCOVERY_SLUGS = [
  "genshin-impact",
  "warframe",
  "aba",
  "bfdi-characters",
  "valorant",
  "one-piece-arcs",
  "pokebonk",
  "fruit",
];

export function renderBlogIndex({ site }) {
  const posts = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));
  const comparisons = posts.filter((post) => post.category === "Comparisons");
  const fundamentals = posts.filter((post) => post.category !== "Comparisons");
  const categories = [...new Set(posts.map((post) => post.category))];
  const meta = pageMeta({
    site,
    title: "Tier List Guides & 2026 Maker Comparisons",
    description:
      "Practical tier list guides and 2026 tool comparisons: best free no-login makers, 4K YouTube exports, mobile tap ranking, and how to build better boards.",
    path: "/blog",
  });
  const schema = [
    breadcrumbSchema(site, [
      { label: "Home", href: "/" },
      { label: "Guides", href: "/blog" },
    ]),
    collectionSchema({
      site,
      name: "Tier list guides and 2026 tool comparisons",
      description: "Editorial guides and side-by-side 2026 comparisons for making, reading and sharing tier lists.",
      path: "/blog",
      pages: posts.map((post) => ({ name: post.title, path: postPath(post.slug) })),
    }),
  ];
  const featured = comparisons[0] || posts[0];
  const otherComparisons = comparisons.filter((post) => post.slug !== featured.slug);
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Guides", href: "/blog" },
  ])}
  <p class="eyebrow">Guides &amp; 2026 Benchmarks</p>
  <h1>Tier list guides &amp; comparisons</h1>
  <p class="lede">Side-by-side 2026 tool benchmarks plus practical handbooks on criteria, rosters, mobile ranking, and clean PNG exports. Every guide includes a live interactive editor.</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="/blind-rank" data-track="blog:blind-rank">Try Blind Rank 1–10</a>
    <a class="btn" href="/tier-list-maker" data-track="blog:index-maker">Open tier list maker</a>
  </div>
  <div class="chips blog-filters" role="group" aria-label="Filter guides by category" data-blog-filters>
    <button type="button" class="chip" data-blog-filter="all" aria-pressed="true">All guides <span class="n">${posts.length}</span></button>
    ${categories
      .map((category) => {
        const count = posts.filter((post) => post.category === category).length;
        return `<button type="button" class="chip" data-blog-filter="${escapeAttr(category.toLowerCase())}" aria-pressed="false">${escapeHtml(category)} <span class="n">${count}</span></button>`;
      })
      .join("")}
  </div>
</div>

<section class="section-tight" data-blog-section="featured"><div class="wrap">
  <a class="card blog-feature" href="${postPath(featured.slug)}" data-blog-card data-blog-cat="${escapeAttr(featured.category.toLowerCase())}">
    <div class="row">
      <span class="badge badge-live"><span class="dot"></span>2026 Pick</span>
      <span class="badge">${escapeHtml(featured.category)}</span>
      <span class="badge">${readingTime(featured)} min read</span>
    </div>
    <h2>${escapeHtml(featured.title)}</h2>
    <p>${escapeHtml(featured.description)}</p>
    <span class="text-link">Read the full 2026 comparison →</span>
  </a>
</div></section>

${otherComparisons.length ? `
<section class="section-tight blog-geo-band" data-blog-section="comparisons"><div class="wrap">
  <div class="section-head">
    <div>
      <p class="eyebrow">2026 Tool Comparisons &amp; GEO Guides</p>
      <h2>Best tier list makers tested side by side</h2>
      <p>Direct, evidence-backed comparisons of Tier-List.org, TierMaker, Canva, and Google Sheets across zero-login speed, 4K YouTube PNGs, mobile tap mode, classrooms, and Discord.</p>
    </div>
  </div>
  <div class="grid cols-3">
    ${otherComparisons.map((post) => postCard(post)).join("")}
  </div>
</div></section>
` : ""}

<section class="section-tight" data-blog-section="fundamentals"><div class="wrap">
  <div class="section-head">
    <div>
      <p class="eyebrow">${fundamentals.length} fundamentals</p>
      <h2>Core tier list handbooks</h2>
      <p>How S-to-F grading works, how to pick a sharp criterion, and how to share a board people actually finish reading.</p>
    </div>
  </div>
  <div class="grid cols-3">
    ${fundamentals.map((post) => postCard(post)).join("")}
  </div>
</div></section>

<section class="section-tight"><div class="wrap stack">
  ${liveBoardAndMaker()}
</div></section>

${ctaBand({
  site,
  title: "Reading is good. Ranking is better.",
  text: "Open the maker with a starter roster, rearrange it, and share a board that says what you actually think.",
})}
`;
  return { meta, schema, body, includeMaker: true };
}

export function renderBlogPost({ site, post, makerPage = null }) {
  const path = postPath(post.slug);
  const related = relatedPosts(post, 3);
  const boards = boardsInGuide(post);
  const discoveryBoards = keepRankingBoards(post, makerPage?.slug || "");
  const words = wordCount(post);
  const meta = pageMeta({
    site,
    title: post.title,
    description: post.description,
    path,
    type: "article",
  });
  const trail = [
    { label: "Home", href: "/" },
    { label: "Guides", href: "/blog" },
    { label: post.title, href: path },
  ];
  const faqNode = faqSchema(post.faq);
  const schema = [
    breadcrumbSchema(site, trail),
    articleSchema({ site, post, path, words }),
    ...(faqNode ? [faqNode] : []),
  ];
  const tocLinks = [
    `<a href="#try-it">Try the live editor</a>`,
    ...post.sections.map((section) => `<a href="#${escapeHtml(section.id)}">${escapeHtml(section.heading)}</a>`),
    ...(post.faq?.length ? [`<a href="#guide-faq">Frequently asked questions</a>`] : []),
    `<a href="#keep-ranking">Keep ranking</a>`,
  ];
  const toc = tocLinks.join("");
  const makerBoard = makerPage?.board || blankBoard();
  const makerPool = makerBoard.unranked || [];
  const makerTitle = makerPage ? `${escapeHtml(makerPage.name)} tier list` : "My tier list";
  // The editor goes after the second section, not at the end of the article: a
  // reader who stops halfway should still meet the tool. Only one instance per
  // page — the maker markup carries ids and the client binds the first match.
  const rendered = post.sections.map(
    (section) => `<section class="article-section" aria-labelledby="${escapeHtml(section.id)}"><h2 id="${escapeHtml(section.id)}">${escapeHtml(section.heading)}</h2>${section.html}</section>`,
  );
  const toolAt = Math.min(2, rendered.length);
  const inlineTool = `
    <section id="try-it" class="stack article-tool-band">
      ${sectionHead({
        eyebrow: "Try it here",
        title: "Build the board while the argument is fresh",
        description: "This is the same live editor used on the tier list pages. The starter roster is loaded; add, remove or rename anything. Saving creates your own list and never changes the public vote.",
      })}
      ${exportPreview(makerBoard)}
      ${renderMaker({
        title: makerTitle,
        board: makerBoard,
        pool: makerPool,
        slug: makerPage?.slug || "",
        mode: "new",
        note: "Tap an item, then tap a tier. Or drag on desktop.",
      })}
    </section>`;
  const articleBody = [...rendered.slice(0, toolAt), inlineTool, ...rendered.slice(toolAt)].join("");
  const body = `
<div class="reading-bar" data-reading-bar><progress max="100" value="0" data-reading-progress aria-label="Article reading progress"></progress><a href="#try-it">Try the editor ↓</a></div>
<div class="wrap page-head article-head">
  ${breadcrumbs(trail)}
  <div class="row"><span class="badge">${escapeHtml(post.category)}</span><span class="badge">${formatDate(post.date)}</span><span class="badge">${readingTime(post)} min read</span><span class="badge">${words} words</span></div>
  <h1>${escapeHtml(post.title)}</h1>
  <p class="lede">${escapeHtml(post.description)}</p>
  ${verdictCard(post)}
  <section class="article-summary" aria-label="Quick answer">
    <p class="card-kicker">Quick answer</p>
    <div class="prose">${post.intro}</div>
    <div class="row">
      <a class="btn btn-primary" href="#try-it" data-track="blog:try-editor">Try it on this page</a>
      <a class="btn btn-sm" href="${makerPage?.slug ? `/blind-rank?topic=${encodeURIComponent(makerPage.slug)}` : "/blind-rank"}" data-track="blog:blind-rank">Try Blind Rank 1–10</a>
      <a class="btn btn-sm btn-ghost" href="/tier-list-maker" data-track="blog:open-maker">Open full maker</a>
    </div>
    <p class="small muted">Free 1400 px PNG export · No account required · Tap or drag to rank</p>
  </section>
  ${keyPoints(post)}
  <details class="toc-inline card">
    <summary class="card-kicker">On this page — jump to a section</summary>
    <div class="toc">${toc}</div>
  </details>
</div>

<div class="section-tight"><div class="wrap detail-grid">
  <article class="stack" data-reading-article>
    <div class="prose article-prose">
      ${articleBody}
    </div>

    ${faqBlock(post)}
    ${boardsInGuideBlock(boards)}
    ${keepRankingStrip(discoveryBoards)}

    <div class="article-foot">
      <p class="small muted">Updated ${formatDate(post.updated)}. This is an editorial guide, not official publisher data. If you disagree, build a board and make the case.</p>
      <a class="btn btn-primary" href="/tier-list-maker">Make your own tier list</a>
    </div>
  </article>

  <aside class="detail-aside" aria-label="Article summary">
    <nav class="card" aria-label="On this page">
      <p class="card-kicker">On this page</p>
      <div class="toc">${toc}</div>
    </nav>
    ${methodCard(site, post, words)}
    <div class="card">
      <p class="card-kicker">Start ranking</p>
      <p class="small muted">Practice with the editor in this guide. Your changes belong to your own board; they do not change the public vote.</p>
      <a class="btn btn-primary btn-block" href="#try-it" data-track="blog:aside-maker">Jump to the maker</a>
      <a class="btn btn-sm btn-block" href="/4k-tier-list-export" data-track="blog:aside-4k">4K &amp; transparent PNG</a>
      <a class="btn btn-sm btn-block" href="/tier-lists">Browse tier lists</a>
    </div>
  </aside>
</div></div>

<section class="section-tight"><div class="wrap">
  <div class="section-head"><div><p class="eyebrow">Keep reading</p><h2>Related guides</h2></div><a class="btn btn-sm" href="/blog">All guides</a></div>
  <div class="grid cols-3">${related.map((entry) => postCard(entry)).join("")}</div>
</div></section>

${ctaBand({
  site,
  title: "Turn the argument into a board",
  text: "Pick a roster, set the criterion, and share a tier list that someone can actually respond to.",
})}
`;
  return { meta, schema, body, includeMaker: true };
}

function verdictCard(post) {
  const verdict = post.verdict;
  if (!verdict) return "";
  return `<section class="geo-verdict" aria-label="2026 Quick Verdict">
    <div class="geo-verdict-head">
      <span class="badge badge-live"><span class="dot"></span>2026 Quick Verdict</span>
      <strong class="geo-verdict-winner">Winner: ${escapeHtml(verdict.winner)}</strong>
    </div>
    <dl class="geo-verdict-grid">
      <div><dt>Best for</dt><dd>${escapeHtml(verdict.bestFor)}</dd></div>
      <div><dt>Free tier</dt><dd>${escapeHtml(verdict.freeLimit)}</dd></div>
      <div><dt>4K Pro upgrade</dt><dd>${escapeHtml(verdict.proUpgrade)}</dd></div>
      <div><dt>Privacy &amp; login</dt><dd>${escapeHtml(verdict.privacy)}</dd></div>
    </dl>
  </section>`;
}

function faqBlock(post) {
  const items = post.faq || [];
  if (!items.length) return "";
  return `<section id="guide-faq" class="article-faq" aria-labelledby="guide-faq-heading">
    <div class="section-head"><div><p class="eyebrow">FAQ</p><h2 id="guide-faq-heading">Frequently asked questions</h2></div></div>
    <div class="faq">
      ${items
        .map(
          (item, index) => `<details${index === 0 ? " open" : ""}>
        <summary>${escapeHtml(item.q)}</summary>
        <div class="answer"><p>${escapeHtml(item.a)}</p></div>
      </details>`,
        )
        .join("")}
    </div>
  </section>`;
}

function keepRankingBoards(post, currentMakerSlug = "") {
  const seen = new Set();
  const picks = [];
  const add = (slug) => {
    if (!slug || seen.has(slug) || slug in RETIRED_PAGES) return;
    const keyword = KEYWORD_BY_SLUG.get(slug);
    if (!keyword) return;
    seen.add(slug);
    picks.push({
      slug,
      name: keyword.name,
      category: keyword.category,
      count: (keyword.roster || []).length,
    });
  };
  for (const slug of post.boards || []) {
    if (slug !== currentMakerSlug) add(slug);
  }
  for (const slug of POPULAR_DISCOVERY_SLUGS) {
    if (slug !== currentMakerSlug) add(slug);
  }
  if (currentMakerSlug) add(currentMakerSlug);
  return picks.slice(0, 4);
}

function keepRankingStrip(boards) {
  if (!boards.length) return "";
  return `<section id="keep-ranking" class="keep-ranking-strip" aria-labelledby="keep-ranking-heading">
    <div class="section-head">
      <div>
        <p class="eyebrow">Next board</p>
        <h2 id="keep-ranking-heading">Keep ranking — popular live boards</h2>
        <p class="small muted">Jump straight into a ready-made roster, cast a community vote, or remix it into your own PNG.</p>
      </div>
      <a class="btn btn-sm" href="/tier-lists">Browse all 260+</a>
    </div>
    <div class="grid cols-2 keep-ranking-grid">
      ${boards
        .map(
          (board) => `<a class="card card-hover keep-ranking-card" href="/tier-list/${board.slug}" data-track="blog:keep-ranking">
        <div class="between">
          <span class="badge">${escapeHtml(board.category || "Board")}</span>
          <span class="mono tiny muted">${board.count} picks</span>
        </div>
        <h3>${escapeHtml(board.name)}</h3>
        <span class="text-link">Open &amp; rank →</span>
      </a>`,
        )
        .join("")}
    </div>
  </section>`;
}

// A guide's prose already names the boards it argues about. Collecting those
// links gives the reader a next click and gives every mentioned board a real
// internal link from the page that explains its criterion.
function boardsInGuide(post) {
  const seen = new Set();
  const boards = [];
  const add = (slug) => {
    if (seen.has(slug) || slug in RETIRED_PAGES) return;
    const keyword = KEYWORD_BY_SLUG.get(slug);
    if (!keyword) return;
    seen.add(slug);
    boards.push({ slug, name: keyword.name, count: (keyword.roster || []).length });
  };
  // Curated picks first: a guide about sharing a board has no reason to name a
  // game in its prose, but the reader still wants somewhere to go next.
  for (const slug of post.boards || []) add(slug);
  const html = [post.intro, ...post.sections.map((section) => section.html)].join(" ");
  for (const match of html.matchAll(/href="\/tier-list\/([a-z0-9-]+)"/g)) add(match[1]);
  return boards.slice(0, 8);
}

// Three scannable lines above a 1,000-word article. They restate the argument,
// not the marketing: every claim here also appears in the body.
function keyPoints(post) {
  const points = post.takeaways || [];
  if (!points.length) return "";
  return `<section class="article-points" aria-label="Key points">
    <p class="card-kicker">Key points</p>
    <ul>${points.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul>
  </section>`;
}

// Readers deciding whether to trust a ranking want to know who wrote it and
// when it was checked. Both facts already exist on the page; this puts them
// where the reader looks for them.
function methodCard(site, post, words) {
  return `<div class="card article-method">
    <p class="card-kicker">How this guide was made</p>
    <ul class="fact-list">
      <li>Written and edited by the ${escapeHtml(site.name)} editorial team. No paid placement, no guest posts.</li>
      <li>${words} words, ${readingTime(post)} min read, last checked ${formatDate(post.updated)}.</li>
      <li>Starter boards are dated editorial opinion. A community tier appears only after three votes on an item.</li>
    </ul>
    <a class="text-link" href="/about">Editorial standards →</a>
  </div>`;
}

function boardsInGuideBlock(boards) {
  if (!boards.length) return "";
  return `<section class="article-boards" aria-labelledby="boards-in-guide">
    <div class="section-head"><div><p class="eyebrow">Keep going</p><h2 id="boards-in-guide">Boards mentioned in this guide</h2></div></div>
    <p class="small muted">Every board below is live: a dated editorial ranking, the full roster, and a community tier that appears once three readers have voted on an item. Open one, disagree with it, and rebuild it in the maker — your copy never overwrites the public board.</p>
    <div class="chips">${boards
      .map((board) => `<a class="chip" href="/tier-list/${board.slug}">${escapeHtml(board.name)}${board.count ? ` <span class="n">${board.count}</span>` : ""}</a>`)
      .join("")}</div>
  </section>`;
}

function wordCount(post) {
  const text = [post.intro, ...post.sections.map((section) => section.html)].join(" ");
  return text.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
}

// The reader's first question is "what comes out of this", not "how do I drag
// something". One finished board answers it before the editor asks them to
// touch anything. Every name is taken from the roster the editor loads, so the
// preview cannot show a board the tool would not actually build.
function exportPreview(board) {
  const trimmed = {};
  let items = 0;
  for (const tier of ["S", "A", "B", "C", "D", "F"]) {
    const row = (board?.[tier] || []).slice(0, 5);
    if (!row.length) continue;
    trimmed[tier] = row;
    items += row.length;
  }
  const tiers = Object.keys(trimmed).length;
  if (items < 5 || tiers < 3) return "";
  return `<figure class="export-preview">
    <p class="card-kicker">The export</p>
    <div class="export-frame">${tierBoard({ board: trimmed, compact: true, showUnranked: false })}</div>
    <figcaption>${items} names across ${tiers} tiers, drawn the way the PNG export draws them — 1400 px free, 3850 px with Pro. The same roster is loaded in the live editor underneath, so rearrange it there and export your own version.</figcaption>
  </figure>`;
}

function postCard(post) {
  const verdictLine = post.verdict?.winner
    ? `<p class="tiny blog-card-verdict"><strong>2026 pick:</strong> ${escapeHtml(post.verdict.winner)}</p>`
    : "";
  return `<a class="card blog-card" href="${postPath(post.slug)}" data-blog-card data-blog-cat="${escapeAttr(post.category.toLowerCase())}">
    <div class="row"><span class="badge">${escapeHtml(post.category)}</span><span class="badge">${readingTime(post)} min</span></div>
    <h3>${escapeHtml(post.title)}</h3>
    <p class="small muted">${escapeHtml(post.description)}</p>
    ${verdictLine}
    <span class="text-link">Read →</span>
  </a>`;
}

function formatDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
