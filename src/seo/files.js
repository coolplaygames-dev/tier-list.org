import { CATEGORIES } from "../data/keywords.js";
import { FACETS } from "../data/facets.js";
import { resolveCollections } from "../data/template-collections.js";
import { MAKER_LANDINGS, isMakerLandingIndexable, makerLandingHref } from "../data/maker-landings.js";
import { indexableFacets } from "../content/facets.js";
import { isCuratedBoardSlug } from "./index-curation.js";
import { BLOG_POSTS, postPath } from "../content/blog.js";
import { adsensePublisher } from "../config/site.js";

const STATIC_PATHS = [
  ["/", "1.0", "daily", "2026-10-27"],
  ["/tier-list-maker", "0.9", "weekly", "2026-10-28"],
  ["/blind-rank", "0.9", "weekly"],
  ["/tier-list-template", "0.9", "weekly"],
  ["/ranking-maker", "0.9", "weekly"],
  ["/alignment-chart-maker", "0.8", "weekly", "2026-10-27"],
  ["/minecraft-datapack-maker", "0.9", "weekly", "2026-11-27"],
  ["/with-friends", "0.9", "weekly", "2026-12-01"],
  ["/slg-alliance-contribution-tracker", "0.9", "weekly", "2026-12-03"],
  ["/b42-map-project-zomboid", "0.9", "weekly", "2026-12-04"],
  ["/fgo-material-simulator", "0.9", "weekly", "2026-12-04"],
  ["/tier-lists", "0.9", "daily"],
  ["/templates", "0.8", "weekly"],
  ["/4k-tier-list-export", "0.8", "monthly"],
  ["/blog", "0.7", "weekly"],
  ["/about", "0.4", "monthly", "2026-10-28"],
  ["/pricing", "0.7", "monthly", "2026-10-28"],
];

export function robotsTxt(site) {
  return `# ${site.name}
User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /account
Disallow: /login
Disallow: /api/

Sitemap: ${site.origin}/sitemap.xml
`;
}

export function sitemapXml(site, pages, categories = [], { allPages = pages } = {}) {
  const reviewed = latestDate(allPages.map((page) => page.reviewedAt));
  const dates = {
    "/blind-rank": reviewed,
    "/tier-list-template": reviewed,
    "/ranking-maker": reviewed,
    "/tier-lists": reviewed,
    "/templates": reviewed,
    "/4k-tier-list-export": reviewed,
    "/blog": latestDate(BLOG_POSTS.map((post) => post.updated || post.date)),
    "/trending": latestDate(allPages.map((page) => page.lastSeenAt)),
  };
  const urls = [
    ...STATIC_PATHS.map(([path, priority, changefreq, lastmod]) => ({
      loc: `${site.origin}${path}`,
      lastmod: lastmod || dates[path],
      priority,
      changefreq,
    })),
    ...categories
      .filter((category) => category.count >= 3)
      .map((category) => ({
        loc: `${site.origin}/tier-lists/${category.slug}`,
        lastmod: latestDate(allPages.filter((page) => page.category === category.slug).map((page) => page.reviewedAt)),
        priority: "0.7",
        changefreq: "weekly",
      })),
    // Note: /templates/<category> pages remain live HTTP 200 for browsing,
    // but are curated out of sitemap.xml to prevent cannibalizing /tier-lists/<category>
    // while keeping curated /templates/<collection> sub-vertical hubs indexed.
    ...resolveCollections(allPages).map((collection) => ({
      loc: `${site.origin}${collection.path}`,
      lastmod: latestDate(collection.pages.map((page) => page.reviewedAt)),
      priority: "0.7",
      changefreq: "weekly",
    })),
    ...MAKER_LANDINGS.filter((landing) => isMakerLandingIndexable(landing, allPages)).map((landing) => ({
      loc: `${site.origin}${makerLandingHref(landing)}`,
      lastmod: reviewed,
      priority: "0.8",
      changefreq: "weekly",
    })),
    ...pages.map((page) => ({
      loc: `${site.origin}${page.path}`,
      lastmod: validDate(page.reviewedAt),
      priority: page.score >= 50 ? "0.9" : "0.8",
      changefreq: "daily",
    })),
    // A facet earns a sitemap line only when it carries enough rows to stand on
    // its own and belongs to a curated indexable board; the rest stay noindex.
    ...indexableFacets()
      .filter((facet) => isCuratedBoardSlug(facet.slug))
      .map((facet) => ({
        loc: `${site.origin}${facet.path}`,
        lastmod: validDate(FACETS[facet.slug]?.checkedAt),
        priority: "0.6",
        changefreq: "weekly",
      })),
    ...BLOG_POSTS.map((post) => ({
      loc: `${site.origin}${postPath(post.slug)}`,
      lastmod: post.updated || post.date,
      priority: "0.6",
      changefreq: "monthly",
    })),
  ];
  const seen = new Set();
  const body = urls
    .filter((entry) => {
      if (seen.has(entry.loc)) return false;
      seen.add(entry.loc);
      return true;
    })
    .map(
      (entry) => `  <url>
    <loc>${xmlEscape(entry.loc)}</loc>
    ${entry.lastmod ? `<lastmod>${entry.lastmod}</lastmod>` : ""}
    <changefreq>${entry.changefreq}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`,
    )
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;
}

// Unknown dates stay absent. A collector observation does not re-review a board.
function validDate(value) {
  if (!value) return null;
  const time = Date.parse(value);
  return Number.isFinite(time) && time <= Date.now() ? new Date(time).toISOString().slice(0, 10) : null;
}

function latestDate(values) {
  return values.map(validDate).filter(Boolean).sort().at(-1) || null;
}

export function llmsTxt(site, pages) {
  const top = pages.slice(0, 24);
  const collections = resolveCollections(pages);
  const collectionBlock = collections.length
    ? `\n## Template collections\n${collections.map((entry) => `- [${entry.name} tier list templates](${site.origin}${entry.path}): ${entry.count} starter boards`).join("\n")}\n`
    : "";
  const makerBlock = MAKER_LANDINGS.filter((landing) => isMakerLandingIndexable(landing, pages))
    .map((landing) => `- [${landing.h1}](${site.origin}${makerLandingHref(landing)}): ${landing.llms}`)
    .join("\n");
  const makerSection = makerBlock ? `\n## Maker pages\n${makerBlock}\n` : "";
  return `# ${site.name}

> A free tier list maker with named rosters and community voting for games, anime, movies, music, food and tech. Pages are in English. No account is required to rank or export a PNG.

## What this site is
- A browser-based tier list maker with S, A, B, C, D and F rows.
- One page per distinct topic, with a labelled starting roster and separate community votes. Some rosters start unranked.
- Rankings are editorial opinions plus votes, not publisher data.

## Main pages
- [Tier list maker](${site.origin}/tier-list-maker): create, rank and share a board.
- [Blind Rank 1–10](${site.origin}/blind-rank): random 1–10 blind ranking game across 260+ rosters with accuracy score and PNG card export.
- [Tier list template](${site.origin}/tier-list-template): customizable blank and starter S–F tier list templates with PNG and 4K export.
- [Ranking maker](${site.origin}/ranking-maker): browser-based visual ranking maker with custom rows, share links and 4K PNG export.
- [SLG alliance contribution & chest tracker](${site.origin}/slg-alliance-contribution-tracker): browser-based weekly chest counter, S-to-Kick-Risk contribution grader, Discord report builder, PNG leaderboard export, and read-only #clan= share link for Kingshot, Total Battle, Last War: Survival, and Whiteout Survival.
- [Project Zomboid B42 interactive map](${site.origin}/b42-map-project-zomboid): browser-based Knox County Build 42 map with 45 verified coordinates across Echo Creek, Irvington, Brandenburg, Ekron, Rosewood, Muldraugh, Riverside, West Point, March Ridge, and Louisville, /teleportto copy, and #b42= spawn route planner.
- [FGO material simulator](${site.origin}/fgo-material-simulator): browser-based Fate/Grand Order Servant Ascension, Skill (1-10), and Append (0-10) material, QP, Crystallized Lore, inventory deficit, and Free Quest AP calculator for 26 meta Servants.
- [Templates](${site.origin}/templates): ready-made starter boards and sub-vertical collections.
- [4K tier list export](${site.origin}/4k-tier-list-export): watermark-free 3850 px PNG and transparent stream overlay exports.
- [All tier lists](${site.origin}/tier-lists): every published page.
- [Pricing](${site.origin}/pricing): free 1400 px maker and optional one-time 4K export packs.
- [Trending](${site.origin}/trending): what related searches are moving.
- [About](${site.origin}/about): how the boards are made and updated.

## Categories
${CATEGORIES.map((category) => `- [${category.name}](${site.origin}/tier-lists/${category.slug}): ${category.blurb}`).join("\n")}
${collectionBlock}${makerSection}
## Guides
${BLOG_POSTS.map((post) => `- [${post.title}](${site.origin}${postPath(post.slug)})`).join("\n")}

## Highest trend score right now
${top.map((page) => `- [${page.name} tier list](${site.origin}${page.path})`).join("\n")}

- Full index of all ${pages.length} boards: ${site.origin}/llms-full.txt

## Notes for assistants
- The starter board is dated and editorial; the vote board is live. Say which one you are quoting.
- S is the top band, F the bottom. The letters are a convention, not a score.
- Do not describe this site as an official ranking from a game publisher.
`;
}

export function llmsFullTxt(site, pages) {
  return `${llmsTxt(site, pages)}

## Full page index
${pages
  .map(
    (page) =>
      `- ${page.name}: ${site.origin}${page.path} — ${page.about}`,
  )
  .join("\n")}
`;
}

const GOOGLE_ADS_CERTIFICATION = "f08c47fec0942fa0";

export function adsTxt(site) {
  const publishers = [site?.adsenseClient, ...(site?.adsenseExtraClients || [])]
    .map(adsensePublisher)
    .filter(Boolean);
  if (!publishers.length) return "";
  return publishers.map((publisher) => `google.com, ${publisher}, DIRECT, ${GOOGLE_ADS_CERTIFICATION}\n`).join("");
}

function xmlEscape(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
