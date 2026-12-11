import { TIERS } from "../data/keywords.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, webAppSchema } from "../seo/schema.js";
import { breadcrumbs, categoryBadge, ctaBand, faqList, itemKey, sectionHead } from "../ui/components.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";

const PATH = "/blind-rank";

export const FEATURED_BLIND_SLUGS = [
  "genshin-impact",
  "anime-characters",
  "aba",
  "pokebonk",
  "bfdi-characters",
  "one-piece-arcs",
  "valorant",
  "pokemon-go",
  "fruit",
  "league-of-legends",
];

const SLOT_TIERS = ["s", "s", "a", "a", "b", "b", "c", "c", "d", "f"];

const FAQS = [
  [
    "How does the Blind Rank 1–10 game work?",
    "Ten random picks are drawn one at a time from the selected roster. You must lock each pick into an open slot from #1 (best) to #10 (bottom) before seeing the next draw. Once a slot is filled, it cannot be moved.",
  ],
  [
    "How is the Blind Rank Accuracy Score calculated?",
    "On boards with starter or community consensus tiers (S through F), we compare each of your ten placements against that item's consensus tier span among the ten drawn picks. On unranked rosters, we show how closely your blind picks track the roster's default order.",
  ],
  [
    "Can I play Blind Rank 1–10 with any topic?",
    "Yes. Use the roster switcher above the game to play with any of our 260+ gaming, anime, movies, food, music, and pop-culture boards, or jump from any tier list page with one click.",
  ],
  [
    "Can I export my Blind Rank 1–10 results as an image?",
    "Yes. As soon as all 10 slots are locked, click Export PNG to generate a 1080×1320 vertical card right in your browser — sized for TikTok, YouTube Shorts, Discord, and X with no sign-up required.",
  ],
  [
    "Do I need an account to play or share my Blind Rank?",
    "No. Playing, copying your numbered 1–10 share text, and exporting the PNG card all work immediately in your browser with zero login.",
  ],
];

export function resolveBlindTopic(pages, requestedSlug = "") {
  const eligible = (pages || []).filter((entry) => Array.isArray(entry.roster) && entry.roster.length >= 10);
  if (!eligible.length) return null;
  if (requestedSlug) {
    const exact = eligible.find((entry) => entry.slug === requestedSlug);
    if (exact) return exact;
  }
  for (const slug of FEATURED_BLIND_SLUGS) {
    const match = eligible.find((entry) => entry.slug === slug);
    if (match) return match;
  }
  return eligible[0];
}

export function renderBlindRank({ site, page, counts = new Map(), pages = [] }) {
  const eligible = (pages || []).filter((entry) => Array.isArray(entry.roster) && entry.roster.length >= 10);
  const active = page || resolveBlindTopic(eligible);
  const featured = FEATURED_BLIND_SLUGS
    .map((slug) => eligible.find((entry) => entry.slug === slug))
    .filter(Boolean);
  const jumpBoards = featured.filter((entry) => entry.slug !== active?.slug).slice(0, 6);
  const allOptions = [...eligible].sort((a, b) => (b.score || 0) - (a.score || 0) || a.name.localeCompare(b.name));

  const items = (active?.roster || []).map((item, index) => {
    const entry = counts.get(itemKey(item.name));
    const tier = entry?.communityTier || item.starter || null;
    const tierIndex = tier ? TIERS.indexOf(tier) : -1;
    return {
      name: item.name,
      tier: tierIndex >= 0 ? tier : null,
      order: index,
      ...(item.image ? { image: item.image } : {}),
    };
  });
  const hasConsensus = items.filter((item) => item.tier).length >= 5;

  const payload = {
    slug: active?.slug || "genshin-impact",
    name: active?.name || "Genshin Impact",
    path: active?.path || "/tier-list/genshin-impact",
    category: active?.category || "gaming",
    hasConsensus,
    items,
  };
  const json = JSON.stringify(payload).replace(/</g, "\\u003c");
  const topicName = payload.name;

  const meta = pageMeta({
    site,
    title: "Blind Rank 1–10 Game — Random Tier List",
    description:
      "Play Blind Rank 1–10 online. Draw 10 random picks from 260+ game, anime, and pop-culture rosters, lock each slot blind, and export a PNG card.",
    path: PATH,
  });

  const trail = [
    { label: "Home", href: "/" },
    { label: "Blind Rank 1–10", href: PATH },
  ];

  const schema = [
    breadcrumbSchema(site, trail),
    webAppSchema(site, { name: "Blind Rank 1–10 Game", path: PATH }),
    faqPageSchema(FAQS),
  ];

  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <div class="row">
    <span class="badge badge-live"><span class="dot"></span>Viral 1–10 Challenge</span>
    ${active?.category ? categoryBadge(active.category) : ""}
    <span class="badge">${items.length} picks in pool</span>
    <span class="badge">Free PNG card</span>
  </div>
  <h1>Blind Rank 1–10: ${escapeHtml(topicName)}</h1>
  <p class="lede">Ten random ${escapeHtml(topicName)} picks appear one at a time. Lock each one into an open slot from #1 to #10 before seeing who comes next — no swaps, no peeks.</p>
</div>

<section class="section-tight" id="game"><div class="wrap">
  <h2 class="sr-only">Play Blind Rank 1–10</h2>
  <div class="blind-shell" data-blind-rank>
    <div class="blind-toolbar">
      <div class="blind-picker">
        <label for="blind-rank-topic" class="small muted">Topic roster</label>
        <select id="blind-rank-topic" class="input blind-select" data-blind-topic>
          ${allOptions
            .map(
              (entry) =>
                `<option value="${escapeAttr(entry.slug)}"${entry.slug === payload.slug ? " selected" : ""}>${escapeHtml(entry.name)} (${entry.roster.length})</option>`,
            )
            .join("")}
        </select>
      </div>
      <div class="row">
        <span class="badge badge-live" data-blind-progress><span class="dot"></span>Pick 1 of 10</span>
        <button type="button" class="btn btn-sm" data-blind-restart>New 10 draws</button>
        <a class="btn btn-sm btn-ghost" href="${escapeAttr(payload.path)}">Full ${escapeHtml(topicName)} board</a>
      </div>
    </div>

    <div class="chips blind-quick-topics" aria-label="Popular blind rank rosters">
      ${featured
        .map(
          (entry) =>
            `<a class="chip${entry.slug === payload.slug ? " chip-active" : ""}" href="${PATH}?topic=${encodeURIComponent(entry.slug)}">${escapeHtml(entry.name)}</a>`,
        )
        .join("")}
    </div>

    <div class="blind-stage" data-blind-stage>
      <div class="blind-stage-meta">
        <p class="card-kicker" data-blind-kicker>Now drawing · Pick 1 of 10</p>
        <p class="small muted" data-blind-status role="status" aria-live="polite">Tap any open slot #1–#10 below (or press keys 1–9, 0 for #10).</p>
      </div>
      <div class="blind-current" data-blind-current>
        <span class="blind-avatar" data-blind-avatar aria-hidden="true">?</span>
        <div class="blind-current-copy">
          <p class="blind-current-name" data-blind-name>${escapeHtml(items[0]?.name || "Loading pick…")}</p>
          <p class="tiny muted" data-blind-sub>Where do you lock this pick blind?</p>
        </div>
      </div>
    </div>

    <div class="blind-result" data-blind-result hidden>
      <div class="blind-result-head">
        <div>
          <p class="card-kicker" data-blind-score-label>${hasConsensus ? "Blind Rank Accuracy Score" : "Blind Rank Order Match"}</p>
          <p class="blind-result-score" data-blind-accuracy>0%</p>
          <p class="small muted" data-blind-wildest></p>
        </div>
        <div class="row">
          <button type="button" class="btn btn-primary" data-blind-png>Export PNG</button>
          <button type="button" class="btn" data-blind-copy>Copy Share Text</button>
          <button type="button" class="btn btn-ghost" data-blind-again>Play Again</button>
        </div>
      </div>
      <div class="blind-result-links">
        <span class="small muted">Jump to another roster:</span>
        ${jumpBoards
          .slice(0, 4)
          .map(
            (entry) =>
              `<a class="chip" href="${PATH}?topic=${encodeURIComponent(entry.slug)}">${escapeHtml(entry.name)}</a>`,
          )
          .join("")}
        <a class="chip" href="/tier-list-maker?list=${encodeURIComponent(payload.slug)}">Edit full ${escapeHtml(topicName)} in Maker →</a>
      </div>
    </div>

    <div class="blind-grid" data-blind-slots role="list" aria-label="Blind rank slots 1 to 10">
      ${SLOT_TIERS.map(
        (tier, idx) => `<button type="button" class="blind-slot" data-blind-slot="${idx}" role="listitem">
          <span class="blind-rank-num t-${tier}">#${idx + 1}</span>
          <span class="blind-slot-body" data-slot-body>
            <span class="blind-slot-placeholder">Tap to lock #${idx + 1}</span>
          </span>
          <span class="blind-slot-tag" data-slot-tag></span>
        </button>`,
      ).join("")}
    </div>

    <script type="application/json" data-blind-data>${json}</script>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "How to play",
    title: "Three rules of Blind Rank 1–10",
    description: "Built for fast replays, group-chat arguments, and clean vertical PNG cards you can drop into TikTok, Shorts, or Discord.",
  })}
  <div class="grid cols-3">
    <div class="card"><p class="card-kicker">01 · Draw one blind</p><h3>No peeking ahead</h3><p class="small muted">The game shuffles 10 real picks from the roster and reveals one name at a time. You never know if an S-tier icon is waiting on draw #10.</p></div>
    <div class="card"><p class="card-kicker">02 · Lock #1 to #10</p><h3>Zero take-backs</h3><p class="small muted">Tap any open slot (or press keys 1–9 and 0 on desktop) to commit your pick. Once a number is locked, you have to live with it.</p></div>
    <div class="card"><p class="card-kicker">03 · Score &amp; export</p><h3>Reveal your accuracy</h3><p class="small muted">Finish all 10 picks to see your Blind Rank Accuracy Score against community consensus, copy your 1–10 text card, or download a crisp PNG.</p></div>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Popular rosters",
    title: "More Blind Rank challenges & full boards",
    description: "Every roster below works in Blind Rank 1–10 and also has a full S–F tier list page with live community voting.",
    action: `<a class="btn btn-sm" href="/tier-lists">All 260+ boards</a>`,
  })}
  <div class="grid cols-3">
    ${featured
      .slice(0, 6)
      .map(
        (entry) => `<div class="card stack-sm">
          <div class="between">
            ${categoryBadge(entry.category)}
            <span class="mono tiny muted">${entry.roster.length} picks</span>
          </div>
          <h3>${escapeHtml(entry.name)}</h3>
          <p class="small muted">${escapeHtml(entry.about)}</p>
          <div class="row">
            <a class="btn btn-sm btn-primary" href="${PATH}?topic=${encodeURIComponent(entry.slug)}">Blind Rank</a>
            <a class="btn btn-sm btn-ghost" href="${escapeAttr(entry.path)}">Full board</a>
          </div>
        </div>`,
      )
      .join("")}
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow" id="faq">
  ${sectionHead({ eyebrow: "FAQ", title: "Blind Rank 1–10 questions" })}
  ${faqList(FAQS)}
</div></section>

${ctaBand({
  site,
  title: "Want full S–F control instead of blind luck?",
  text: "Open any roster in the free drag-and-drop Tier List Maker to rank every pick, compare agreement scores, and export a 1400 px or 4K PNG.",
})}
`;

  return { meta, schema, body, includeBlindRank: true };
}
