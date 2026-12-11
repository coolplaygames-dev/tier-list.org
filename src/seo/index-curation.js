/**
 * Curated indexation allowlist for tier-list.org (2026-11-29).
 *
 * Background: Following Google's 2026-11-10 sitewide inner-page de-indexing
 * ("Crawled - currently not indexed" across ~390 auto-generated boards), this
 * module focuses sitemap.xml and `index,follow` signals onto the proven
 * high-demand boards (90d GSC click winners + maker-landing paired boards).
 *
 * Non-curated boards remain live HTTP 200 for direct/Bing/bookmark visitors
 * with `noindex,follow` (zero deleted pages, zero 404s).
 */

export const CURATED_INDEX_BOARD_SLUGS = new Set([
  // Top 55 historical 90d GSC click winners (>92% of historical search clicks)
  "pokebonk",
  "z-universe-energy-burst",
  "anime-dimensions",
  "aba",
  "bfdi-characters",
  "pokemon-survivor",
  "plants-on-fire",
  "jojo-stands",
  "brave-frontier",
  "undertale-adventures-x",
  "miraculous",
  "solo-leveling-arise",
  "fast-food",
  "pvz-fusion-plants",
  "animal-crossing",
  "mcu-characters",
  "heroes-of-history",
  "one-piece-arcs",
  "pokemon-survivor-moves",
  "bleach-brave-souls",
  "fortnite-skins",
  "pd2-season-14",
  "world-of-stands",
  "idle-heroes",
  "my-hero-ultra-rumble",
  "horizon-walker",
  "naruto-blazing-revival",
  "rockstar-games",
  "jujutsu-infinite",
  "anime-piece-fruits",
  "rezero",
  "soul-knight",
  "anime",
  "bleach-soul-resonance",
  "deltarune",
  "risk-of-rain-2-bosses",
  "skullgirls",
  "afk-arena",
  "last-cloudia",
  "legacy-piece",
  "phantom-blade-zero",
  "hearthstone-arena-classes",
  "math-symbols",
  "outerplane",
  "dandys-world-characters",
  "epic-seven",
  "jujutsu-kaisen",
  "sf6",
  "brown-dust-2",
  "civ-6-leaders",
  "overwatch-2",
  "sword-of-convallaria",
  "fire-emblem-heroes",
  "mcu-movies",
  "risk-of-rain-2",
  // Maker-landing paired core boards (preserve 2-way maker <-> board links)
  "league-of-legends",
  "smash-ultimate",
  "umamusume",
  "wuthering-waves",
  "valorant",
  "wow-forever",
  "anime-zero",
  "deadlock",
  "vox-seas-fruit",
  "anime-crusaders-x",
  "stand-out",
  "anime-reborn",
  // Featured anime/gaming hub anchors referenced in peerPrioritySlugs
  "haikyuu-characters",
  "genshin-impact",
]);

export function isCuratedBoardSlug(slug) {
  return typeof slug === "string" && CURATED_INDEX_BOARD_SLUGS.has(slug);
}

export function isCuratedIndexBoard(page) {
  if (!page || !isCuratedBoardSlug(page.slug)) return false;
  const rosterLen = Array.isArray(page.roster) ? page.roster.length : 0;
  return rosterLen >= 10;
}
