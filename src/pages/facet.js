import { pageMeta } from "../seo/meta.js";
import { breadcrumbs, ctaBand, sectionHead } from "../ui/components.js";
import { escapeHtml } from "../ui/escape.js";
import { faqPageSchema } from "./schema-helpers.js";

// One facet page = one column the board's wiki publishes, rendered next to the
// board it belongs to. Nothing here ranks anything: the codes list is the
// wiki's list, the class grouping is the wiki's own class column, and the DPS
// order is the wiki's own number. A page that had to invent the data would be
// a doorway, which is exactly what the site's other 259 pages avoid.

const KIND_COPY = {
  codes: {
    eyebrow: "Codes",
    h1: (name) => `${name} codes`,
    lede: (facet, source) =>
      `${facet.items.length} codes copied from ${source} on ${formatDate(facet.checkedAt)}. Each one is listed with the reward the wiki prints beside it.`,
    answer: (name, facet) =>
      `${name} currently has ${facet.items.length} redemption codes in circulation according to ${hostOf(facet.url)}. The most recent additions in that list are ${listNames(facet.items.map((item) => item.code).slice(0, 3))}. Codes are entered in the game's own redeem field, and the reward shown beside each one is what the wiki records for it, not a guaranteed payout — expired codes usually fail with a generic "invalid code" message rather than a reason. This page re-reads the source each time the board is rebuilt, so the list above is the one the wiki showed on ${formatDate(facet.checkedAt)}, and the board itself keeps the tier ranking that the codes are spent on.`,
  },
  class: {
    eyebrow: "Classes",
    h1: (name) => `${name} character classes`,
    lede: (facet, source) =>
      `Every character on the ${source} roster, grouped by the wiki's own ${facet.column} column.`,
    answer: (name, facet) =>
      `${name} splits its roster across ${facet.groups.length} ${facet.column} groups on ${hostOf(facet.url)}. The largest are ${listNames(facet.groups.slice(0, 3).map((group) => group.name))}, and ${facet.groups.reduce((sum, group) => sum + group.items.length, 0)} characters are named in total. The grouping is copied from the source's own column rather than assigned here, so a character that the source lists under two headings appears under both. Use it to narrow the tier board down to one class before ranking, because a tier list that mixes classes compares abilities that never compete for the same slot.`,
  },
  dps: {
    eyebrow: "DPS",
    h1: (name) => `${name} damage ranking`,
    lede: (facet, source) =>
      `The ${source} roster ordered by its own ${facet.column} column, highest first.`,
    answer: (name, facet) =>
      `${hostOf(facet.url)} lists ${facet.rows.length} ${name} characters with a ${facet.column} value, and ${facet.rows[0].name} sits highest at ${formatNumber(facet.rows[0].value)}, ahead of ${facet.rows[1]?.name || "the rest"} at ${formatNumber(facet.rows[1]?.value || 0)}. The numbers are the source's published figures, not measurements taken here, and they say nothing about survivability, utility or how easy a character is to play — a damage number is one input to a tier placement, never the placement itself. Boards that ignore everything except damage tend to overrate glass cannons, which is why the tier list keeps a separate editorial pass.`,
  },
};

export function renderFacet({ site, page, slug, spec, facet, siblings }) {
  const copy = KIND_COPY[spec.kind];
  const source = hostOf(facet.url);
  const name = page?.name || titleFromSlug(slug);
  const path = spec.path(slug);
  const meta = pageMeta({
    site,
    title: facetTitle(spec.kind, name),
    description: facetDescription(spec.kind, name, facet, source),
    path,
    robots: spec.indexable(facet) ? "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1" : "noindex,follow",
  });
  const faqs = facetFaqs(spec.kind, name, facet, source);
  const schema = [faqPageSchema(faqs)];
  const trail = [
    { label: "Home", href: "/" },
    { label: "Tier lists", href: "/tier-lists" },
    { label: `${name} tier list`, href: page?.path || `/tier-list/${slug}` },
    { label: copy.eyebrow, href: path },
  ];

  const body = `
<div class="wrap page-head">
  ${breadcrumbs(trail)}
  <p class="eyebrow">${escapeHtml(copy.eyebrow)}</p>
  <h1>${escapeHtml(copy.h1(name))}</h1>
  <p class="lede">${escapeHtml(copy.lede(facet, source))}</p>
  <div class="row">
    <span class="badge">${escapeHtml(String(itemCount(spec.kind, facet)))} ${escapeHtml(spec.noun)}</span>
    <span class="badge">Source: ${escapeHtml(source)}</span>
    ${facet.checkedAt ? `<span class="badge">Checked ${escapeHtml(formatDate(facet.checkedAt))}</span>` : ""}
  </div>
</div>

<section class="section-tight"><div class="wrap">
  <div class="answer-block" data-answer-block>
    <p class="eyebrow">In short</p>
    <p>${escapeHtml(copy.answer(name, facet))}</p>
  </div>
</div></section>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: copy.eyebrow,
    title: facetHeading(spec.kind, name),
    description: "Copied from the source below. Nothing on this page is inferred.",
  })}
  ${renderData(spec.kind, facet)}
</div></section>

${siblings.length ? `<section class="section-tight"><div class="wrap">
  ${sectionHead({ eyebrow: "More views", title: `Other ${name} pages` })}
  <div class="chips">
    ${siblings
      .map((entry) => `<a class="chip" href="${escapeHtml(entry.path)}">${escapeHtml(entry.label)}</a>`)
      .join("")}
    ${page ? `<a class="chip" href="${escapeHtml(page.path)}">${escapeHtml(name)} tier list</a>` : ""}
  </div>
</div></section>` : ""}

<section class="section-tight"><div class="wrap narrow">
  ${sectionHead({ eyebrow: "FAQ", title: `${copy.eyebrow} questions` })}
  <div class="faq">
    ${faqs
      .map(
        ([question, answer]) =>
          `<details><summary>${escapeHtml(question)}</summary><div class="answer"><p>${escapeHtml(answer)}</p></div></details>`,
      )
      .join("")}
  </div>
</div></section>

<section class="section-tight"><div class="wrap narrow small muted">
  <p>Source: <a href="${escapeHtml(facet.url)}" rel="nofollow noopener" target="_blank">${escapeHtml(facet.url)}</a>, reused under CC BY-SA. This page is not an official ${escapeHtml(name)} resource.</p>
</div></section>

${ctaBand({
  site,
  title: "Rank them yourself",
  text: `Open the ${name} board, drag the roster into your own tiers, and export a PNG without an account.`,
})}
`;
  return { meta, schema, body, includeMaker: false };
}

function renderData(kind, facet) {
  if (kind === "codes") {
    return `<div class="table-wrap table-bounded"><table>
      <thead><tr><th>Code</th><th>Reward</th></tr></thead>
      <tbody>${facet.items
        .map(
          (item) =>
            `<tr><td><code>${escapeHtml(item.code)}</code></td><td>${escapeHtml(item.reward || "—")}</td></tr>`,
        )
        .join("")}</tbody>
    </table></div>`;
  }
  if (kind === "class") {
    return `<div class="grid cols-3">${facet.groups
      .map(
        (group) => `<div class="card">
          <div class="between"><h3>${escapeHtml(group.name)}</h3><span class="badge">${group.items.length}</span></div>
          <p class="small muted">${group.items.map((item) => escapeHtml(item)).join(" · ")}</p>
        </div>`,
      )
      .join("")}</div>`;
  }
  return `<div class="table-wrap table-bounded"><table>
    <thead><tr><th>#</th><th>Character</th><th>${escapeHtml(facet.column)}</th></tr></thead>
    <tbody>${facet.rows
      .map(
        (row, index) =>
          `<tr><td>${index + 1}</td><td>${escapeHtml(row.name)}</td><td>${escapeHtml(formatNumber(row.value))}</td></tr>`,
      )
      .join("")}</tbody>
  </table></div>`;
}

function facetTitle(kind, name) {
  if (kind === "codes") return `${name} Codes — Working List`;
  if (kind === "class") return `${name} Character Classes`;
  return `${name} DPS Ranking`;
}

function facetDescription(kind, name, facet, source) {
  if (kind === "codes") {
    return `${facet.items.length} working ${name} codes from ${source}, each with the reward it unlocks, re-read from the wiki source instead of copied once.`;
  }
  if (kind === "class") {
    return `${name} class guide: browse ${facet.groups.length} sourced groups and their named rosters, then open the maker to build and share your own character tier list.`;
  }
  return `${name} characters ordered by ${facet.column} from ${source}, highest first, with the board ranking kept separate from raw damage.`;
}

function facetHeading(kind, name) {
  if (kind === "codes") return `All ${name} codes`;
  if (kind === "class") return `${name} roster by class`;
  return `${name} by damage`;
}

function facetFaqs(kind, name, facet, source) {
  if (kind === "codes") {
    return [
      [
        `How many ${name} codes are working right now?`,
        `${facet.items.length} codes are listed on this page, taken from ${source}. The list is refreshed whenever the board is rebuilt, so a code that the wiki has retired disappears from here instead of sitting expired.`,
      ],
      [
        "Where do I enter a code?",
        `Codes are redeemed inside ${name} itself, not on this site. Copy a code from the table above and paste it into the game's redeem field. Nothing on this page asks for your password or account details.`,
      ],
      [
        "Why does a code from this list not work?",
        `Codes expire without warning and some are region-restricted or one-per-account. If a code from the list fails, the source page is the place to check — ${source} keeps the expiry date next to the code where it has one.`,
      ],
    ];
  }
  if (kind === "class") {
    const biggest = facet.groups[0];
    return [
      [
        `How many ${facet.column} groups are there in ${name}?`,
        `The source lists ${facet.groups.length}, and ${biggest.name} is the largest with ${biggest.items.length} characters. The grouping comes from the wiki's own column, so it changes when the game adds a class, not on a schedule here.`,
      ],
      [
        "Does class decide the tier placement?",
        "No. The tier list is a separate editorial pass over the whole roster, and community votes move it independently. This page only shows which characters the source files together.",
      ],
      [
        "Can I rank one class against another?",
        "Open the board and remove the classes you do not care about, then rank what is left. The maker starts from the full roster, so narrowing it down is a few clicks rather than a new list.",
      ],
    ];
  }
  const top = facet.rows[0];
  return [
    [
      `Who has the highest damage in ${name}?`,
      `${top.name}, at ${formatNumber(top.value)} ${facet.column} on ${source}. The number is the source's published figure for that character, not a measurement taken on this site.`,
    ],
    [
      "Is the highest damage the best character?",
      "Not necessarily. A damage column ignores survivability, range, utility and how hard a character is to play, so the board ranks on more than this table. Treat the order here as one input.",
    ],
    [
      "Why are only some characters listed?",
      `Only characters with a published ${facet.column} value appear. A character the source leaves blank is omitted rather than filled in with a guess.`,
    ],
  ];
}

function itemCount(kind, facet) {
  if (kind === "codes") return facet.items.length;
  if (kind === "class") return facet.groups.length;
  return facet.rows.length;
}

function hostOf(url) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "the source wiki";
  }
}

function listNames(values) {
  const names = values.filter(Boolean);
  if (!names.length) return "none";
  if (names.length === 1) return names[0];
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return "—";
  return String(Math.round(number)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatDate(value) {
  if (!value) return "unknown";
  const time = Date.parse(value);
  if (!Number.isFinite(time)) return "unknown";
  return new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

function titleFromSlug(slug) {
  return String(slug || "")
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
