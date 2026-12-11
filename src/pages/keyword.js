import { CATEGORY_BY_SLUG, TIERS } from "../data/keywords.js";
import { BLOG_POSTS, postPath } from "../content/blog.js";
import { boardTitle, DESCRIPTION_MAX, pageMeta } from "../seo/meta.js";
import { isCuratedIndexBoard } from "../seo/index-curation.js";
import { breadcrumbSchema, keywordSchema } from "../seo/schema.js";
import {
  breadcrumbs,
  categoryBadge,
  categoryLabel,
  ctaBand,
  faqList,
  itemKey,
  keywordCard,
  scoreMeter,
  sectionHead,
  tierBoard,
  tierClass,
} from "../ui/components.js";
import { escapeHtml } from "../ui/escape.js";
import { renderMaker } from "../ui/maker.js";
import { POKE_SURVIVOR_DEX, POKE_SURVIVOR_MOVES } from "../data/pokesurvivor-facts.js";
import { facetsForSlug } from "../content/facets.js";
import { boardAnswer } from "../content/answer.js";
import { makerLandingForBoard, makerLandingHref } from "../data/maker-landings.js";

export function renderKeyword({ site, page, counts, updates, related, allPages = [], categoryPages = [] }) {
  const display = displayBoard(page, counts);
  // The board speaks to people comparing; the maker landing speaks to people who
  // typed "<game> tier list maker". Link them both ways so neither is crawl-only.
  const makerLanding = makerLandingForBoard(page.slug, allPages);
  const votesTotal = [...counts.values()].reduce((sum, entry) => sum + entry.total, 0);
  const communityCount = [...counts.values()].filter((entry) => entry.communityTier).length;
  const reviewed = formatDate(page.reviewedAt);
  const sourceChecked = formatDate(page.sourceCheckedAt);
  const humanReviewed = page.humanReview?.status === "approved" ? formatDate(page.humanReview.reviewedAt) : null;
  const checked = formatDate(page.lastSeenAt);
  const firstSeen = formatDate(page.firstSeenAt);
  const items = orderedItems(page);
  const topPicks = picksFor(page, counts);
  const ranked = page.roster.some((item) => item.starter);
  const collectionPages = page.collection
    ? categoryPages.filter((entry) => entry.collection === page.collection && entry.indexable && entry.slug !== page.slug)
    : [];
  const peerPrioritySlugs =
    page.category === "gaming"
      ? ["z-universe-energy-burst", "aba", "pokebonk", "anime-dimensions", "sf6"]
      : page.category === "anime-manga"
        ? ["bfdi-characters", "haikyuu-characters", "one-piece-arcs"]
        : [];
  const peerPriority = peerPrioritySlugs
    .filter((slug) => slug !== page.slug)
    .map((slug) => categoryPages.find((entry) => entry.slug === slug))
    .filter(Boolean);
  const categoryLinks = [
    ...new Map(
      [...related, ...categoryPages]
        .filter((entry) => entry.category === page.category && entry.slug !== page.slug)
        .map((entry) => [entry.slug, entry]),
    ).values(),
  ].slice(0, 12);
  const shelf = shelfFor(page, allPages, new Set([...related, ...categoryLinks].map((entry) => entry.slug)));
  const trail = [
    { label: "Home", href: "/" },
    { label: "Tier lists", href: "/tier-lists" },
    { label: categoryLabel(page.category), href: `/tier-lists/${page.category}` },
    { label: `${page.name} Tier List`, href: page.path },
  ];
  // Naming the actual top of the board is what makes one page's snippet differ
  // from the other 147. Before this, every board shared one template sentence
  // with only the subject swapped, which is a duplicate-content signal for the
  // query the page is trying to win.
  const categoryName = CATEGORY_BY_SLUG.get(page.category)?.name;
  // Facet links are the only inbound path to those pages, so a facet with no
  // chip here would be an orphan the crawler reaches from the sitemap alone.
  const facetLinks = page.slug
    ? facetsForSlug(page.slug)
        .filter((entry) => entry.indexable)
        .map((entry) => ({ label: entry.label, path: entry.path(page.slug) }))
    : [];
  const guides = guidesFor(page.category);
  const nextBoards = related.slice(0, 3);
  const semanticNextHops = [
    ...new Map(
      [...nextBoards, ...peerPriority, ...categoryLinks]
        .filter((entry) => entry && entry.slug !== page.slug)
        .map((entry) => [entry.slug, entry]),
    ).values(),
  ].slice(0, 3);
  // The count is deliberately absent: "11 named items" told a searcher looking
  // for a Hearthstone ranking that the board was thin, which is the opposite of
  // what the snippet needs to say at position 8.
  const tail = ranked
    ? "Starter tiers, live community votes and a free drag-and-drop maker. No login."
    : "An unranked roster with live community votes and a free drag-and-drop maker. No login.";
  const summary = summaryFor(page, tail);
  const unrankedDesc = (() => {
    const longForm = `${page.name} tier list — rank ${page.roster.length} entries on an unranked roster with live community votes, a free maker, and instant PNG export.`;
    if (longForm.length <= DESCRIPTION_MAX) return longForm;
    const medForm = `${page.name} tier list — unranked roster with live community votes and a free maker. Rank picks yourself and export PNG.`;
    if (medForm.length <= DESCRIPTION_MAX) return medForm;
    return `${page.name} tier list — unranked roster, live votes, free drag-and-drop maker and PNG export.`;
  })();
  const meta = pageMeta({
    site,
    title: page.seoTitle || boardTitle(page.name, page.roster.length, ranked),
    description: page.seoDescription || (ranked ? `${summary} ${tail}` : unrankedDesc),
    path: page.path,
    robots: isCuratedIndexBoard(page) ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" : "noindex,follow",
  });
  const schema = [
    breadcrumbSchema(site, trail),
    ...keywordSchema({
      site,
      page,
      faqs: page.faqs,
      items: page.roster,
    }),
  ];

  const body = `
<div class="reading-bar" data-reading-bar><progress max="100" value="0" data-reading-progress aria-label="Page reading progress"></progress><a href="#answer">Answer</a><a href="#board">Board</a><a href="#vote">Vote</a><a href="#related">Next</a></div>
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <div class="row">${categoryBadge(page.category)}<span class="badge">${page.roster.length} items</span><span class="badge">${votesTotal} votes</span></div>
  <h1>${escapeHtml(page.seoH1 || `${page.name} Tier List`)}</h1>
  <p class="lede"><strong>${escapeHtml(summary)}</strong> ${escapeHtml(page.about)}</p>
  <div class="meta-row">
    <span>${reviewed ? `Content revision ${reviewed}` : "Content revision not recorded"}</span>
    ${sourceChecked ? `<span class="meta-sep" aria-hidden="true">·</span><span>Source check ${sourceChecked}</span>` : ""}
    <span class="meta-sep" aria-hidden="true">·</span>
    <span>${humanReviewed ? `Editorial review ${humanReviewed}` : "Editorial review pending"}</span>
    <span class="meta-sep" aria-hidden="true">·</span>
    <span>${checked ? `Trend check ${checked}` : "Trend checks scheduled three times daily"}</span>
    <span class="meta-sep" aria-hidden="true">·</span>
    ${scoreMeter(page.score)}
  </div>
  <div class="hero-actions">
    <a class="btn btn-primary" href="#maker" data-track="keyword:maker">Make your own</a>
    <button type="button" class="btn" data-hero-autodraft data-track="keyword:hero-autodraft">⚡ Auto-draft S–D now</button>
    <a class="btn" href="#vote" data-track="keyword:vote">Vote on the roster</a>
    <a class="btn btn-ghost" href="${page.roster.length >= 10 ? `/blind-rank?topic=${encodeURIComponent(page.slug)}` : "/blind-rank"}" data-track="keyword:blind-rank">Try Blind Rank 1–10</a>
  </div>
  ${semanticNextHops.length ? `<div class="start-strip" data-instant-play-bar><p class="card-kicker">Instant play &amp; related next boards</p><div class="chips">${semanticNextHops.map((entry) => `<a class="chip" href="${escapeHtml(entry.path)}" data-track="keyword:top-next-hop">${escapeHtml(entry.name)} (${entry.roster.length}) →</a>`).join("")}${page.slug === "fgo" ? `<a class="chip" href="/fgo-material-simulator" data-track="keyword:fgo-mat-sim">🧮 FGO Material Simulator →</a>` : ""}<a class="chip" href="/with-friends" data-track="keyword:top-with-friends">🎮 Rank With Friends →</a></div></div>` : ""}
  ${quickAnswer({ page, ranked, categoryName, nextBoards, guide: guides[0], answer: boardAnswer({ page, ranked }) })}
  ${ranked ? "" : `<div class="start-strip"><p class="card-kicker">Rank it in three taps</p><p>Tap one name, tap <strong>S</strong>, repeat. You do not need the whole roster ranked to have a shareable board — three picks is enough to start.</p><a class="btn btn-sm" href="#maker">Open the editor</a></div>`}
  <details class="toc-inline card">
    <summary class="card-kicker">On this page — jump to a section</summary>
    <div class="toc">
      <a href="#answer">Quick answer</a>
      ${page.roster.some((item) => item.role && item.type && item.unlock) ? `<a href="#roles">Roles and challenges</a>` : ""}
      ${!ranked && !page.roster.some((item) => item.role && item.type && item.unlock) ? `<a href="#roster">Roster</a>` : ""}
      <a href="#board">The board</a>
      <a href="#maker">Make your own</a>
      <a href="#vote">Vote on the roster</a>
      <a href="#faq">FAQ</a>
      <a href="#related">Related boards</a>
    </div>
  </details>
  ${collectionPages.length ? `<details class="card" data-roster-collection>
    <summary>Explore ${collectionPages.length} more rosters from this game</summary>
    <p class="small muted">Choose the scope you want to compare. Each board opens with its own editable roster.</p>
    <div class="hero-actions">${collectionPages.map((entry) => `<span class="btn"><a href="${escapeHtml(entry.path)}">${escapeHtml(entry.name)} tier list</a> <span class="n">${entry.roster.length}</span></span>`).join("")}</div>
  </details>` : ""}
  ${page.roster.length < 10 ? `<div class="notice notice-spaced"><strong>Auto-published, waiting for a roster.</strong> This page is not in the sitemap and carries <code>noindex</code> until it has at least ten named items. Add them in <a href="/admin">admin</a>; the page becomes indexable automatically.</div>` : ""}
</div>

<div class="section-tight"><div class="wrap detail-grid">
  <div class="stack" data-reading-article>
    ${(() => {
      const boardSection = `<section id="board" class="stack-sm">
      ${sectionHead({
        eyebrow: "The board",
        title: `${page.name} tier list starter board and community tiers`,
        description:
          ranked ? "The starter board is editorial. An item moves to its community tier after at least three votes; until then its starter tier stays visible." : "Nothing here starts in S through F. Drag a name into a row — or tap it, then tap the tier — and the board becomes yours. A community tier appears after three votes on that item.",
      })}
      ${tierBoard({ board: display, counts })}
      <div class="board-legend">
        <span><strong>${communityCount}</strong> items with a community tier</span>
        <span><strong>${votesTotal}</strong> votes counted</span>
        <span>Votes replace, not stack, per item.</span>
      </div>
      <p class="small">Stay on the roster: <a href="#vote">vote on one item</a> · <a href="#maker">rearrange it below</a>${makerLanding ? ` · <a href="${escapeHtml(makerLandingHref(makerLanding))}">${escapeHtml(makerLanding.h1)}</a>` : ""}${guides[0] ? ` · <a href="${postPath(guides[0].slug)}">${escapeHtml(guides[0].title)}</a>` : ""}${nextBoards[0] ? ` · <a href="${escapeHtml(nextBoards[0].path)}">${escapeHtml(nextBoards[0].name)}</a>` : ""}.</p>
    </section>`;

      const makerSection = `<section id="maker" class="stack">
      ${sectionHead({
        eyebrow: "The maker",
        title: `Build your own ${page.name} tier list`,
        description: "The board above is the comparison. This editor starts from the same roster. Saving here does not change the public vote.",
      })}
      ${renderMaker({
        title: `${page.name} Tier List`,
        board: display,
        pool: display.unranked,
        slug: page.slug,
        mode: "new",
        note: "Drag, or tap an item and then a tier. Your in-progress draft stays saved in this browser.",
      })}
      <div class="start-strip" data-maker-next-tools>
        <p class="card-kicker">Next step after exporting your ${escapeHtml(page.name)} tier list</p>
        <div class="chips">
          <a class="chip" href="${page.roster.length >= 10 ? `/blind-rank?topic=${encodeURIComponent(page.slug)}` : "/blind-rank"}" data-track="keyword:result-blind-rank">🎲 Blind Rank 1–10 →</a>
          <a class="chip" href="/ranking-maker" data-track="keyword:result-ranking-maker">🏆 Custom Ranking Maker →</a>
          <a class="chip" href="/tier-list-template" data-track="keyword:result-template">📐 Blank Tier List Template →</a>
          <a class="chip" href="/alignment-chart-maker" data-track="keyword:result-alignment">🧭 Alignment Chart Maker →</a>
          <a class="chip" href="/with-friends" data-track="keyword:result-with-friends">🎮 Live Rank With Friends →</a>
          <a class="chip" href="/4k-tier-list-export" data-track="keyword:result-4k-export">✨ Watermark-Free 4K Export ($19 once) →</a>
        </div>
      </div>
    </section>`;

      const midNextHop = semanticNextHops.length
        ? `<section class="card stack-sm" data-mid-next-hop aria-label="Continue ranking related boards">
      <p class="card-kicker">Finished your draft? Jump into a related board</p>
      <div class="grid cols-3">${semanticNextHops.map((entry) => `<a class="card" href="${escapeHtml(entry.path)}" data-track="keyword:mid-next-hop"><strong>${escapeHtml(entry.name)}</strong><span class="small muted">${entry.roster.length} items · Open interactive maker →</span></a>`).join("")}</div>
    </section>`
        : "";

      const editorialBlock = roleGuide(page) || editorialNotes(page) || rosterSheet(page);
      return `${editorialBlock}${boardSection}${makerSection}${midNextHop}`;
    })()}

    <section id="vote" class="stack-sm" data-live-votes data-slug="${escapeHtml(page.slug)}">
      ${sectionHead({
        eyebrow: "Live community vote",
        title: "Rank every item on the roster",
        description: "One vote per item per network. Voting again replaces your previous choice. Counts refresh every 15 seconds.",
        action: `<span class="badge badge-live"><span class="dot"></span>Live · 15s</span><span class="badge"><span data-filter-count>${items.length}</span> items</span>`,
      })}
      ${
        items.length
          ? `<label class="hp" for="item-filter">Filter items</label>
             <input id="item-filter" class="input" data-filter-items placeholder="Filter ${escapeHtml(page.name)} items…" autocomplete="off">
             <div class="table-wrap">
        <table class="vote-table">
          <thead><tr><th>Item</th><th>Starter</th><th>Community</th><th>Votes</th><th>Your vote</th></tr></thead>
          <tbody>
            ${items
              .map(({ item, starter }) => {
                const key = itemKey(item.name);
                const entry = counts.get(key);
                const community = entry?.communityTier || null;
                return `<tr data-item-row data-name="${escapeHtml(item.name)}" data-item-key="${escapeHtml(key)}">
                  <td><strong>${escapeHtml(item.name)}</strong></td>
                  <td>${starter ? `<span class="tier-pill ${tierClass(starter)}">${starter}</span>` : `<span class="muted">—</span>`}</td>
                  <td><span class="tier-pill ${community ? tierClass(community) : "t-none"}" data-community>${community || "—"}</span></td>
                  <td class="num" data-vote-count>${entry?.total || 0}</td>
                  <td><div class="vote-buttons" data-vote-group></div></td>
                </tr>`;
              })
              .join("")}
          </tbody>
        </table>
      </div>`
          : `<div class="empty">This page is waiting for a roster. Open the maker to build the first one, or add items in the admin queue.</div>`
      }
    </section>

    <section id="picks" class="stack">
      ${sectionHead({
        eyebrow: "Top of the board",
        title: "What the board currently rewards",
        description: communityCount
          ? "Community tiers first, then starter picks where voting has not reached three yet."
          : ranked ? "Community voting has not reached a tier yet. These are the starter picks." : "This roster has no preset strength ranking. Make your own board or contribute a vote.",
      })}
      <div class="grid cols-3">
        ${topPicks
          .map(
            (pick) => `<div class="card">
              <div class="between"><h3>${escapeHtml(pick.item.name)}</h3><span class="tier-pill ${tierClass(pick.tier)}">${pick.tier}</span></div>
              <p class="small muted">${pick.community ? `${pick.votes} community votes` : "Starter pick · no community tier yet"}</p>
              <a class="btn btn-sm" href="#vote">Vote on this item</a>
            </div>`,
          )
          .join("") || `<div class="empty">No ranked picks yet. The ${page.roster.length} named items are available in the editor above.</div>`}
      </div>
    </section>

    ${facetLinks.length
      ? `<section id="facets" class="stack">
      ${sectionHead({
        eyebrow: "Source views",
        title: `${page.name} in more detail`,
        description: "Each of these pages shows one column the board's own wiki publishes — the codes it lists, the classes it files characters under, the damage numbers it prints.",
      })}
      <div class="chips">
        ${facetLinks.map((facet) => `<a class="chip" href="${escapeHtml(facet.path)}">${escapeHtml(facet.label)}</a>`).join("")}
      </div>
    </section>`
      : ""}

    <section id="method" class="stack">
      ${sectionHead({ eyebrow: "Method", title: "How this page is built" })}
      <div class="grid cols-3">
        <div class="card"><p class="card-kicker">01 · Starting roster</p><h3>${ranked ? "Editorial starting tiers" : "Named choices, no preset ranks"}</h3><p class="small muted">The sorting rule is the one in the quick answer. It applies to every name on this roster. Cited sources check the names; they do not set the order.</p></div>
        <div class="card"><p class="card-kicker">02 · Community vote</p><h3>Three votes to move</h3><p class="small muted">Votes use a hashed network identifier, not an email. A community tier needs three recorded votes. Shared networks and network changes can affect counts; these are not verified individual identities.</p></div>
        <div class="card"><p class="card-kicker">03 · Trend check</p><h3>Three daily checks, logged</h3><p class="small muted">Scheduled checks collect Google Trends related searches for “tier list” and record success or failure. They change search observations and the candidate queue, never silently invent a ranking.</p></div>
      </div>
    </section>

    <section id="about" class="prose">
      <h2>How to compare ${escapeHtml(page.name)}</h2>
      <p>${escapeHtml(comparisonPrompt(page))} ${ranked ? "Starter opinions and the public vote are labelled separately." : "Inclusion on this roster is not a strength rank."} <a href="#maker">Publish your own order in the maker</a>${nextBoardSentence(nextBoards)}</p>
      <p>This page is not an official ranking from a publisher or developer.</p>
      ${page.sources?.length ? `<h3>Sources and scope</h3><ul>${page.sources.map((source) => `<li><a href="${escapeHtml(source.url)}" rel="noopener">${escapeHtml(source.label)}</a>${source.checkedAt ? ` — checked ${escapeHtml(source.checkedAt)}` : ""}</li>`).join("")}</ul><p class="small muted">Sources verify names and scope. They do not endorse this site or the order of a personal board.</p>` : ""}
    </section>

    <section id="tiers" class="stack-sm">
      ${sectionHead({ eyebrow: "Reference", title: "What the tiers mean" })}
      <div class="table-wrap">
        <table>
          <thead><tr><th>Tier</th><th>Meaning</th><th>When to use it</th></tr></thead>
          <tbody>
            <tr><td><span class="tier-pill t-s">S</span></td><td>The best of the best</td><td>Reserve it for picks you would recommend without hesitation.</td></tr>
            <tr><td><span class="tier-pill t-a">A</span></td><td>Excellent</td><td>Strong choices that just miss the top spot.</td></tr>
            <tr><td><span class="tier-pill t-b">B</span></td><td>Solid</td><td>Dependable picks with a small catch.</td></tr>
            <tr><td><span class="tier-pill t-c">C</span></td><td>Average</td><td>Works, but nothing stands out.</td></tr>
            <tr><td><span class="tier-pill t-d">D</span></td><td>Below average</td><td>Only in specific cases.</td></tr>
            <tr><td><span class="tier-pill t-f">F</span></td><td>The bottom band</td><td>Hard to recommend when alternatives exist.</td></tr>
          </tbody>
        </table>
      </div>
    </section>

    <section id="faq" class="stack-sm">
      ${sectionHead({ eyebrow: "FAQ", title: `${page.name} tier list questions` })}
      ${faqList(page.faqs)}
    </section>

    <section id="updates" class="stack-sm">
      ${sectionHead({ eyebrow: "Updates", title: "Page history" })}
      <div class="list">
        ${
          updates.length
            ? updates
                .map(
                  (update) => `<div class="list-item"><div><strong>${escapeHtml(update.note)}</strong><p>${formatDate(update.created_at) || ""}</p></div></div>`,
                )
                .join("")
            : `<div class="list-item"><div><strong>Tracked since ${firstSeen || "launch"}</strong><p>Trend observations are recorded automatically. An editorial note appears here when the board is reviewed.</p></div></div>`
        }
        ${
          page.previousScore && page.previousScore !== page.score
            ? `<div class="list-item"><div><strong>Trend score ${page.previousScore} → ${page.score}</strong><p>Last successful observation from the daily related-search job.</p></div></div>`
            : ""
        }
      </div>
    </section>

    <section id="guides" class="stack">
      ${sectionHead({ eyebrow: "Go deeper", title: "Guides for this board", action: `<a class="btn btn-sm" href="/blog">All guides</a>` })}
      <div class="grid cols-3">${guides.map((post) => `<a class="card blog-card" href="${postPath(post.slug)}"><div class="row"><span class="badge">${escapeHtml(post.category)}</span><span class="badge">Guide</span></div><h3>${escapeHtml(post.title)}</h3><p class="small muted">${escapeHtml(post.description)}</p><span class="text-link">Read →</span></a>`).join("")}</div>
    </section>

    ${
      // Keep the next choices useful; the category hub carries the full index.
      categoryLinks.length >= 2
        ? `<section id="category-index" class="stack-sm">
      ${sectionHead({
        eyebrow: "Explore this category",
        title: categoryName ? `More ${categoryName} tier lists` : "More tier lists",
        description: `Continue with a related roster, or return to the ${categoryName || "category"} hub to compare all ${categoryPages.length + 1} boards in one table.`,
        action: `<a class="btn btn-sm" href="/tier-lists/${escapeHtml(page.category)}">${escapeHtml(categoryName || "Category")} hub →</a>`,
      })}
      <div class="chips">
        ${categoryLinks
          .map((entry) => `<a class="chip" href="${entry.path}">${escapeHtml(entry.name)} tier list</a>`)
          .join("")}
      </div>
      <p class="small"><a href="/tier-lists/${escapeHtml(page.category)}">Browse all ${categoryPages.length + 1} ${escapeHtml(categoryName || "category")} tier lists →</a></p>
    </section>`
        : ""
    }

    <section id="related" class="stack">
      ${sectionHead({ eyebrow: "Keep ranking", title: "Related tier lists", action: `<a class="btn btn-sm" href="/tier-lists">All boards</a>` })}
      <div class="grid cols-3">${related.map((entry) => keywordCard(entry)).join("")}</div>
      ${
        peerPriority.length
          ? `<p class="small muted">Popular ${escapeHtml(categoryName || "community")} boards to compare next: ${peerPriority
              .map((entry) => `<a href="${escapeHtml(entry.path)}">${escapeHtml(entry.name)} tier list</a>`)
              .join(" · ")}.</p>`
          : ""
      }
    </section>

    <section class="stack-sm">
      ${sectionHead({ eyebrow: "Site-wide", title: "More boards to rank" })}
      <div class="chips">
        ${shelf
          .map(
            (entry) =>
              `<span class="chip"><a href="${escapeHtml(entry.path)}">${escapeHtml(entry.name)} tier list</a>${entry.score > 0 ? `<span class="n">${entry.score}</span>` : ""}</span>`,
          )
          .join("")}
        <a class="chip" href="/trending">Trend log <span class="n">→</span></a>
      </div>
    </section>
  </div>

  <aside class="detail-aside" aria-label="Page summary">
    <div class="card">
      <p class="card-kicker">At a glance</p>
      <div class="stack-sm">
        <div class="between"><span class="small muted">Category</span><a class="small" href="/tier-lists/${escapeHtml(page.category)}">${escapeHtml(categoryName || page.category)} tier lists</a></div>
        <div class="between"><span class="small muted">Roster</span><strong>${page.roster.length} items</strong></div>
        <div class="between"><span class="small muted">Votes</span><strong>${votesTotal}</strong></div>
        <div class="between"><span class="small muted">Community tiers</span><strong>${communityCount}</strong></div>
        <div class="between"><span class="small muted">Trend score</span>${scoreMeter(page.score)}</div>
      </div>
    </div>
    <nav class="card" aria-label="On this page">
      <p class="card-kicker">On this page</p>
      <div class="toc">
        <a href="#answer">Quick answer</a>
        <a href="#board">The board</a>
        <a href="#maker">Make your own</a>
        <a href="#vote">Vote on the roster</a>
        <a href="#picks">Top picks</a>
        <a href="#method">Method</a>
        <a href="#faq">FAQ</a>
        <a href="#guides">Guides</a>
        ${categoryPages.length >= 2 ? `<a href="#category-index">Category boards</a>` : ""}
        <a href="#related">Related boards</a>
      </div>
    </nav>
    <div class="card">
      <p class="card-kicker">Found a mistake?</p>
      <p class="small muted">Send the item, the tier you expected and a source if you have one. Corrections are reviewed by hand.</p>
      <a class="btn btn-sm" href="mailto:${escapeHtml(site.supportEmail)}?subject=${encodeURIComponent(`${page.name} tier list correction`)}">Email a correction</a>
    </div>
    <a class="btn btn-primary btn-block" href="#vote">Vote now</a>
  </aside>
</div></div>

${ctaBand({
  site,
  title: `Make your own ${page.name} tier list`,
  text: "Start from this roster, rearrange it the way you actually see it, then share a link or a PNG.",
})}
`;

  return { meta, schema, body, includeMaker: true };
}

// A board that no sibling page links to is a board the crawler reaches once, from
// the directory, and never again. The old site-wide block showed the same eight
// highest-scoring boards on all 261 pages, so those eight collected every link and
// 44 boards collected none. Walk the whole catalogue with a stride instead: each
// page shows a different slice, every board lands on about eight other pages, and
// the order is stable per slug so a recrawl sees the same links.
function shelfFor(page, pages, linked, limit = 8) {
  const pool = pages
    .filter((entry) => entry.slug !== page.slug && !linked.has(entry.slug))
    .sort((a, b) => b.score - a.score || a.slug.localeCompare(b.slug));
  if (!pool.length) return [];
  const step = Math.max(1, Math.floor(pool.length / limit));
  const start = slugHash(page.slug) % pool.length;
  const picked = [];
  const seen = new Set();
  for (let offset = 0; picked.length < limit && offset < pool.length; offset += 1) {
    const entry = pool[(start + offset * step) % pool.length];
    if (seen.has(entry.slug)) continue;
    seen.add(entry.slug);
    picked.push(entry);
  }
  for (const entry of pool) {
    if (picked.length >= limit) break;
    if (!seen.has(entry.slug)) picked.push(entry);
  }
  return picked;
}

function slugHash(slug) {
  let hash = 2166136261;
  for (let index = 0; index < slug.length; index += 1) {
    hash = Math.imul(hash ^ slug.charCodeAt(index), 16777619);
  }
  return hash >>> 0;
}

function quickAnswer({ page, ranked, categoryName, nextBoards, guide, answer }) {
  const guideLink = guide
    ? ` Read <a href="${postPath(guide.slug)}">${escapeHtml(guide.title)}</a> before you argue about a row.`
    : "";
  const facts = (answer?.facts || [])
    .map((fact) => `<dt>${escapeHtml(fact.label)}</dt><dd>${escapeHtml(fact.value)}</dd>`)
    .join("");
  return `<section class="article-summary" id="answer" aria-label="Quick answer">
    <p class="card-kicker">Quick answer</p>
    <div class="prose">
      <p class="answer-verdict">${escapeHtml(answer?.verdict || "")}</p>
    </div>
    ${facts ? `<dl class="answer-facts">${facts}</dl>` : ""}
    <div class="prose">
      <p>Sort them in <a href="#maker">the maker on this page</a>, cast a <a href="#vote">vote</a>, or browse <a href="/tier-lists/${escapeHtml(page.category)}">${escapeHtml(categoryName || "this category")}</a>.${page.roster.some((item) => item.role && item.type && item.unlock) ? ` <a href="#roles">Role, type and challenge references</a> come from the dated source and are not a strength rank or a complete unlock guide.` : ranked ? (page.roster.some((item) => item.detail) ? ` <a href="#roster">The editorial notes</a> explain the subjective starting choices.` : "") : ` <a href="#roster">The selected roster</a> is on this page, ahead of the editor.`}${nextBoardSentence(nextBoards)}${guideLink}</p>
    </div>
  </section>`;
}

function factKey(name) {
  return String(name || "")
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/♀/g, "female")
    .replace(/♂/g, "male")
    .replace(/['’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function moveKey(name) {
  return String(name || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

function rosterSheet(page) {
  if (page.roster.some((item) => item.starter) || page.roster.length < 3) return "";
  const pokemon = page.collection === "pokemon-survivor" && page.slug !== "pokemon-survivor-moves";
  const moves = page.slug === "pokemon-survivor-moves";
  const head = pokemon
    ? "<th>Partner</th><th>Type</th><th>Generation</th><th>Summon band</th><th>In the cited file</th>"
    : moves
      ? "<th>Move</th><th>Type</th><th>Behavior</th>"
      : "<th>#</th><th>Name</th>";
  const rows = page.roster.map((item, index) => {
    if (pokemon) {
      const fact = POKE_SURVIVOR_DEX[factKey(item.name)];
      const note = !fact
        ? "Not in revision d667c21"
        : [fact.starter ? "Marked as a starter" : "", fact.legendary ? "Legendary or singular" : ""].filter(Boolean).join("; ") || "—";
      return `<tr><th scope="row">${escapeHtml(item.name)}</th><td>${escapeHtml(fact?.type || "—")}</td><td>${fact ? `Gen ${fact.gen}` : "—"}</td><td>${fact ? String(fact.rarity) : "—"}</td><td>${escapeHtml(note)}</td></tr>`;
    }
    if (moves) {
      const fact = POKE_SURVIVOR_MOVES[moveKey(item.name)];
      return `<tr><th scope="row">${escapeHtml(item.name)}</th><td>${escapeHtml(fact?.type || "Not in the cited move file")}</td><td>${escapeHtml(fact?.kind || "—")}</td></tr>`;
    }
    return `<tr><td class="num">${index + 1}</td><th scope="row">${escapeHtml(item.name)}</th></tr>`;
  }).join("");
  const description = pokemon
    ? "Type, generation and summon band are the developer file's own fields at revision d667c21. The summon band is a gacha number from 1 to 5. It is not an S through F rank, and this board still starts unranked."
    : moves
      ? "Type and behavior are the tags in the developer's move file at revision d667c21. They describe how the move is implemented. They are not a damage ranking."
      : "Every name is listed in the roster's source order. This table does not assign S through F. Rank them in the editor below.";
  return `<section id="roster" class="stack-sm">
    ${sectionHead({
      eyebrow: "The roster",
      title: `${page.roster.length} ${page.name} names to compare`,
      description,
    })}
    <div class="table-wrap${page.roster.length > 24 ? " table-bounded" : ""}">
      <table>
        <thead><tr>${head}</tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="table-hint">Swipe sideways to see every column.</p>
  </section>`;
}

function roleGuide(page) {
  const detailed = page.roster.filter((item) => item.role && item.type && item.unlock);
  if (detailed.length < 3) return "";
  const seen = new Set();
  const rows = detailed
    .map((item) => {
      const anchor = itemKey(item.role);
      const id = seen.has(anchor) ? "" : ` id="role-${anchor}"`;
      seen.add(anchor);
      return `<tr${id}>
        <th scope="row">${escapeHtml(item.name)}</th>
        <td>${escapeHtml(item.type)}</td>
        <td>${escapeHtml(item.role)}</td>
        <td>${escapeHtml(item.detail || "")}</td>
        <td>${escapeHtml(item.unlock)}</td>
      </tr>`;
    })
    .join("");
  return `<section id="roles" class="stack-sm">
    ${sectionHead({
      eyebrow: "From the cited page",
      title: `${detailed.length} ${page.name} partners by role`,
      description: page.slug === "pokebonk" ? "Role, type, passive and challenge references are the community source's v0.8.13 snapshot. They are not tested current strength or a complete unlock procedure; current in-game previews take priority." : "Role, type, passive and challenge references come from the dated source below. They are not tested current strength or a complete unlock procedure.",
    })}
    <div class="table-wrap${detailed.length > 24 ? " table-bounded" : ""}">
      <table class="vote-table">
        <thead><tr><th>Partner</th><th>Type</th><th>Role</th><th>What the source says</th><th>Source challenge</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
  </section>`;
}

function comparisonPrompt(page) {
  if (page.slug === "bfdi-characters") return "Choose a series or season, then compare characterization, humour and relationships. Explain which scenes inform your personal choices.";
  if (page.category === "gaming" || page.category === "tabletop-tcg") return "Choose one game mode and version before comparing results. Keep personal observations separate from published evidence.";
  return "Choose a clear personal criterion, compare the entries on that basis, and explain why you place each one in its row.";
}

function editorialNotes(page) {
  const detailed = page.roster.filter((item) => item.detail);
  if (!detailed.length || !page.roster.some((item) => item.starter)) return "";
  return `<section id="roster" class="stack-sm">
    ${sectionHead({ eyebrow: "Editorial choices", title: "Scope and reasons for the starting rows", description: "These notes explain subjective editorial preferences. They are not audience vote totals, official results or measured strength. Independent human review is shown separately above." })}
    <div class="table-wrap table-bounded"><table>
      <thead><tr><th>Name</th><th>Starting row</th><th>Scope</th><th>Editorial note</th></tr></thead>
      <tbody>${detailed.map((item) => `<tr><th scope="row">${escapeHtml(item.name)}</th><td>${escapeHtml(item.starter || "Unranked")}</td><td>${escapeHtml(item.role || "See page scope")}</td><td>${escapeHtml(item.detail)}</td></tr>`).join("")}</tbody>
    </table></div>
  </section>`;
}

function nextBoardSentence(boards) {
  if (!boards.length) return "";
  const links = boards.map((entry) => `<a href="${escapeHtml(entry.path)}">${escapeHtml(entry.name)} tier list</a>`);
  const text = links.length === 1 ? links[0] : `${links.slice(0, -1).join(", ")} and ${links[links.length - 1]}`;
  return ` People comparing nearby rosters also open ${text}.`;
}

// Three names read best, but a long subject plus long item names would push the
// snippet past what a search result shows, so the sentence drops to two names
// and then one before it is ever clamped mid-word.
function summaryFor(page, tail) {
  if (!page.roster.some((item) => item.starter)) return `Make your own ${page.name} tier list.`;
  for (const limit of [3, 2, 1]) {
    const names = topNames(page, limit);
    if (!names.length) break;
    const sentence = `${joinNames(names)} ${names.length > 1 ? "head" : "heads"} this ${page.name} tier list.`;
    if (sentence.length + 1 + tail.length <= DESCRIPTION_MAX) return sentence;
  }
  return `${page.name} tier list, ranked by tier.`;
}

// The roster order the reader sees, so "top of the board" in the snippet and
// the first sentence matches the board further down the page.
function topNames(page, limit = 3) {
  return page.roster
    .filter((item) => item.starter)
    .sort((left, right) => TIERS.indexOf(left.starter) - TIERS.indexOf(right.starter))
    .slice(0, limit)
    .map((item) => item.name);
}

function joinNames(names) {
  if (names.length <= 1) return names[0] || "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function guidesFor(category) {
  const byCategory = {
    gaming: ["how-to-make-a-tier-list", "tier-list-ideas-for-gaming", "s-tier-meaning"],
    "anime-manga": ["anime-tier-list-guide", "how-to-make-a-tier-list", "tier-list-examples"],
    "movies-tv": ["tier-list-examples", "what-is-a-tier-list", "how-to-share-a-tier-list"],
    music: ["tier-list-examples", "s-tier-meaning", "what-is-a-tier-list"],
    "food-drink": ["tier-list-examples", "how-to-make-a-tier-list", "how-to-share-a-tier-list"],
    sports: ["tier-list-examples", "tier-list-vs-ranking", "what-is-a-tier-list"],
    tech: ["how-to-make-a-tier-list", "tier-list-vs-ranking", "tier-list-maker-on-mobile"],
    internet: ["s-tier-meaning", "tier-list-examples", "how-to-share-a-tier-list"],
    "tabletop-tcg": ["how-to-make-a-tier-list", "tier-list-vs-ranking", "tier-list-examples"],
  };
  const wanted = new Set(byCategory[category] || byCategory.gaming);
  return BLOG_POSTS.filter((post) => wanted.has(post.slug)).slice(0, 3);
}

function displayBoard(page, counts) {
  const board = { S: [], A: [], B: [], C: [], D: [], F: [], unranked: [] };
  for (const tier of [...TIERS, "unranked"]) {
    for (const item of page.board?.[tier] || []) {
      const entry = counts.get(itemKey(item.name));
      const target = entry?.communityTier || tier;
      board[target].push(item);
    }
  }
  return board;
}

function orderedItems(page) {
  const items = [];
  for (const tier of [...TIERS, "unranked"]) {
    for (const item of page.board?.[tier] || []) {
      items.push({ item, starter: tier === "unranked" ? null : tier });
    }
  }
  return items;
}

function picksFor(page, counts) {
  const entries = page.roster.map((item) => {
    const key = itemKey(item.name);
    const entry = counts.get(key);
    return {
      item,
      starter: item.starter || null,
      tier: entry?.communityTier || item.starter || null,
      votes: entry?.total || 0,
      community: Boolean(entry?.communityTier),
      average: entry?.average ?? -1,
    };
  });
  return entries
    .filter((entry) => entry.tier)
    .sort((left, right) => {
      if (right.average !== left.average) return right.average - left.average;
      return TIERS.indexOf(left.tier) - TIERS.indexOf(right.tier);
    })
    .slice(0, 6);
}

export function formatDate(value) {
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
