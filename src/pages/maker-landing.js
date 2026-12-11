import { MAKER_LANDINGS, makerLandingHref, resolveMakerLandingBoard } from "../data/maker-landings.js";
import { pageMeta } from "../seo/meta.js";
import { breadcrumbSchema, webPageSchema } from "../seo/schema.js";
import { breadcrumbs, faqList, sectionHead } from "../ui/components.js";
import { escapeAttr, escapeHtml } from "../ui/escape.js";
import { renderMaker } from "../ui/maker.js";
import { faqPageSchema } from "./schema-helpers.js";

export function renderMakerLanding({ site, landing, page }) {
  const resolved = resolveMakerLandingBoard(landing, page);
  const path = makerLandingHref(landing);
  const boardPath = resolved.comparisonPath;
  const peerMakers = MAKER_LANDINGS.filter((entry) => entry.slug !== landing.slug);
  const trail = [
    { label: "Home", href: "/" },
    { label: "Templates", href: "/templates" },
    { label: landing.h1, href: path },
  ];
  const meta = pageMeta({
    site,
    title: landing.seoTitle,
    description: landing.seoDescription,
    path,
    robots: resolved.indexable ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" : "noindex,follow",
  });
  const schema = [
    breadcrumbSchema(site, trail),
    webPageSchema(site, { name: landing.h1, path, description: landing.seoDescription }),
    faqPageSchema(landing.faqs),
  ];
  const criteriaSection = landing.criteria?.length
    ? `<section class="section-tight"><div class="wrap stack">
  ${sectionHead({
    eyebrow: "Ranking method",
    title: `How to set criteria on your ${resolved.subjectName} board`,
    description: "Three quick ground rules make your exported image clear enough that viewers debate your picks instead of guessing your rules.",
  })}
  <div class="grid cols-3">${landing.criteria
    .map(
      ([title, text], index) => `<div class="card">
      <p class="card-kicker">Rule ${index + 1}</p>
      <h3>${escapeHtml(title)}</h3>
      <p class="small muted">${escapeHtml(text)}</p>
    </div>`,
    )
    .join("")}</div>
</div></section>`
    : "";
  const peerSection = peerMakers.length
    ? `<section class="section-tight"><div class="wrap stack">
  ${sectionHead({
    eyebrow: "More game makers",
    title: "Other roster tier list makers",
  })}
  <div class="chips">
    ${peerMakers
      .map((entry) => `<a class="chip" href="${escapeAttr(makerLandingHref(entry))}">${escapeHtml(entry.h1)}</a>`)
      .join("")}
    <a class="chip" href="/templates">All starter templates</a>
  </div>
</div></section>`
    : "";
  const secondaryAction = boardPath
    ? `<a class="btn" href="${escapeHtml(boardPath)}">Read the ${escapeHtml(resolved.subjectName)} ranking</a>`
    : `<a class="btn" href="/templates/gaming">Gaming starter templates</a>`;
  const comparisonNote = boardPath
    ? `<p class="small">The comparison board, with its own votes, stays at <a href="${escapeHtml(boardPath)}">${escapeHtml(resolved.subjectName)} tier list</a>.</p>`
    : `<p class="small">Browse more starter boards in the <a href="/templates">template library</a>.</p>`;
  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <p class="eyebrow">Maker · ${escapeHtml(resolved.subjectName)} · ${resolved.rosterLength} names</p>
  <h1>${escapeHtml(landing.h1)}</h1>
  <p class="lede">${escapeHtml(landing.lede)}</p>
  <p>${escapeHtml(landing.audience)}</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="#maker">Open the maker</a>
    ${secondaryAction}
    <a class="btn" href="/pricing#creator_lifetime">4K PNG from $19</a>
  </div>
</div>
<section id="maker" class="section-tight"><div class="wrap stack">
  ${sectionHead({
    eyebrow: "The maker",
    title: landing.h1,
    description: resolved.filterTags.length
      ? "Filter items by mode tag above the rows, then drag or tap picks across S through F. Saving creates your own shareable board."
      : "The roster is the published starter board. Drag or tap a name into a tier. Saving here does not change the public ranking.",
  })}
  ${renderMaker({
    title: landing.h1,
    board: resolved.board,
    pool: resolved.unranked,
    filterTags: resolved.filterTags,
    slug: resolved.saveSlug,
    mode: "new",
    note: resolved.filterTags.length
      ? "Filter by mode tag, or drag and tap items across S–F."
      : "Drag, or tap an item and then a tier.",
  })}
</div></section>
${criteriaSection}
<section class="section-tight"><div class="wrap stack">
  ${sectionHead({
    eyebrow: "FAQ",
    title: "Before you export",
    description: "The free board is enough to rank and share. The $19 pack is only the larger PNG.",
  })}
  ${faqList(landing.faqs)}
  ${comparisonNote}
</div></section>
${peerSection}`;
  return { meta, schema, body, includeMaker: true };
}
