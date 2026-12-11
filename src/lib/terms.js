// Canonicalisation for trend queries. The same subject arrives in at least four
// shapes ("anime tier list", "tier list anime", "tier list anime 2026",
// "anime tierlist"). Without one canonical form the queue fills with pages that
// compete with each other.

const SKIP = new Set([
  "tier list",
  "tier lists",
  "tierlist",
  "tier list maker",
  "tier list template",
  "tier maker",
  "tiermaker",
  "top tier list",
]);

const YEARS = /\b(?:19|20)\d{2}\b/g;

// The highest-volume duplicate families in the seed exports. These are subject
// aliases, not spelling correction: "vanguard" and "vanguards" are the same
// game, and two pages would compete for the same query.
const SUBJECT_ALIASES = new Map([
  ["anime vanguard", "anime vanguards"],
  ["anime adventure", "anime adventures"],
  ["anime dimension", "anime dimensions"],
  ["anime dimension simulator", "anime dimensions simulator"],
  ["anime expedition", "anime expeditions"],
  ["incarnon", "warframe incarnon"],
  ["warframe weapons", "warframe weapon"],
  ["anime adventures trade", "anime adventures trade"],
  ["chaos zero nightmare", "chaos zero nightmare"],
  ["czn", "chaos zero nightmare"],
  ["wuwa", "wuthering waves"],
  ["hsr", "honkai star rail"],
  ["zzz", "zenless zone zero"],
  ["lol", "league of legends"],
  ["wild rift", "league of legends wild rift"],
  ["poke survivor", "pokemon survivor"],
  ["pokesurvivor", "pokemon survivor"],
  ["poke survivors", "pokemon survivor"],
  ["pokesurvivors", "pokemon survivor"],
  ["pokemonsurvivor", "pokemon survivor"],
  ["one piece arc", "one piece arcs"],
  ["arcs one piece", "one piece arcs"],
  ["arc one piece", "one piece arcs"],
  ["ror2 boss", "risk of rain 2 bosses"],
  ["ror2 bosses", "risk of rain 2 bosses"],
  ["risk of rain 2 boss", "risk of rain 2 bosses"],
  ["blue archive striker", "blue archive strikers"],
  ["azur lane submarine", "azur lane submarines"],
  ["poke survivor move", "pokemon survivor moves"],
  ["poke survivor moves", "pokemon survivor moves"],
  ["pokemon survivor move", "pokemon survivor moves"],
  // Monster Hunter Outlanders arrived in the queue as five spellings, each of
  // which would have become its own board and its own roster lookup.
  ["mh outlander", "monster hunter outlanders"],
  ["mh outlanders", "monster hunter outlanders"],
  ["monster hunter outlander", "monster hunter outlanders"],
  ["bleach mirror high", "bleach mirrors high"],
  ["e7", "epic seven"],
  ["epic 7", "epic seven"],
  ["brawl star", "brawl stars"],
]);

export function normaliseTerm(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .replace(/[’']/g, "")
    .replace(/\btierlist\b/g, "tier list")
    .replace(/\bteir\s+lists?\b/g, "tier list")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function canonicalTerm(value) {
  let term = normaliseTerm(value).replace(YEARS, " ").replace(/\s+/g, " ").trim();
  const match = term.match(/\btier\s*lists?\b/);
  if (!match) return term;
  const subject = term
    .replace(/\btier\s*lists?\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const aliased = SUBJECT_ALIASES.get(subject) || subject;
  return aliased ? `tier list ${aliased}` : "tier list";
}

export function shouldInclude(value) {
  const term = canonicalTerm(value);
  if (!term || term.length < 8 || term.length > 92) return false;
  if (SKIP.has(term)) return false;
  if (!/^tier list /.test(term)) return false;
  const subject = term.slice("tier list ".length).trim();
  if (!subject || subject.length < 2) return false;
  if (/\bcodes?\b/.test(term)) return false;
  if (/\b(wiki|release date|patch notes)\b/.test(term)) return false;
  // "tier list 2026" collapses to "tier list" after the year is removed; that
  // is caught by the subject check above.
  return true;
}

export function slugFromTerm(value) {
  return canonicalTerm(value)
    .replace(/^tier list\s+/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 72);
}

const ACRONYMS = new Map([
  ["ff", "FF"], ["wow", "WoW"], ["lol", "LoL"], ["psu", "PSU"],
  ["dps", "DPS"], ["pvp", "PvP"], ["pve", "PvE"], ["czn", "CZN"],
  ["wuwa", "WuWa"], ["aa", "AA"], ["hsr", "HSR"], ["zzz", "ZZZ"],
  ["gpo", "GPO"], ["mlbb", "MLBB"], ["tcg", "TCG"], ["rpg", "RPG"],
]);

export function displayNameFromTerm(value) {
  const subject = canonicalTerm(value).replace(/^tier list\s+/, "").trim();
  const source = subject || value;
  return String(source)
    .replace(/-/g, " ")
    .split(" ")
    .map((word) => ACRONYMS.get(word.toLowerCase()) || word.replace(/^\w/, (letter) => letter.toUpperCase()))
    .join(" ")
    .slice(0, 90);
}

// The path a typed query produces: "valorant tier list" -> "valorant-tier-list".
// Unlike slugFromTerm this keeps the words "tier list", because a pasted query
// reaches the site as a URL, not as a board slug.
export function slugFromQuery(value) {
  return normaliseTerm(value)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72);
}
