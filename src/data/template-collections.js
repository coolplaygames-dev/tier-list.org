// Curated high-intent sub-vertical template collections (/templates/<slug>).
//
// Each collection resolves dynamically against the live published `pages` list
// passed into `renderTemplates` and `sitemapXml` — never modifying `KEYWORDS`
// and surfacing in navigation/sitemaps only when at least 4 published boards
// match (`MIN_COLLECTION_BOARDS = 4`).

export const MIN_COLLECTION_BOARDS = 4;

export const TEMPLATE_COLLECTIONS = Object.freeze([
  Object.freeze({
    slug: "gacha-games",
    name: "Gacha Games",
    shortName: "Gacha",
    emoji: "🎲",
    parentCategory: "gaming",
    seoTitle: "Gacha Game Tier List Templates — Free Roster Maker",
    seoDescription:
      "Browse free gacha game tier list templates for Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, Wuthering Waves, Nikke and Arknights. No login needed.",
    lede:
      "Banner patches rewrite a gacha meta every six weeks, so starting from an empty board means retyping thirty character names before the real debate starts. Every template below opens pre-loaded with checked unit names — drag picks across S to F, use Auto-draft for a quick baseline, and export a clean PNG.",
    slugs: Object.freeze([
      "genshin-impact",
      "honkai-star-rail",
      "zenless-zone-zero",
      "wuthering-waves",
      "nikke",
      "blue-archive",
      "blue-archive-strikers",
      "arknights",
      "arknights-5-stars",
      "arknights-endfield",
      "fgo",
      "azur-lane",
      "azur-lane-submarines",
      "cookie-run-kingdom",
      "cookie-run-crumble",
      "honkai-impact-3rd",
      "limbus-company",
      "epic-seven",
      "reverse-1999",
      "solo-leveling-arise",
      "sword-of-convallaria",
      "brown-dust-2",
      "p5x",
      "umamusume",
      "afk-journey",
      "afk-arena",
      "fire-emblem-heroes",
      "dokkan-battle",
      "dragon-ball-legends",
      "bleach-brave-souls",
      "one-piece-treasure-cruise",
      "jjk-phantom-parade",
      "raid-shadow-legends",
      "dislyte",
      "watcher-of-realms",
      "etheria-restart",
      "black-clover-m",
      "tower-of-god-new-world",
      "battle-cats",
      "idle-heroes",
      "last-cloudia",
      "outerplane",
      "brave-frontier",
      "stella-sora",
      "duet-night-abyss",
      "neverness-to-everness-characters",
      "horizon-walker",
      "lost-sword",
      "mongil-star-dive",
      "gacha-games",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "State duplicate and signature-weapon assumptions first",
        "An E0 five-star on free-to-play gear and an E6 carry with a signature weapon play like two different units. Rename the board title (for example, 'E0S0 Endgame') before placing picks so viewers read the right tier context.",
      ]),
      Object.freeze([
        "Separate endgame bossing from wave-clear modes",
        "Single-target boss rushes, multi-wave AoE stages and daily farming reward different rosters. Keep one board per mode or rename a row for niche specialists instead of averaging two opposite modes into B tier.",
      ]),
      Object.freeze([
        "Share the board before the next banner drops",
        "Export the free 1400 px PNG for Discord pulls channels, copy a share link so guildmates can remix your roster, or use a one-time 3850 px 4K export when cropping rows for patch-preview thumbnails.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "Are these gacha tier list templates free to customize and export?",
        "Yes. Every gacha template opens in the browser maker without an account, including unlimited edits, share links and 1400 px PNG downloads. Optional one-time 4K packs ($19 30-Day HD or $49 Creator Lifetime) unlock 3850 px watermark-free and transparent PNGs.",
      ]),
      Object.freeze([
        "How do I handle new banner characters that just released?",
        "Open the closest game template so existing characters are already loaded, then type any newly announced banner unit into the Add an item box below the tray or upload custom portrait art before exporting.",
      ]),
      Object.freeze([
        "Why do some gacha boards start unranked in the tray?",
        "When a game is pre-release, freshly patched or split across modes where a single strength order would be misleading, the roster ships unranked so you can place picks yourself or click Auto-draft to seed S through D.",
      ]),
      Object.freeze([
        "Does saving my gacha tier list change the public community ranking?",
        "No. Saving generates a personal share URL for your arrangement. Public community tiers on each game's board come separately from reader votes once an item reaches at least three votes.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "roblox-anime-games",
    name: "Roblox Anime Games",
    shortName: "Roblox Anime",
    emoji: "⚔️",
    parentCategory: "gaming",
    seoTitle: "Roblox Anime Tier List Templates — Free Unit Maker",
    seoDescription:
      "Rank units, fruits, clans and stands with free Roblox anime tier list templates for Anime Vanguards, Blox Fruits, Jujutsu Infinite, YBA, Sailor Piece & ABA.",
    lede:
      "Roblox anime tower defense, arena and fruit games ship update waves that flip trade values and raid metas overnight. Open a pre-filled roster for units, fruits, stands or clans, rearrange S through F in your browser, and post the PNG straight into trading or raid channels.",
    slugs: Object.freeze([
      "anime-vanguards",
      "anime-reborn",
      "anime-adventures",
      "blox-fruits",
      "jujutsu-infinite",
      "yba",
      "sailor-piece",
      "sailor-piece-clan",
      "aba",
      "gpo",
      "legacy-piece",
      "anime-defenders",
      "anime-last-stand",
      "anime-dimensions",
      "shindo-life",
      "all-star-tower-defense",
      "project-slayers-2",
      "world-of-stands",
      "anime-piece-fruits",
      "universal-tower-defense",
      "universal-tower-defense-x",
      "anime-galaxies",
      "anime-paradox",
      "anime-expeditions",
      "anime-origins",
      "anime-squadron",
      "anime-zero",
      "anime-apocalypse",
      "anime-mysterious",
      "z-universe-energy-burst",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Pick PvP arena, Infinite waves, or trading value",
        "In Roblox anime games, a unit that carries Infinite Wave 100 can be slow in 15-minute portal farming, and PvP combo starters differ from grinding fruits. Put the exact mode in your board title first.",
      ]),
      Object.freeze([
        "Note evolutions, awakenings, or traits",
        "Evolved mythics and awakened fruits sit tiers above their base drops. Clarify whether your ladder assumes evolved units or clean base pulls so players in Discord know what your S row means.",
      ]),
      Object.freeze([
        "Export a crisp PNG for Discord servers and videos",
        "Download the free 1400 px PNG in one click with no sign-up, or unlock 3850 px 4K transparent exports (from $19 once) when overlaying tier rows onto Roblox update videos.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "Which Roblox anime games have ready-made templates here?",
        "This collection groups tower defense, fruit, clan and fighting boards including Anime Vanguards, Anime Adventures, Blox Fruits, Jujutsu Infinite, Your Bizarre Adventure (YBA), Sailor Piece, Anime Battle Arena (ABA), Grand Piece Online and Shindo Life.",
      ]),
      Object.freeze([
        "Can I add secret or newly dropped update units to a template?",
        "Yes. Every template opens in the live maker where you can type new update units, traits or shiny variants into the tray, upload custom icons up to 5 MB each, and rename any tier row.",
      ]),
      Object.freeze([
        "Can I rank on mobile while playing or checking Discord?",
        "Yes. On phones and tablets, tap a unit chip to select it and tap a tier label to place it — no drag precision required — or tap Auto-draft to populate S through D and tweak individual picks.",
      ]),
      Object.freeze([
        "Are Roblox anime tier list exports free?",
        "Building, saving share links and exporting 1400 px PNG images are completely free without an account. Optional one-time 4K packs ($19 30-Day HD or $49 Creator Lifetime) remove the footer credit and render at 3850 px.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "moba-and-hero-shooters",
    name: "MOBA & Hero Shooters",
    shortName: "MOBA & Shooters",
    emoji: "🎯",
    parentCategory: "gaming",
    seoTitle: "MOBA & Hero Shooter Tier List Templates — Free Maker",
    seoDescription:
      "Open free MOBA and hero shooter tier list templates for League of Legends, Deadlock, Overwatch 2, Valorant, Marvel Rivals, Dota 2 and Brawl Stars.",
    lede:
      "Competitive hero pools look completely different in solo queue, five-stacks and tournament drafts. Start from a checked roster of champions, agents, heroes or brawlers — including lane-specific League of Legends boards — and build a patch list your squad can debate.",
    slugs: Object.freeze([
      "league-of-legends",
      "lol-top",
      "lol-jungle",
      "lol-mid",
      "lol-adc",
      "lol-support",
      "lol-arena",
      "aram-champions",
      "aram-mayhem",
      "wild-rift",
      "dota-2",
      "deadlock",
      "overwatch-2",
      "valorant",
      "marvel-rivals",
      "brawl-stars",
      "mobile-legends",
      "pokemon-unite",
      "apex-legends",
      "r6-operator",
      "smite-gods",
      "heroes-of-the-storm",
      "rov",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Name the rank bracket and queue type",
        "High-skill-ceiling picks that dominate coordinated scrims often underperform in solo queue. Put the rank band (for example, 'Diamond+ Solo Queue' or '5-Stack Ranked') right in the board header.",
      ]),
      Object.freeze([
        "Rank within roles when role lock applies",
        "Comparing a main tank directly against a flank duelist muddies the middle tiers. Use lane-specific templates like LoL Top, Jungle, Mid, ADC or Support — or rename rows by role clarity — when drafting team comps.",
      ]),
      Object.freeze([
        "Share live links with your premade or stream chat",
        "Save a shareable link so teammates can remix your draft board, export the free 1400 px PNG for patch notes threads, or use 3850 px transparent 4K exports on live Twitch and YouTube co-streams.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "Do you have role-specific MOBA templates as well as full rosters?",
        "Yes. Alongside full-roster boards for League of Legends, Dota 2, Deadlock, Overwatch 2, Valorant and Marvel Rivals, this collection includes dedicated Top, Jungle, Mid, ADC, Support and ARAM templates.",
      ]),
      Object.freeze([
        "How do patch changes affect these competitive templates?",
        "Each board prints its review date and keeps editorial starter placements separate from live community votes. When a hotfix lands, open the template in the maker, move buffed or nerfed heroes in seconds, and save your own dated copy.",
      ]),
      Object.freeze([
        "Can streamers put these boards over OBS or Streamlabs scenes?",
        "Yes. The browser maker runs cleanly on stream, and optional one-time 4K packs (from $19, or $149 Team / Streamer Studio for commercial multi-seat broadcasts) export 3850 px transparent-background PNGs with no footer credit.",
      ]),
      Object.freeze([
        "Do teammates need an account to view or remix my shared board?",
        "No. Anyone with your share URL can view the ranked tiers or click Remix to adjust picks into their own copy without signing up.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "mmorpg-and-arpg",
    name: "MMORPG & Action RPGs",
    shortName: "MMO & ARPG",
    emoji: "🛡️",
    parentCategory: "gaming",
    seoTitle: "MMORPG & Action RPG Tier List Templates — Free Maker",
    seoDescription:
      "Rank classes, specs and weapons with free MMORPG and ARPG tier list templates for World of Warcraft, Diablo 4, Last Epoch, Warframe and Elden Ring.",
    lede:
      "Season resets, raid tiers and expansion weapon balances turn every MMO and ARPG launch into a class-picking puzzle. Open a ready-made class, spec or weapon template below, sort league starters from endgame scalers, and share your build order without typing a single class name.",
    slugs: Object.freeze([
      "world-of-warcraft",
      "wow-midnight",
      "wow-midnight-dps",
      "wow-forever",
      "diablo-4",
      "pd2-season-14",
      "last-epoch",
      "lost-ark-classes",
      "warframe",
      "warframe-weapons",
      "warframe-incarnon-evolutions",
      "monster-hunter-wilds-weapon",
      "monster-hunter-outlanders",
      "elden-ring-weapons",
      "maplestory-classic",
      "where-winds-meet",
      "phantom-blade-zero",
      "fellowship",
      "valheim-weapon",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Separate league-start leveling from endgame scaling",
        "A build that clears campaign acts with zero gear rarely tops deep seasonal pit pushes or mythic raid logs once fully itemized. State whether your board ranks starter comfort or BiS ceiling.",
      ]),
      Object.freeze([
        "Distinguish solo speed-farming from group utility",
        "Raid buffs, stagger contribution and party healing earn S-tier slots in organized groups even when solo DPS looks modest. Rename tiers or add a utility row if your guild uses the board for roster sign-ups.",
      ]),
      Object.freeze([
        "Publish seasonal snapshots your guild can reference",
        "Save a share link for guild Discord pins or export a 1400 px PNG free. Creators producing seasonal starter guides can export 3850 px 4K boards for crisp video chapters and tight row crops.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "Which MMORPG and ARPG templates are included in this collection?",
        "You can open class, spec and weapon rosters for World of Warcraft (including WoW Midnight and DPS specs), Diablo 4, Project Diablo 2, Last Epoch, Lost Ark, Warframe (frames, weapons and Incarnons), Monster Hunter and Elden Ring.",
      ]),
      Object.freeze([
        "Can I customize tier names for raid roles or build budgets?",
        "Yes. Click any S–F label or its Edit button in the maker to rename rows (such as 'S — Raid Lock', 'A — League Starter', or 'Niche Bossing') and pick custom row colors.",
      ]),
      Object.freeze([
        "What if an expansion adds a new class or weapon type?",
        "Use the Add an item field below the unranked pool to insert new specs, weapons or subclasses right onto an existing template before saving or downloading your PNG.",
      ]),
      Object.freeze([
        "Is there any fee or login required to use these RPG templates?",
        "None. Editing, saving shareable links and exporting 1400 px PNGs are free with zero sign-up. One-time 4K export packs ($19 for 30 days or $49 Creator Lifetime) are optional upgrades for 3850 px watermark-free files.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "roguelikes-and-survivors",
    name: "Roguelikes & Bullet-Heaven",
    shortName: "Roguelikes",
    emoji: "🌀",
    parentCategory: "gaming",
    seoTitle: "Roguelike & Survivor Tier List Templates — Free Maker",
    seoDescription:
      "Rank survivors, moves, bosses and builds with free roguelike and bullet-heaven tier list templates for Risk of Rain 2, PokéSurvivor, PokéBonk & Soul Knight.",
    lede:
      "Run-based games live on synergy debates — whether a survivor, weapon evolution or regional starter carries consistently on base difficulty or only pops off with god-roll relics. Load any roguelike or bullet-heaven roster below, rank consistent carries above high-roll traps, and export your chart.",
    slugs: Object.freeze([
      "risk-of-rain-2",
      "risk-of-rain-2-bosses",
      "pokemon-survivor",
      "pokemon-survivor-moves",
      "pokebonk",
      "soul-knight",
      "chaos-zero-nightmare",
      "dungeon-lootr",
      "pokemon-survivor-kanto",
      "pokemon-survivor-johto",
      "pokemon-survivor-hoenn",
      "pokemon-survivor-sinnoh",
      "pokemon-survivor-unova",
      "pokemon-survivor-kalos",
      "pokemon-survivor-alola",
      "pokemon-survivor-galar",
      "pokemon-survivor-paldea",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Rank consistency vs high-roll ceiling",
        "In roguelikes and survivorlikes, a pick that clears 90% of runs with average drops belongs in a different conversation from a glass cannon that needs three specific passives. Put your difficulty modifier in the title.",
      ]),
      Object.freeze([
        "Use filter search and Auto-draft on 70+ item rosters",
        "Regional PokéSurvivor dexes and move pools carry 70 to 151 entries. Use the built-in unranked filter box to jump straight to a name, or click Auto-draft to seed S–D and fine-tune outliers.",
      ]),
      Object.freeze([
        "Keep boss threat boards separate from playable picks",
        "A boss tier list (ranking run-ending lethality) reads upside-down if readers think S means easiest fight. Label S clearly as 'Run-Ending Threat' or 'Best Playable Carry' before exporting.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "How does the maker handle large survivor rosters with 100+ items?",
        "Whenever an unranked pool has more than 40 items — such as regional PokéSurvivor boards or 103-move lists — the maker automatically shows a live search filter and supports Compact mode so chips stay easy to scan.",
      ]),
      Object.freeze([
        "Why are some survivor boards unranked by default?",
        "Where community sources document type counts, mechanics or historical quotes rather than a single verified strength meta, we keep the starter roster unranked so you can build an honest run-specific ranking from scratch.",
      ]),
      Object.freeze([
        "Can I undo if I test Auto-draft on a big roguelike roster?",
        "Yes. Auto-draft snapshots your board state first, so a single click on Undo restores every item back to its exact prior tier or unranked tray position.",
      ]),
      Object.freeze([
        "What resolution is best when exporting a dense 100-item tier list?",
        "The free 1400 px PNG wraps dense rows cleanly for Discord and Reddit. If you want viewers to zoom into 100+ small chips or crop single tiers for YouTube videos, one-time 4K packs ($19 or $49) render at 3850 px.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "shonen-anime",
    name: "Shonen Anime & Manga",
    shortName: "Shonen Anime",
    emoji: "🍥",
    parentCategory: "anime-manga",
    seoTitle: "Shonen Anime & Manga Tier List Templates — Free Maker",
    seoDescription:
      "Rank casts, arcs and stands with free shonen anime and manga tier list templates for One Piece, Naruto, Jujutsu Kaisen, JoJo, Blue Lock and Haikyuu.",
    lede:
      "Shonen debates split immediately into two camps: in-universe power scaling versus character writing and favourite arcs. Every template below loads real character, stand or story-arc names so you can set your rules in the title and jump straight to placing S through F.",
    slugs: Object.freeze([
      "one-piece",
      "one-piece-arcs",
      "naruto",
      "jujutsu-kaisen",
      "big-3-characters",
      "jojo-stands",
      "blue-lock",
      "haikyuu-characters",
      "anime-protagonists",
      "anime",
      "manga",
      "anime-characters",
      "dragon-ball-fighterz",
      "bleach-soul-resonance",
      "bleach-mirrors-high",
      "my-hero-ultra-rumble",
      "naruto-blazing-revival",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Declare writing quality vs in-universe strength",
        "Putting a beloved comic-relief character in S tier makes total sense on a character-writing board and sparks chaos on a power-scaling board. Name which one you are ranking right in the header.",
      ]),
      Object.freeze([
        "Mark your arc cutoff to avoid manga spoilers",
        "Long-running series like One Piece and Jujutsu Kaisen span anime-only viewers and caught-up manga readers. Adding '(Anime Only)' or '(Final Arc)' to your title tells friends whether the image is safe to open.",
      ]),
      Object.freeze([
        "Compare your take against reader votes",
        "Export your 1400 px PNG free for group chats and X threads, or open each series board afterwards to see where community votes agree or clash with your S row.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "Which shonen series and crossover templates are in this collection?",
        "You get character, arc, stand and crossover templates covering One Piece (cast and story arcs), Naruto, Jujutsu Kaisen, Big 3 Characters, JoJo Stands, Blue Lock, Haikyuu, Anime Protagonists, plus shonen arena fighter rosters.",
      ]),
      Object.freeze([
        "Can I rank story arcs instead of characters?",
        "Yes — open the One Piece Arcs template directly, or start from any template and add arc names for Naruto, Bleach or Jujutsu Kaisen in the maker tray.",
      ]),
      Object.freeze([
        "Can I upload manga panels or character portraits onto chips?",
        "Yes. Click Add images in the maker toolbar (JPEG, PNG, WebP or GIF up to 5 MB per file) and toggle Names on or off depending on whether you want clean portrait tiles.",
      ]),
      Object.freeze([
        "Do I need to sign in to save or share an anime tier list?",
        "No account is required. Saving creates an instant share link, and the 1400 px PNG downloads directly in your browser; optional $19/$49 one-time packs unlock watermark-free 3850 px 4K exports.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "sports-legends-and-teams",
    name: "NBA, Football & Sports Legends",
    shortName: "Sports Legends",
    emoji: "🏆",
    parentCategory: "sports",
    seoTitle: "NBA, Football & Sports Tier List Templates — Maker",
    seoDescription:
      "Rank all-time greats, clubs and rosters with free sports tier list templates for NBA Legends, Premier League 25/26, Football Legends, NFL QBs & Blue Lock.",
    lede:
      "All-time GOAT debates and current-season club tables hinge on whether you reward rings, three-year peak or twenty-year longevity. Open a pre-built sports or sports-crossover roster below, set your criteria up front, and settle the barbershop or watch-party argument on one screen.",
    categories: Object.freeze(["sports"]),
    slugs: Object.freeze([
      "nba-legends",
      "premier-league-25-26",
      "football-legends",
      "nfl-qb",
      "blue-lock",
      "haikyuu-characters",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Choose peak dominance vs career resume",
        "Three-year prime and career hardware produce two completely different S tiers for NBA legends, NFL quarterbacks and world football icons. Write 'All-Time Career' or 'Peak Prime' in the board title before dragging names.",
      ]),
      Object.freeze([
        "Keep club table predictions dated to the matchweek",
        "A Premier League table board ages every weekend. Include the matchweek or transfer window in your title so your pre-season call and mid-season revision stay distinct.",
      ]),
      Object.freeze([
        "Share to watch-party chats or live reaction streams",
        "Download the 1400 px PNG free for group chats, send a share link so friends can remix your top tier, or export a 3850 px transparent 4K overlay for live post-match streams.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "What sports templates are ready to open right now?",
        "This collection combines real-world sports boards — NBA Legends, Premier League 25/26 clubs, Football Legends and NFL Quarterbacks — alongside fan-favourite sports anime rosters (Blue Lock and Haikyuu) for crossover debates.",
      ]),
      Object.freeze([
        "Can I add current rookies, managers or historic players to a board?",
        "Yes. Every template opens in the editable maker where you can add extra players or clubs in seconds, remove names outside your era cutoff, and rename S–F rows into custom tiers like 'GOAT', 'Contender' or 'Relegation'.",
      ]),
      Object.freeze([
        "Do community votes overwrite the starter sports rankings?",
        "Never. Editorial starter tiers stay dated as published, while reader votes accumulate separately and display a community tier once an entry receives three or more votes.",
      ]),
      Object.freeze([
        "Can sports podcasters and YouTubers export high-resolution boards?",
        "Yes. Free exports render at 1400 px with a small footer credit, while one-time 4K packs ($19 30-Day HD, $49 Creator Lifetime, or $149 Team / Streamer Studio) export watermark-free 3850 px PNGs with optional transparent backgrounds.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "tcg-and-tabletop",
    name: "Tabletop RPG & Card Games",
    shortName: "TCG & Tabletop",
    emoji: "🃏",
    parentCategory: "tabletop-tcg",
    seoTitle: "Tabletop RPG & TCG Tier List Templates — Free Maker",
    seoDescription:
      "Rank classes, commanders and decks with free tabletop RPG and TCG tier list templates for D&D 5e, cEDH Commanders, Hearthstone, Pokémon TCG and Marvel Snap.",
    lede:
      "Card games and tabletop RPGs change completely depending on format rotation, pod power level and campaign tier. Start from a checked roster of D&D 5e classes and races, cEDH commanders, or digital TCG archetypes — then customize rows for your playgroup or ladder climb.",
    categories: Object.freeze(["tabletop-tcg"]),
    slugs: Object.freeze([
      "dnd-classes",
      "dnd-races",
      "cedh-commanders",
      "hearthstone",
      "hearthstone-arena-classes",
      "hearthstone-battlegrounds",
      "pokemon-tcg-deck",
      "pokemon-tcg-pocket",
      "marvel-snap",
      "riftbound",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Specify campaign level or competitive format",
        "Level 1–5 D&D campaigns, tournament cEDH pods, Standard ladder and Arena drafts each reward different engines. Put the format, set rotation or level cap in your title so every player evaluates the same ruleset.",
      ]),
      Object.freeze([
        "Separate tournament conversion from casual table fun",
        "In Commander and tabletop RPGs, the strongest combo piece is not always what a casual table wants to play against. Rename rows or build two separate boards when briefing a Session Zero group.",
      ]),
      Object.freeze([
        "Share deck and class snapshots with your pod",
        "Copy a live share link for your tabletop server or export a 1400 px PNG free. Content creators reviewing new card expansions can unlock 3850 px 4K exports for crisp deck-guide visuals.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "Which tabletop RPGs and card games are covered here?",
        "You can launch templates for D&D 5e Classes, D&D 5e Races, Magic's cEDH Commanders, Hearthstone (Standard classes, Arena classes and Battlegrounds), Pokémon TCG Decks, Pokémon TCG Pocket, Marvel Snap and Riftbound Legends.",
      ]),
      Object.freeze([
        "Can I adapt a D&D or TCG template for homebrew or a new expansion set?",
        "Yes. Open any template in the maker, add homebrew subclasses, new commanders or expansion decks via the Add an item box, and delete rotated archetypes with one click.",
      ]),
      Object.freeze([
        "Do these templates track official TCG banlists automatically?",
        "Each starter board shows the date it was reviewed, so treat it as a dated snapshot and check your format's current official banlist or rotation schedule when building tournament prep lists.",
      ]),
      Object.freeze([
        "Is an account required to save a campaign or pod tier list?",
        "No. Share links and 1400 px PNG downloads work immediately with no login; signing in is optional if you want saved boards linked across multiple devices.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "movies-and-franchises",
    name: "Movie Franchises & TV Series",
    shortName: "Movies & TV",
    emoji: "🎬",
    parentCategory: "movies-tv",
    seoTitle: "Movie Franchise & TV Tier List Templates — Free Maker",
    seoDescription:
      "Rank cinematic universes, horror classics and animated shows with free movie and TV tier list templates for MCU, Cartoon Network and The Vampire Diaries.",
    lede:
      "Watch-night rankings derail fast when someone spends twenty minutes typing franchise installments from memory and forgets three entries. Pick a movie or TV series template below with the full title list already in place, agree on whether S means masterpiece or pure rewatch joy, and rank together.",
    categories: Object.freeze(["movies-tv"]),
    slugs: Object.freeze([
      "mcu-movies",
      "mcu-characters",
      "mcu-power-scaling",
      "horror-movies",
      "christmas-movies",
      "cartoon-network-shows",
      "vampire-diaries",
      "miraculous",
      "bfdi-characters",
      "helluva-boss",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Pick filmmaking craft vs personal rewatchability",
        "A film you respect once and a holiday comfort movie you rewatch every December belong on top of different boards. Agree on the rule before placing the first title so the room debates the same question.",
      ]),
      Object.freeze([
        "Add a 'Haven't Seen Yet' neutral row for group nights",
        "Instead of dumping unseen movies into D tier, click Add tier in the maker, name it 'Unwatched' and set its swatch to Neutral so blind spots never skew your actual ranking.",
      ]),
      Object.freeze([
        "Export for Letterboxd threads, Discord or video essays",
        "Download the free 1400 px PNG immediately for group chats and social posts, or use a one-time 3850 px 4K export when zooming into individual rows during a franchise retrospective video.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "What movie and TV templates are in this collection?",
        "This hub brings together Marvel Cinematic Universe boards (MCU Movies, MCU Characters and MCU Power Scaling), Horror Movies, Christmas Movies, Cartoon Network Shows, The Vampire Diaries, Miraculous Ladybug and animated web-series casts.",
      ]),
      Object.freeze([
        "How do I handle movies in a franchise I have not watched yet?",
        "Add a dedicated seventh row in the maker and choose the Neutral swatch color in Tier settings. Keeping unwatched entries out of C and D makes your finished PNG honest at a glance.",
      ]),
      Object.freeze([
        "Can I upload movie posters onto the template items?",
        "Yes — use Add images in the toolbar to upload poster thumbnails you have the right to use (up to 5 MB per image), and toggle Compact or Names to adjust tile density.",
      ]),
      Object.freeze([
        "Are exports free for watch-party chats?",
        "Yes. Creating boards, sharing links and downloading 1400 px PNGs are free with no sign-up. Optional one-time 4K packs ($19 or $49) unlock 3850 px watermark-free and transparent exports.",
      ]),
    ]),
  }),

  Object.freeze({
    slug: "fast-food-and-snacks",
    name: "Fast Food, Drinks & Snacks",
    shortName: "Food & Snacks",
    emoji: "🍔",
    parentCategory: "food-drink",
    seoTitle: "Fast Food & Snack Tier List Templates — Free Maker",
    seoDescription:
      "Settle group-chat debates with free food and snack tier list templates for Fast Food Chains, Pizza Toppings, Halloween Candy, Cheese, Fruit and Food & Drink.",
    lede:
      "Everyone in a group chat, office Slack or stream audience has an immediate opinion on fast-food fries, pizza toppings and Halloween candy — zero lore required. Open any food or snack template below, drag picks into S through F, or hit Auto-draft to spark an instant debate.",
    categories: Object.freeze(["food-drink"]),
    slugs: Object.freeze([
      "fast-food",
      "pizza-toppings",
      "halloween-candy",
      "cheese",
      "fruit",
      "food-and-drink",
    ]),
    steps: Object.freeze([
      Object.freeze([
        "Decide whether price and drive-thru consistency count",
        "Peak fresh-out-of-the-fryer taste and Tuesday-night value menu reliability put very different chains in S tier. Name whether value counts before your friends start yelling.",
      ]),
      Object.freeze([
        "Add regional chains or local snacks in seconds",
        "Every starter board covers widely recognized picks, and you can type local chains, regional snacks or seasonal menu drops straight into the Add an item box so nobody's favourite gets left out.",
      ]),
      Object.freeze([
        "Drop the PNG straight into the group chat or stream",
        "Food tier lists travel best as inline images. Export the 1400 px PNG free with zero sign-up, or copy a share link so friends can remix the exact same snack tray.",
      ]),
    ]),
    faqs: Object.freeze([
      Object.freeze([
        "Which food and snack templates can I open right away?",
        "You can launch pre-filled starter boards for Fast Food Chains, Pizza Toppings, Halloween Candy, Cheese, Fruit and classic Food & Drink staples — all editable in your browser.",
      ]),
      Object.freeze([
        "Why are food templates so popular for streams and team icebreakers?",
        "Unlike niche games, everyone in chat or on a team call has tried pizza toppings, fruit and fast food, so audience participation hits 100% within seconds.",
      ]),
      Object.freeze([
        "Can I add regional chains or drinks that are not on the starter list?",
        "Yes. Type any chain, beverage or snack into the Add an item input below the board, or start from a blank board if you are ranking a specific local menu.",
      ]),
      Object.freeze([
        "Does exporting a food tier list PNG cost anything?",
        "No. The 1400 px PNG download and share links are free without an account. Optional one-time 4K packs (from $19, or $49 Creator Lifetime) unlock 3850 px watermark-free files and transparent backgrounds.",
      ]),
    ]),
  }),
]);

export const COLLECTION_BY_SLUG = new Map(
  TEMPLATE_COLLECTIONS.map((collection) => [collection.slug, collection]),
);

export function collectionBySlug(slug) {
  return COLLECTION_BY_SLUG.get(String(slug || "")) || null;
}

export function resolveCollection(collection, pages = []) {
  if (!collection) return null;
  const bySlug = new Map(pages.map((page) => [page.slug, page]));
  const matched = [];
  const seen = new Set();

  for (const slug of collection.slugs || []) {
    const page = bySlug.get(slug);
    if (page && !seen.has(page.slug)) {
      seen.add(page.slug);
      matched.push(page);
    }
  }

  if (Array.isArray(collection.categories) && collection.categories.length) {
    const allowed = new Set(collection.categories);
    for (const page of pages) {
      if (allowed.has(page.category) && !seen.has(page.slug)) {
        seen.add(page.slug);
        matched.push(page);
      }
    }
  }

  if (typeof collection.match === "function") {
    for (const page of pages) {
      if (!seen.has(page.slug) && collection.match(page)) {
        seen.add(page.slug);
        matched.push(page);
      }
    }
  }

  const itemCount = matched.reduce((sum, page) => sum + (page.roster?.length || 0), 0);
  return {
    ...collection,
    path: `/templates/${collection.slug}`,
    pages: matched,
    count: matched.length,
    itemCount,
    indexable: matched.length >= MIN_COLLECTION_BOARDS,
  };
}

export function resolveCollectionBySlug(slug, pages = []) {
  const collection = collectionBySlug(slug);
  return collection ? resolveCollection(collection, pages) : null;
}

export function resolveCollections(pages = [], { minBoards = MIN_COLLECTION_BOARDS } = {}) {
  return TEMPLATE_COLLECTIONS.map((collection) => resolveCollection(collection, pages)).filter(
    (entry) => entry && entry.count >= minBoards,
  );
}
