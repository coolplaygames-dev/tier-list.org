export const BRAND_SUFFIX = "Tier List";

export function withBrand(title, max = 60) {
  const base = String(title || "").trim();
  // Board titles already read "... Tier List"; appending the brand again would
  // produce "Pokemon Tier List | Tier List" and spend snippet characters on a
  // repeat. Only add the suffix when the brand is not in the title yet.
  const branded = base.toLowerCase().includes(BRAND_SUFFIX.toLowerCase());
  const suffixed = branded ? base : `${base} | ${BRAND_SUFFIX}`;
  if (suffixed.length <= max) return suffixed;
  return base.length <= max ? base : `${base.slice(0, max - 1).trimEnd()}…`;
}

export const TITLE_MAX = 60;

// Snippet shape for auto-generated boards.
//
// The roster size used to sit here ("11 Items, Ranked & Free Maker"). Search
// Console showed the cost: on the twenty head queries that carry the traffic,
// the count advertised incompleteness. "Dota 2 Tier List — 43 Items" next to a
// 126-hero game reads as a partial scrape, and "Hearthstone Tier List — 11
// Items" calls eleven classes by the wrong noun. Those pages sat at position
// 7-9 with a 0-1.4% CTR while the site average is 5.9%.
//
// What earns the click at position 8 is a concrete claim about the ranking, so
// the count is replaced by the tier span the board actually uses (S to F, taken
// from the roster's own starter rows) and unranked boards say what they are.
// Length is still capped so withBrand never truncates mid-word.
export function boardTitle(name, itemCount, ranked, max = TITLE_MAX) {
  const subject = String(name || "").trim();
  if (!subject) return "";
  const claim = ranked ? "S to F Rankings" : "Unranked Roster";
  const steps = [
    `${subject} Tier List — ${claim} & Free Maker`,
    `${subject} Tier List — ${claim}`,
    `${subject} Tier List — Free Maker`,
    `${subject} Tier List`,
  ];
  return steps.find((step) => step.length <= max) || steps[steps.length - 1];
}

export const DESCRIPTION_MAX = 158;

export function clampDescription(value, max = DESCRIPTION_MAX) {
  const text = String(value || "").replace(/\s+/g, " ").trim();
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 80 ? space : max - 1).trimEnd()}…`;
}

export const INDEX_ROBOTS = "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1";

export function pageMeta({
  site,
  title,
  description,
  path,
  robots = INDEX_ROBOTS,
  type = "website",
}) {
  return {
    title: withBrand(title),
    description: clampDescription(description),
    canonical: `${site.origin}${path}`,
    robots,
    type,
  };
}

export function keywordPath(slug) {
  return `/tier-list/${slug}`;
}

export function categoryPath(slug) {
  return `/tier-lists/${slug}`;
}
