// Commercial workflow landing pages for head-term tool queries ("tier list
// template" and "ranking maker"). Each page embeds the live S–F maker with a
// tailored starter board, practical workflows, honest free vs 4K pricing copy,
// and structured FAQPage + WebApplication JSON-LD.

import { MAKER_LANDINGS, isMakerLandingIndexable, makerLandingHref } from "../data/maker-landings.js";
import { resolveCollections } from "../data/template-collections.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, webPageSchema } from "../seo/schema.js";
import { breadcrumbs, ctaBand, faqList, sectionHead } from "../ui/components.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { renderMaker } from "../ui/maker.js";
import { faqPageSchema, webAppSchema } from "./schema-helpers.js";

export const WORKFLOW_PAGES = Object.freeze([
  Object.freeze({
    slug: "tier-list-template",
    path: "/tier-list-template",
    h1: "Tier List Template",
    eyebrow: "Free S–F Template · Custom Rows · PNG & 4K Export",
    seoTitle: "Tier List Template — Free S to F Blank & Starter Boards",
    seoDescription:
      "Customize a free S–F tier list template in your browser. Rename rows, upload images, download a 1400 px PNG free, or export watermark-free 4K PNGs from $19.",
    lede:
      "Start with a clean S–F tier list template that works on the first click. Rename row labels, change tier colors, drag or tap items on desktop or mobile, and export a 1400 px PNG free with no account — or unlock watermark-free 3850 px 4K exports from $19.",
    answerText:
      "A tier list template gives you a ready-to-edit S, A, B, C, D and F ranking grid so you can focus on sorting picks instead of drawing rows by hand. Customize this blank template directly below or load any of our checked starter rosters across games, anime, movies, music, sports and food. Free exports download as a 1400 px PNG with no sign-up, while optional one-time 4K packs ($19 30-Day HD Pack, $49 Creator Lifetime, $149 Team / Streamer Studio) deliver 3850 px watermark-free PNGs and transparent stream overlays.",
    makerTitle: "Custom S–F Tier List Template",
    makerEyebrow: "Live template editor",
    makerHeading: "Edit your S–F tier list template right here",
    makerDescription:
      "Filter example cards by use case, click any tier label to rename it, upload your own images, or clear the sample chips to start completely blank.",
    makerNote: "Click Edit on any row to rename or recolor tiers, or press Clear to start blank.",
    filterTags: ["Creator", "Streamer", "Classroom", "Team"],
    starterBoard: {
      S: [
        { name: "Flagship Pick", tags: ["Creator", "Team"] },
        { name: "Stream Highlight", tags: ["Streamer", "Creator"] },
      ],
      A: [
        { name: "Core Favorite", tags: ["Creator", "Classroom"] },
        { name: "High-ROI Initiative", tags: ["Team"] },
      ],
      B: [
        { name: "Situational Choice", tags: ["Streamer", "Team"] },
        { name: "Lesson Example", tags: ["Classroom"] },
      ],
      C: [
        { name: "Average Baseline", tags: ["Classroom", "Team"] },
      ],
      D: [
        { name: "Needs Rework", tags: ["Team"] },
      ],
      F: [
        { name: "Instant Skip", tags: ["Creator", "Streamer"] },
      ],
    },
    starterPool: [
      { name: "New Contender", tags: ["Creator", "Streamer"] },
      { name: "Discussion Topic", tags: ["Classroom"] },
      { name: "Backlog Idea", tags: ["Team"] },
      { name: "Wildcard Pick", tags: ["Creator", "Streamer"] },
    ],
    workflowsEyebrow: "Practical workflows",
    workflowsTitle: "Four ways people customize an S–F tier list template",
    workflowsDescription:
      "One clean grid adapts to gaming metas, creator videos, classroom discussions and team workshops simply by renaming the row labels.",
    workflows: [
      [
        "YouTube & TikTok creators",
        "Thumbnail-ready S–F breakdowns",
        "Load a game or movie roster, rename rows for your video hook, and export a 3850 px watermark-free 4K PNG so tight crops into S-tier stay razor-sharp on 1080p and 4K timelines.",
      ],
      [
        "Twitch & live streamers",
        "Transparent overlays for OBS scenes",
        "Rank viewer submissions live on stream with tap-or-drag controls, share a read-only remix link in chat, and export transparent-background PNGs over gameplay or camera layouts.",
      ],
      [
        "Classrooms & workshops",
        "Zero-login group sorting exercises",
        "Sort historical events, literature themes, study habits or debate prompts with zero student sign-ups. Rename rows to Essential, Helpful, Optional and Skip in seconds.",
      ],
      [
        "Product & marketing teams",
        "Fast visual prioritization boards",
        "Relabel S–F to P0, P1, P2, Backlog and Cut to align stakeholders in one meeting, then export a clean slide-ready PNG or share a public link with no account wall.",
      ],
    ],
    stepsEyebrow: "Template workflow",
    stepsTitle: "From blank template to shareable PNG in three steps",
    steps: [
      [
        "Pick blank S–F or a starter roster",
        "Start in the live template above, or open any checked roster from the Templates library so character, movie or brand names are already populated.",
      ],
      [
        "Customize labels, colors and images",
        "Select Edit beside any row to rename tiers, pick a color swatch, add up to 12 rows or upload JPEG, PNG, WebP and GIF tiles up to 5 MB each.",
      ],
      [
        "Share a link or export HD / 4K PNG",
        "Save to generate a shareable link and iframe embed code, download a free 1400 px PNG immediately, or unlock watermark-free 3850 px 4K exports once.",
      ],
    ],
    peerHref: "/ranking-maker",
    peerLabel: "Open the Ranking Maker",
    llms: "Customizable blank and starter S–F tier list template with custom rows, PNG export, and 4K creator packs.",
    faqs: [
      [
        "Is this tier list template free to customize and download?",
        "Yes. You can rename rows, change tier colors, upload your own images, save a share link and download a 1400 px PNG free with no account. Optional one-time 4K packs start at $19 ($49 Creator Lifetime) for watermark-free 3850 px PNGs and transparent backgrounds.",
      ],
      [
        "Can I rename the S, A, B, C, D and F template labels and colors?",
        "Yes. Click any tier label directly or open Edit beside a row to change its text and color swatch. You can add up to 12 rows, reorder rows up or down, delete unused tiers and undo changes at any time.",
      ],
      [
        "How do I remove the footer credit line and export in 4K?",
        "Free 1400 px PNG exports include a small site credit line at the bottom. Unlocking the one-time $19 30-Day HD Export Pack, $49 Creator Lifetime or $149 Team / Streamer Studio removes the footer credit, upgrades resolution to 3850 px wide and adds a Transparent background toggle.",
      ],
      [
        "Can I use this template with my own pictures or brand icons?",
        "Yes. Use Add images in the template tray to upload JPEG, PNG, WebP or GIF images up to 5 MB each, or type text labels directly into the box. Make sure you have permission to publish any uploaded media.",
      ],
      [
        "Can teachers, streamers or teams reuse a tier list template without logins?",
        "Yes. No participant or viewer needs an account to view a shared link or build from a blank template. Team / Streamer Studio ($149 one-time) adds multi-seat receipt access, commercial stream overlays and live voting studio boards.",
      ],
      [
        "Do I pay a monthly subscription for Pro templates or 4K exports?",
        "Never. Every paid export pack on tier-list.org is a single one-time USD payment that never auto-renews: $19 for 30 days, $49 for Creator Lifetime or $149 for Team / Streamer Studio.",
      ],
    ],
  }),
  Object.freeze({
    slug: "ranking-maker",
    path: "/ranking-maker",
    h1: "Ranking Maker",
    eyebrow: "Free Visual Ranking Maker · S–F & Custom Tiers · No Login",
    seoTitle: "Ranking Maker — Free Visual S–F Creator | Tier List",
    seoDescription:
      "Build and share visual rankings online with our free ranking maker. Customize S–F tiers, drag items on desktop or mobile, and export 1400 px or 4K PNGs.",
    lede:
      "Turn any debate, shortlist or scoring session into a visual ranking people read in two seconds. Drag items on desktop, tap-to-place on phones, customize up to 12 tier rows, and export a 1400 px PNG free — or upgrade once to watermark-free 4K PNGs from $19.",
    answerText:
      "A visual ranking maker organizes options into clear horizontal tiers (S through F or your own custom scale) instead of a plain numbered list, making top picks, solid contenders and clear skips obvious at a glance. Build your ranking directly in the browser below with drag-and-drop, mobile tap-to-place, 1-click Auto-draft and instant Undo. Saving creates a share link and read-only embed with zero sign-up; 1400 px PNG exports are free, and one-time 4K packs ($19 HD Export Pack, $49 Creator Lifetime, $149 Team / Streamer Studio) unlock 3850 px watermark-free exports and transparent stream overlays.",
    makerTitle: "Visual Ranking Board",
    makerEyebrow: "Live ranking studio",
    makerHeading: "Build your visual ranking below",
    makerDescription:
      "Drag items between tiers, tap an item then a row on mobile, click Auto-draft to sort queued picks instantly, or add your own custom entries.",
    makerNote: "Drag on desktop or tap-to-place on mobile. Every move is undoable.",
    filterTags: ["Creators", "Streamers", "Classroom", "Product Team"],
    starterBoard: {
      S: [
        { name: "Clear Standout", tags: ["Creators", "Product Team"] },
        { name: "Viewer Favorite", tags: ["Streamers", "Creators"] },
      ],
      A: [
        { name: "Strong Contender", tags: ["Creators", "Product Team"] },
        { name: "Class Consensus", tags: ["Classroom"] },
      ],
      B: [
        { name: "Solid Mid-Tier", tags: ["Streamers", "Classroom"] },
      ],
      C: [
        { name: "Niche / Situational", tags: ["Product Team", "Streamers"] },
      ],
      D: [
        { name: "Below Expectations", tags: ["Creators"] },
      ],
      F: [
        { name: "Hard Pass", tags: ["Creators", "Streamers"] },
      ],
    },
    starterPool: [
      { name: "Dark Horse Pick", tags: ["Creators", "Streamers"] },
      { name: "Student Proposal", tags: ["Classroom"] },
      { name: "Q4 Experiment", tags: ["Product Team"] },
      { name: "Community Nominee", tags: ["Streamers", "Creators"] },
    ],
    workflowsEyebrow: "Built for every ranking format",
    workflowsTitle: "Why creators, classrooms and teams use a visual ranking maker",
    workflowsDescription:
      "Plain numbered lists hide ties and gaps. Tiered visual rankings show clear separation between elite picks, solid options and skips.",
    workflows: [
      [
        "Creators & reviewers",
        "Sharper thumbnails and video graphics",
        "Rank games, movies, gear or software in minutes, then export crisp 3850 px 4K PNGs with no footer credit so viewers can zoom into every label on mobile or desktop.",
      ],
      [
        "Streamers & communities",
        "Interactive live ranking segments",
        "Run live tier-ranking streams, share a public board URL so viewers can remix their own take, and drop transparent alpha PNGs straight into OBS or Streamlabs.",
      ],
      [
        "Teachers & facilitators",
        "Fast consensus & rubric visuals",
        "Run in-class ranking debates or workshop retrospectives with zero logins. Rename rows to Must Know, Good to Know and Review Later, then save an image for slides.",
      ],
      [
        "Product, ops & growth teams",
        "Clear priority tiers without spreadsheets",
        "Group roadmap bets, vendor shortlists or campaign ideas into custom rows (Now, Next, Later, Drop) and paste a transparent PNG straight into Notion, Keynote or Google Slides.",
      ],
    ],
    stepsEyebrow: "How it works",
    stepsTitle: "Create and publish a visual ranking in three quick steps",
    steps: [
      [
        "Add your items or load a starter roster",
        "Type names, upload up to 5 MB images per tile, or jump into a pre-populated board from our template library to skip manual typing.",
      ],
      [
        "Sort tiers with drag, tap or Auto-draft",
        "Place picks across S–F or rename rows to fit your scoring rubric. Use Auto-draft to populate a fast starting layout and 1-click Undo if you change your mind.",
      ],
      [
        "Export PNG or share a remixable link",
        "Download a free 1400 px PNG immediately, copy a public share link or iframe embed, or unlock one-time 3850 px watermark-free 4K exports from $19.",
      ],
    ],
    peerHref: "/tier-list-template",
    peerLabel: "Customize a Tier List Template",
    llms: "Free browser-based visual ranking maker with custom tier rows, mobile tap-to-place, shareable links, and 4K PNG export.",
    faqs: [
      [
        "How is a ranking maker different from a simple numbered list?",
        "A numbered list forces you to argue whether #4 beats #5. A visual ranking maker groups items into clear bands (like S through F or Must-Have through Skip), showing ties, tiers and drop-offs in one scannable image.",
      ],
      [
        "Can I use this ranking maker without creating an account?",
        "Yes. You can add items, upload images, rename rows, save a public share link and download a 1400 px PNG with zero login. Sign in only if you want saved boards tied to one account across devices.",
      ],
      [
        "Does the ranking maker work cleanly on phones and tablets?",
        "Yes. Tap any item once to select it, then tap the target row to place it — no awkward touch dragging required. Exported PNGs always render at full 1400 px (or 3850 px in 4K) regardless of phone screen width.",
      ],
      [
        "What is included in the paid Creator Lifetime and Team Studio packs?",
        "Free includes unlimited boards, sharing and 1400 px PNGs with a small footer credit. Optional one-time packs unlock watermark-free 3850 px 4K PNGs and transparent backgrounds: $19 for 30 days (HD Export Pack), $49 for Creator Lifetime (custom brand header + cloud save) and $149 for Team / Streamer Studio (commercial overlays, multi-seat access and live voting).",
      ],
      [
        "Can I customize row names and tier colors for non-gaming rankings?",
        "Yes. Click any row label or press Edit beside a row to set custom names (such as P0–P3, Must Watch–Skip or Top Pick–Pass) and pick from the built-in color swatches. You can use up to 12 rows.",
      ],
      [
        "Are any ranking maker plans a recurring subscription?",
        "No. Every paid pack is a single one-time USD payment with instant browser unlock and an email receipt link so you can re-activate on another workstation.",
      ],
    ],
  }),
]);

const WORKFLOW_BY_PATH = new Map(WORKFLOW_PAGES.map((entry) => [entry.path, entry]));

export function workflowPageByPath(pathname) {
  return WORKFLOW_BY_PATH.get(pathname) || null;
}

export function renderWorkflowLanding({ site, workflow, pages = [], categories = [] }) {
  const path = workflow.path;
  const collections = resolveCollections(pages).slice(0, 8);
  const indexableMakers = MAKER_LANDINGS.filter((landing) => isMakerLandingIndexable(landing, pages)).slice(0, 6);
  const starterPages = pages.slice(0, 8);
  const totalItems = pages.reduce((sum, page) => sum + (page.roster?.length || 0), 0);
  const groupedItems = String(totalItems).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

  const trail = [
    { label: "Home", href: "/" },
    { label: "Templates", href: "/templates" },
    { label: workflow.h1, href: path },
  ];

  const meta = pageMeta({
    site,
    title: workflow.seoTitle,
    description: workflow.seoDescription,
    path,
  });

  const schema = [
    breadcrumbSchema(site, trail),
    webPageSchema(site, {
      name: workflow.h1,
      path,
      description: meta.description,
    }),
    webAppSchema(site),
    faqPageSchema(workflow.faqs),
  ];

  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <p class="eyebrow">${escapeHtml(workflow.eyebrow)}</p>
  <h1>${escapeHtml(workflow.h1)}</h1>
  <p class="lede">${escapeHtml(workflow.lede)}</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="#studio" data-track="${escapeAttr(workflow.slug)}:open-studio">Start ranking now</a>
    <a class="btn" href="/tier-list-maker" data-track="${escapeAttr(workflow.slug)}:full-maker">Open full maker studio</a>
    <a class="btn" href="/templates" data-track="${escapeAttr(workflow.slug)}:templates">Browse ${pages.length} starter boards</a>
    <a class="btn btn-ghost" href="/pricing#creator_lifetime" data-track="${escapeAttr(workflow.slug)}:pricing">4K PNG from $19</a>
  </div>
  <div class="row">
    <span class="badge badge-live"><span class="dot"></span>Zero login required</span>
    <span class="badge">Free 1400 px PNG</span>
    <span class="badge">Custom row labels &amp; colors</span>
    <span class="badge">3850 px 4K from $19</span>
  </div>
</div>

<section class="section-tight"><div class="wrap">
  <div class="answer-block" data-answer-block>
    <p class="eyebrow">In short</p>
    <p>${escapeHtml(workflow.answerText)}</p>
  </div>
</div></section>

<section id="studio" class="section-tight"><div class="wrap stack">
  ${sectionHead({
    eyebrow: workflow.makerEyebrow,
    title: workflow.makerHeading,
    description: workflow.makerDescription,
    action: `<a class="btn btn-sm" href="/4k-tier-list-export">Compare free vs 4K PNG</a>`,
  })}
  ${renderMaker({
    title: workflow.makerTitle,
    board: workflow.starterBoard,
    pool: workflow.starterPool,
    filterTags: workflow.filterTags,
    slug: workflow.slug,
    mode: "new",
    note: workflow.makerNote,
  })}
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: workflow.workflowsEyebrow,
    title: workflow.workflowsTitle,
    description: workflow.workflowsDescription,
  })}
  <div class="grid cols-2">
    ${workflow.workflows
      .map(
        ([kicker, title, text]) => `<div class="card">
      <p class="card-kicker">${escapeHtml(kicker)}</p>
      <h3>${escapeHtml(title)}</h3>
      <p class="small muted">${escapeHtml(text)}</p>
    </div>`,
      )
      .join("")}
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: workflow.stepsEyebrow,
    title: workflow.stepsTitle,
  })}
  <div class="grid cols-3">
    ${workflow.steps
      .map(
        ([title, text], index) => `<div class="card">
      <p class="card-kicker">Step ${index + 1}</p>
      <h3>${escapeHtml(title)}</h3>
      <p class="small muted">${escapeHtml(text)}</p>
    </div>`,
      )
      .join("")}
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Free vs one-time 4K export",
    title: "Export free at 1400 px, or upgrade once for 4K & overlays",
    description:
      "Every drag, custom tier label and share link is free forever. Upgrade once only when you need crisp 3850 px thumbnails, transparent stream overlays or team multi-seat rights.",
    action: `<a class="btn btn-sm btn-primary" href="/pricing#creator_lifetime" data-track="${escapeAttr(workflow.slug)}:see-plans">See Plans →</a>`,
  })}
  <div class="grid cols-3">
    <div class="card">
      <p class="card-kicker">Free · $0 forever</p>
      <h3>1400 px PNG &amp; share link</h3>
      <p class="small muted">Unlimited boards, custom labels and colors, image uploads, share links, read-only embeds and 1400 px PNG export with a small footer credit.</p>
    </div>
    <div class="card">
      <p class="card-kicker">Popular · $19 pass / $49 Lifetime</p>
      <h3>Watermark-free 3850 px 4K PNG</h3>
      <p class="small muted">2.75× wider 4K export with zero credit line, transparent PNG alpha for OBS and slides, plus custom brand header and cloud saves on Creator Lifetime.</p>
    </div>
    <div class="card">
      <p class="card-kicker">Studio · $149 one-time</p>
      <h3>Team &amp; Streamer Studio</h3>
      <p class="small muted">Everything in Creator Lifetime plus commercial broadcast overlays, multi-seat receipt access and live audience co-ranking studio boards — zero subscription.</p>
    </div>
  </div>
</div></section>

${
  starterPages.length
    ? `<section class="section-tight"><div class="wrap stack">
  ${sectionHead({
    eyebrow: `${pages.length} starter boards · ${groupedItems} items`,
    title: "Load a ready-made starter roster",
    description:
      "Skip typing from scratch. Open any checked roster straight into the maker or browse by category.",
    action: `<a class="btn btn-sm" href="/templates">All starter templates</a>`,
  })}
  <div class="chips">
    ${starterPages
      .map(
        (page) =>
          `<a class="chip" href="/tier-list-maker?list=${encodeURIComponent(page.slug)}">${escapeHtml(page.name)} <span class="n">${page.roster.length}</span></a>`,
      )
      .join("")}
    ${categories
      .filter((category) => category.count >= 3)
      .slice(0, 5)
      .map(
        (category) =>
          `<a class="chip" href="/templates/${encodeURIComponent(category.slug)}">${escapeHtml(category.emoji)} ${escapeHtml(category.name)} <span class="n">${category.count}</span></a>`,
      )
      .join("")}
  </div>
  ${
    collections.length || indexableMakers.length
      ? `<div class="chips">
    <a class="chip" href="${escapeAttr(workflow.peerHref)}">${escapeHtml(workflow.peerLabel)}</a>
    <a class="chip" href="/alignment-chart-maker">Alignment chart maker</a>
    <a class="chip" href="/4k-tier-list-export">4K PNG &amp; stream export</a>
    ${collections
      .slice(0, 4)
      .map(
        (entry) =>
          `<a class="chip" href="${escapeAttr(entry.path)}">${escapeHtml(entry.emoji)} ${escapeHtml(entry.name)} <span class="n">${entry.count}</span></a>`,
      )
      .join("")}
    ${indexableMakers
      .slice(0, 3)
      .map(
        (entry) => `<a class="chip" href="${escapeAttr(makerLandingHref(entry))}">${escapeHtml(entry.h1)}</a>`,
      )
      .join("")}
  </div>`
      : ""
  }
</div></section>`
    : ""
}

<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({
    eyebrow: "FAQ",
    title: `${workflow.h1} questions`,
    description: "Clear answers on customization, free 1400 px downloads, 4K watermark-free exports and one-time pricing.",
  })}
  ${faqList(workflow.faqs, { id: `${workflow.slug}-faq` })}
</div></section>

${ctaBand({
  site,
  title: "Ready to publish a crisp, shareable board?",
  text: "Rank in seconds for free with no sign-up, or unlock watermark-free 3850 px 4K exports and transparent stream overlays once.",
})}
`;

  return { meta, schema, body, includeMaker: true };
}
