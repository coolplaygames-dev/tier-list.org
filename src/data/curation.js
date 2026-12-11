// Curation decisions from the 2026-10-27 pass over the auto-approved queue.
//
// A redirect is used only when the target is an indexable page. A duplicate
// whose canonical page is still waiting for a verified roster is retired with
// 410 instead, so it cannot 301 into a 404. Anything that is a real game but
// has no verified roster stays `pending` in D1 and is not published.

export const PAGE_REDIRECTS = {
  endfield: "arknights-endfield",
  // Rejected on 2026-10-26 as duplicates of the general warframe / hearthstone
  // boards. Both subjects now have their own verified roster, so the old slug
  // folds into a dedicated page instead of the general one. The rejected D1 row
  // is not resurrected; a new slug carries the page.
  "warframe-incarnon": "warframe-incarnon-evolutions",
  "hearthstone-arena": "hearthstone-arena-classes",
  // The game's own abbreviation, not a different subject.
  nte: "neverness-to-everness-characters",
  "mirrors-high": "bleach-mirrors-high",
  "bleach-mirror-high": "bleach-mirrors-high",
  // Same subject, folded into the curated page.
  "anime-adventure-1": "anime-adventures",
  "anime-adventures-2": "anime-adventures",
  aa: "anime-adventures",
  "aa-1": "anime-adventures",
  "genshin-character": "genshin-impact",
  "genshin-maker": "genshin-impact",
  "dandys-world": "dandys-world-characters",
  "deadlock-maker": "deadlock",
  "deadlock-characters": "deadlock",
  d4: "diablo-4",
  crk: "cookie-run-kingdom",
  limbus: "limbus-company",
  psu: "psu-tier-list",
  mlbb: "mobile-legends",
  vanguard: "anime-vanguards",
  vanguards: "anime-vanguards",
  "wow-forever-class": "wow-forever",
  "wow-forever-dps": "wow-forever",
  "wow-forever-healer": "wow-forever",
  "wow-forever-tank": "wow-forever",
  "wow-forever-pvp": "wow-forever",
  top: "lol-top",
  "top-lane": "lol-top",
  mid: "lol-mid",
  "mid-lane": "lol-mid",
  jungle: "lol-jungle",
  jg: "lol-jungle",
  jgl: "lol-jungle",
  adc: "lol-adc",
  support: "lol-support",
  arena: "lol-arena",
  "poke-survivor": "pokemon-survivor",
  pokesurvivor: "pokemon-survivor",
  "pokemon-survivor-4": "pokemon-survivor",
  "one-piece-arc": "one-piece-arcs",
  "arc-one-piece": "one-piece-arcs",
  "arcs-one-piece": "one-piece-arcs",
  "azur-lane-submarine": "azur-lane-submarines",
  "blue-archive-striker": "blue-archive-strikers",
  "poke-survivor-move": "pokemon-survivor-moves",
  "risk-of-rain-2-character": "risk-of-rain-2",
  "uma-musume": "umamusume",
  "yba-skin": "yba",
  "jujutsu-infinite-4": "jujutsu-infinite",
  reverse: "reverse-1999",
  "lol-meta": "league-of-legends",
  // Fold-ins that were retired with 410 while their target waited for a verified
  // roster. Every target below publishes as of the 2026-11-01 content pass, so
  // the duplicate earns a 301 instead of a hard 410.
  "ff-resonance-visions": "ff-resonance",
  "ff-resonance-vision": "ff-resonance",
  "ff-resonance-vision-1": "ff-resonance",
  "final-fantasy-resonance": "ff-resonance",
  "final-fantasy-resonance-1": "ff-resonance",
  "clover-rpg-magic": "clover-rpg",
  "clover-rpg-magic-4": "clover-rpg",
  "clover-rpg-2": "clover-rpg",
  "clover-time-2": "clover-time",
  "girls-echo-2": "girls-echo",
  "pixel-lineage-class": "pixel-lineage",
  "world-of-stands-4": "world-of-stands",
  "mw4-gun": "mw4",
  astd: "all-star-tower-defense",
  mayhem: "aram-mayhem",
  // The game's service ended on 2021-02-09, so no board is built for it. The
  // fan revival is the only version anyone can still play, and its page says
  // out loud that it is a revival, so the dead slug sends readers there rather
  // than to a 410 they cannot act on.
  "naruto-blazing": "naruto-blazing-revival",
  // 2026-11-04: same roster, different word order or a shortened query.
  forever: "wow-forever",
  "class-wow-forever": "wow-forever",
  "dps-wow-forever": "wow-forever",
  "healer-wow-forever": "wow-forever",
  "wow-forever-pve": "wow-forever",
  "wow-forever-leveling": "wow-forever",
  e7: "epic-seven",
  "fe-heroes": "fire-emblem-heroes",
  mho: "monster-hunter-outlanders",
  "mh-outlander": "monster-hunter-outlanders",
  tatari: "clash-of-critters",
  "battle-cat": "battle-cats",
  "genshin-meta": "genshin-impact",
  "zzz-maker": "zenless-zone-zero",
  "slayer-2": "project-slayers-2",
  "dps-midnight": "wow-midnight-dps",
  "midnight-dps": "wow-midnight-dps",
  "phantom-blade-weapon": "phantom-blade-zero",
  "phantom-blade-zero-weapon": "phantom-blade-zero",
  "phantom-blade-zero-weapons": "phantom-blade-zero",
  // 2026-11-23: unambiguous variants/abbreviations of live curated boards.
  "wow-forever-spec": "wow-forever",
  "wow-forever-heal": "wow-forever",
  "wow-forever-class-pve": "wow-forever",
  "wow-forever-class-pvp": "wow-forever",
  "wow-forever-pvp-class": "wow-forever",
  "pvp-wow-forever": "wow-forever",
  "tank-wow-forever": "wow-forever",
  "wow-forever-race": "wow-forever",
  "brawl-star": "brawl-stars",
  "genshin-impact-character": "genshin-impact",
  reverse1999: "reverse-1999",
  starrail: "honkai-star-rail",
  "hsr-character": "honkai-star-rail",
  "hsr-prydwen": "honkai-star-rail",
  "prydwen-hsr": "honkai-star-rail",
  "wuwa-character": "wuthering-waves",
  "fgo-servant": "fgo",
  feh: "fire-emblem-heroes",
  "top-lol": "lol-top",
  "jungle-lol": "lol-jungle",
  "arena-lol": "lol-arena",
  "limbus-company-id": "limbus-company",
  "limbus-id": "limbus-company",
  "final-fantasy-resonance-visions": "ff-resonance",
  "clover-rpg-grimoire": "clover-rpg",
  "mw4-weapon": "mw4",
  "prydwen-genshin": "genshin-impact",
  "prydwen-nikke": "nikke",
  "phantom-blade-0-weapon": "phantom-blade-zero",
  "phantom-blade-zero-phantom-edge": "phantom-blade-zero",
  "mh-outlanders": "monster-hunter-outlanders",
  "monster-hunter-outlander": "monster-hunter-outlanders",
  "marvel-rivals-season-11": "marvel-rivals",
  // 2026-11-24: fold date-suffixed and full-phrase GSC queries into canonical boards.
  "aba-tier-list-october-2026": "aba",
  "aba-october-2026": "aba",
  "feh-tier-list": "fire-emblem-heroes",
  // 2026-11-24 Wave 3: aion-2 and azeroth-survivors now publish verified rosters.
  aion2: "aion-2",
  "aion2-1": "aion-2",
  "aion-2-class": "aion-2",
  "aion-2-classes": "aion-2",
  "aion-2-class-1": "aion-2",
  "aion-2-pvp": "aion-2",
  "azeroth-survivor": "azeroth-survivors",
  // 2026-11-25: fold full-phrase Street Fighter 6 query into canonical /tier-list/sf6.
  "street-fighter-6-tier-list": "sf6",
};

export const RETIRED_PAGES = {
  // Duplicate whose canonical page is still waiting for a roster. 410 is more
  // honest than a 301 into a page that does not exist yet.
  "anime-dimensions-simulator": "Folded into anime-dimensions, which now carries a cited character list.",
  "anime-dimensions-1": "Folded into anime-dimensions, which now carries a cited character list.",
  "anime-galaxies-2": "Folded into anime-galaxies, which now carries a cited unit list.",
  // Not subjects for a tier-list page.
  "cs2-chicken": "A one-off meme, not a roster; no stable item list to rank.",
  "u-gg": "A stats site, not a game or roster.",
  av: "Ambiguous query with no stable subject.",
  ranking: "A generic word, not a subject.",
  slayer: "Ambiguous query with no stable subject.",
  dps: "A role abbreviation, not a game; covered by the WoW and LoL role boards.",
  pvp: "A game mode abbreviation, not a game.",
  website: "Generic word, not a roster subject.",
  lolalytics: "A stats site, not a game or roster.",
  prydwen: "A guide site, not a game or roster.",
  champion: "Generic single word, not a specific game or roster.",
  bot: "Ambiguous generic term, not a specific roster.",
  qb: "Ambiguous two-letter abbreviation, not a specific roster.",
  mc: "Ambiguous two-letter abbreviation, not a specific roster.",
  tytykiller: "A content creator handle, not a game roster.",
  maknemy: "Unverified query with no public roster subject.",
};

// Real games with no verified roster yet. Keeping them pending (not approved,
// not published) is the only honest option: inventing ten names would violate
// the no-fabricated-data rule and produce a thin page.
export const PENDING_PAGES = {
  "anime-adventures-trade": "Anime Adventures Trading",
  "anime-frontier": "Anime Frontier (game identity unverified)",
  "brave-frontier-revive": "Brave Frontier Revive",
  strikeborn: "Strikeborn",
  // Official store copy names eight launch weapon types. That is under the
  // ten-item gate, and the craft catalogues disagree on whether Charge Blade
  // has its own tree, so the named-weapon list is not published either.
  "monster-hunter-outlanders-weapon": "Monster Hunter Outlanders weapon types (eight at launch; under the ten-item gate)",
  "mh-outlanders-weapon": "Monster Hunter Outlanders weapon types (eight at launch; under the ten-item gate)",
};
