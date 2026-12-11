import { canonicalTerm, displayNameFromTerm, normaliseTerm, slugFromTerm } from "../lib/terms.js";
import { EXPANSION_KEYWORDS } from "./expansion.js";
import { EXPANSION2_KEYWORDS } from "./expansion2.js";
import { EXPANSION3_KEYWORDS } from "./expansion3.js";
import { EXPANSION4_KEYWORDS } from "./expansion4.js";
import { EXPANSION5_KEYWORDS } from "./expansion5.js";
import { EXPANSION6_KEYWORDS } from "./expansion6.js";
import { EXPANSION7_KEYWORDS } from "./expansion7.js";
import { EXPANSION8_KEYWORDS } from "./expansion8.js";
import { EXPANSION9_KEYWORDS } from "./expansion9.js";
import { EXPANSION10_KEYWORDS } from "./expansion10.js";
import { EXPANSION11_KEYWORDS } from "./expansion11.js";
import { EXPANSION12_KEYWORDS } from "./expansion12.js";
import { EXPANSION13_KEYWORDS } from "./expansion13.js";
import { EXPANSION14_KEYWORDS } from "./expansion14.js";
import { EXPANSION15_KEYWORDS } from "./expansion15.js";
import { EXPANSION16_KEYWORDS } from "./expansion16.js";
import { EXPANSION17_KEYWORDS } from "./expansion17.js";
import { EXPANSION18_KEYWORDS } from "./expansion18.js";
import { EXPANSION19_KEYWORDS } from "./expansion19.js";
import { EXPANSION20_KEYWORDS } from "./expansion20.js";
import { EXPANSION21_KEYWORDS } from "./expansion21.js";
import { EXPANSION22_KEYWORDS } from "./expansion22.js";
import { EXPANSION23_KEYWORDS } from "./expansion23.js";
import { EXPANSION24_KEYWORDS } from "./expansion24.js";
import { QUERY_ALIASES } from "./query-aliases.js";

// Curated launch set. A keyword only lives here once a human has looked at the
// roster; everything else waits in the admin queue. `roster` entries are either
// a name (unranked) or [name, tier] for the starter board. The starter board is
// editorial and dated; community votes are shown alongside it, never silently
// merged into it.

export const TIERS = ["S", "A", "B", "C", "D", "F"];

export const CATEGORIES = [
  {
    slug: "gaming",
    name: "Gaming",
    emoji: "🎮",
    blurb: "Characters, champions, classes and builds — ranked for the patch you are actually playing.",
    intro:
      "Game tier lists move faster than almost any other ranking. A balance patch can lift a forgotten pick into S tier overnight, and a new unit can make an old favourite redundant. Every page here keeps the roster editable, shows when it was last checked, and lets readers vote so the board reflects more than one opinion.",
  },
  {
    slug: "anime-manga",
    name: "Anime & Manga",
    emoji: "🍥",
    blurb: "Series, arcs and characters. The arguments are the point.",
    intro:
      "Anime rankings are opinionated by nature. These pages separate the starter ranking (written and dated) from the community vote, so you can see where the two disagree. Use the maker to publish your own order instead of arguing in a comment thread.",
  },
  {
    slug: "movies-tv",
    name: "Movies & TV",
    emoji: "🎬",
    blurb: "Franchises, genres and comfort watches, from all-timers to guilty pleasures.",
    intro:
      "A movie tier list is a conversation starter, not a review score. The starter board reflects one editorial pass; the vote board shows what visitors actually pick. Both are visible, and neither is presented as objective truth.",
  },
  {
    slug: "music",
    name: "Music",
    emoji: "🎵",
    blurb: "Artists, groups and discographies, ranked without pretending taste is science.",
    intro:
      "Music rankings are personal. These pages give you a dated starter board, a live community vote and a maker that exports a clean PNG — useful for group chats, Discords and posts that need an actual image.",
  },
  {
    slug: "food-drink",
    name: "Food & Drink",
    emoji: "🍔",
    blurb: "Chains, toppings and snacks. Low stakes, high engagement.",
    intro:
      "Food tier lists work because everyone has a strong opinion and nobody needs a citation. The starter board is one take; the vote board is everyone else's. Rank your own and settle it.",
  },
  {
    slug: "sports",
    name: "Sports",
    emoji: "🏆",
    blurb: "Legends, teams and eras, ranked across generations.",
    intro:
      "Cross-era sports comparisons are never clean. These pages state the criteria up front, keep the roster editable and let the community vote — so the debate stays visible instead of hiding behind a single number.",
  },
  {
    slug: "tech",
    name: "Tech",
    emoji: "💻",
    blurb: "Languages, tools and hardware, ranked by what actually gets used.",
    intro:
      "Tech rankings age quickly. The starter board is dated, the criteria are written down, and the maker lets you re-rank the same list for your own use case instead of accepting someone else's defaults.",
  },
  {
    slug: "tabletop-tcg",
    name: "Tabletop & TCG",
    emoji: "🎲",
    blurb: "Classes, races, commanders and cards, ranked for the table you actually play at.",
    intro:
      "Tabletop rankings depend on the table. A class that is strong in an optimised party can be a poor fit in a casual one, and a Commander that wins a tournament pod can be miserable in a friendly game. Every page states the assumption, keeps the roster editable and shows the community vote separately.",
  },
  {
    slug: "internet",
    name: "Internet & Memes",
    emoji: "🧠",
    blurb: "Memes, formats and brainrot, ranked by staying power.",
    intro:
      "Meme rankings are deliberately unserious. The board is a snapshot of one editorial pass; votes decide whether the internet agrees. Nothing here is trying to be a cultural authority.",
  },
];

export const KEYWORDS = [
  // ── Gaming ────────────────────────────────────────────────────────────────
  {
    slug: "genshin-impact",
    name: "Genshin Impact",
    term: "genshin tier list",
    category: "gaming",
    score: 62,
    about:
      "Genshin Impact is HoYoverse's open-world action RPG. Characters are collected through wishes and built around elemental reactions, weapon types and team roles.",
    angle:
      "This ranking weighs account value rather than raw damage alone: off-field application, energy needs, team flexibility and how easy a character is to build.",
    aliases: ["tier list genshin", "genshin impact tier list", "tier list genshin impact", "genshin meta tier list"],
    roster: [
      ["Neuvillette", "S"], ["Furina", "S"],
      ["Arlecchino", "A"], ["Mavuika", "A"], ["Xilonen", "A"], ["Kazuha", "A"],
      ["Nahida", "A"], ["Zhongli", "A"], ["Raiden Shogun", "A"], ["Yelan", "A"],
      ["Hu Tao", "B"], ["Alhaitham", "B"], ["Navia", "B"], ["Clorinde", "B"],
      ["Chasca", "B"], ["Citlali", "B"], ["Xingqiu", "B"], ["Bennett", "B"],
      ["Xiangling", "B"], ["Kokomi", "B"], ["Klee", "C"], ["Diluc", "C"],
      ["Eula", "C"], ["Kamisato Ayaka", "C"], ["Yoimiya", "C"], ["Arataki Itto", "C"],
      ["Xiao", "C"], ["Ganyu", "C"], ["Wanderer", "C"], ["Dehya", "C"],
      ["Amber", "D"], ["Lisa", "D"], ["Kaeya", "D"],
    ],
    faqs: [
      ["Is Neuvillette still worth pulling?", "On this board he sits in S tier because he needs very little support to clear content and fits almost any team. That is an editorial call, not a promise about future balance patches — the vote panel shows whether readers agree."],
      ["Should I rank characters I do not own?", "Yes. A tier list is about account value, not your personal roster. Use the maker to build a second board for the characters you actually have."],
    ],
  },
  {
    slug: "honkai-star-rail",
    name: "Honkai: Star Rail",
    term: "honkai star rail tier list",
    category: "gaming",
    score: 40,
    about:
      "Honkai: Star Rail is HoYoverse's turn-based RPG. Characters are built around Paths, elements and a turn order that rewards planning more than reflexes.",
    angle:
      "The starter board favours characters that keep working across modes: low skill-point pressure, strong break or follow-up synergy, and value in both Memory of Chaos and Pure Fiction.",
    aliases: ["hsr tier list", "tier list hsr", "star rail tier list"],
    roster: [
      ["Firefly", "S"], ["Acheron", "S"], ["Robin", "S"],
      ["Feixiao", "A"], ["Ruan Mei", "A"], ["Aventurine", "A"], ["Sparkle", "A"],
      ["Bronya", "A"], ["Sunday", "A"], ["Lingsha", "A"], ["Huohuo", "A"], ["Fu Xuan", "A"],
      ["Kafka", "B"], ["Jing Yuan", "B"], ["Blade", "B"], ["Seele", "B"],
      ["Silver Wolf", "B"], ["Topaz", "B"], ["Dr. Ratio", "B"], ["Yunli", "B"],
      ["Rappa", "B"], ["Jade", "B"], ["Boothill", "B"], ["Himeko", "C"],
      ["Welt", "C"], ["Clara", "C"], ["Gepard", "C"], ["Bailu", "C"],
      ["Yanqing", "C"], ["March 7th", "C"], ["Arlan", "D"], ["Hook", "D"],
    ],
    faqs: [
      ["Does this tier list assume eidolons?", "No. The starter board assumes E0 and a reasonable free-to-play light cone. High-eidolon tiers are a different conversation, and the maker is the right place to record one."],
      ["Why do supports rank so high?", "Because a support that fits many teams raises the value of every damage dealer you own. The board rewards flexibility, not just the biggest single hit."],
    ],
  },
  {
    slug: "zenless-zone-zero",
    name: "Zenless Zone Zero",
    term: "zzz tier list",
    category: "gaming",
    score: 43,
    about:
      "Zenless Zone Zero is HoYoverse's fast action RPG. Agents are grouped by attribute, specialty and faction, and team building is driven by stun windows and disorder.",
    angle:
      "The board values agents that create or exploit stun windows, keep a team alive without eating field time, and stay useful across the game's rotating endgame modes.",
    aliases: ["tier list zzz", "zenless zone zero tier list", "tier list zenless zone zero", "zzz tier list maker"],
    roster: [
      ["Miyabi", "S"], ["Astra Yao", "S"], ["Yixuan", "S"],
      ["Yanagi", "A"], ["Burnice", "A"], ["Caesar", "A"], ["Ellen Joe", "A"],
      ["Zhu Yuan", "A"], ["Jane Doe", "A"], ["Qingyi", "A"], ["Lighter", "A"],
      ["Vivian", "A"], ["Hugo", "A"], ["Evelyn", "A"], ["Trigger", "A"],
      ["Lycaon", "B"], ["Rina", "B"], ["Grace", "B"], ["Koleda", "B"],
      ["Nekomata", "B"], ["Soldier 11", "B"], ["Harumasa", "B"], ["Seth", "B"],
      ["Piper", "B"], ["Lucy", "B"], ["Nicole", "B"], ["Anby", "B"],
      ["Corin", "C"], ["Ben", "C"], ["Soukaku", "C"], ["Billy", "C"],
    ],
    faqs: [
      ["What is a disorder team?", "A team that applies two attributes and then triggers the disorder reaction for a burst of damage. The starter board rewards agents that enable that cycle without needing the field for too long."],
      ["Do I need the newest agent to clear endgame?", "No. Skill, builds and team synergy matter more than owning the latest banner. The board is a shortlist, not a gate."],
    ],
  },
  {
    slug: "wuthering-waves",
    name: "Wuthering Waves",
    term: "wuwa tier list",
    category: "gaming",
    score: 25,
    about:
      "Wuthering Waves is Kuro Games' open-world action RPG. Resonators are built around Forte circuits, outro skills and quick-swap team play.",
    angle:
      "This board weights quick-swap value, outro buffs and how forgiving a resonator is to build. Units that only work in one perfectly tuned team sit lower.",
    aliases: ["tier list wuwa", "wuthering waves tier list", "tier list wuthering waves"],
    roster: [
      ["Jinhsi", "S"], ["Camellya", "S"], ["Shorekeeper", "S"],
      ["Changli", "A"], ["Yinlin", "A"], ["Jiyan", "A"], ["Verina", "A"],
      ["Carlotta", "A"], ["Zhezhi", "A"], ["Xiangli Yao", "A"], ["Roccia", "A"],
      ["Brant", "A"], ["Phoebe", "A"],
      ["Encore", "B"], ["Calcharo", "B"], ["Rover", "B"], ["Sanhua", "B"],
      ["Mortefi", "B"], ["Yuanwu", "B"], ["Danjin", "B"], ["Yangyang", "B"],
      ["Chixia", "B"], ["Baizhi", "B"], ["Taoqi", "C"], ["Lingyang", "C"],
      ["Aalto", "C"], ["Lumi", "C"],
    ],
    faqs: [
      ["Is quick-swap required?", "It is the highest-value way to play, but the board does not assume frame-perfect swaps. Units that still work in a simpler rotation are ranked fairly."],
      ["How often does the meta change?", "Every new resonator and echo set can move the board. The page shows the review date and the vote panel updates immediately, so you can see when the community disagrees with the starter ranking."],
    ],
  },
  {
    slug: "arknights",
    name: "Arknights",
    term: "arknights tier list",
    category: "gaming",
    score: 33,
    about:
      "Arknights is Hypergryph's tower defence RPG. Operators are deployed on a grid, and their value depends on lane coverage, skill cycling and deployment cost.",
    angle:
      "The board rewards operators that solve stages with fewer slots: strong lane holders, cheap early deployables, and skills that change a fight rather than just add damage.",
    aliases: ["tier list arknights", "arknight tier list"],
    roster: [
      ["Mlynar", "S"], ["Surtr", "S"], ["Wis'adel", "S"],
      ["SilverAsh", "A"], ["Mudrock", "A"], ["Mountain", "A"], ["Thorns", "A"],
      ["Saria", "A"], ["Bagpipe", "A"], ["Myrtle", "A"], ["Ines", "A"],
      ["Degenbrecher", "A"], ["Goldenglow", "A"], ["Suzuran", "A"], ["Ling", "A"],
      ["Kal'tsit", "A"],
      ["Exusiai", "B"], ["Eyjafjalla", "B"], ["Ch'en", "B"], ["Hoshiguma", "B"],
      ["Nightingale", "B"], ["Shining", "B"], ["Angelina", "B"], ["Penance", "B"],
      ["Muelsyse", "B"], ["Logos", "B"], ["Texas", "C"], ["Lappland", "C"],
      ["Blue Poison", "C"], ["Specter", "C"], ["La Pluma", "C"],
    ],
    faqs: [
      ["Should beginners build S-tier operators first?", "Not blindly. A cheap vanguard and a reliable healer often matter more in the first twenty stages than a expensive S-tier damage dealer. The maker lets you rank by your own account stage."],
      ["Does this include limited operators?", "Yes, but the board marks them only by name. If an operator is unavailable, treat the next pick down as the practical target."],
    ],
  },
  {
    slug: "warframe",
    name: "Warframe",
    term: "warframe tier list",
    category: "gaming",
    score: 33,
    contentUpdatedAt: "2026-11-05",
    seoTitle: "Warframe Tier List — All 66 Frames, S to B Tiers",
    seoDescription:
      "All 66 playable Warframes on one board: S to B starter tiers for the meta picks, the " +
      "rest queued for you to place. Free maker, PNG export, shareable link.",
    about:
      "Warframe is Digital Extremes' free-to-play looter shooter. All 66 playable frames on this board come from the official WARFRAME Wiki's frame index on 2026-11-05, so the roster is complete rather than a shortlist. The wiki checks the names; the S to B columns are this site's own reading of ability kits, mod capacity and the mission type you are running. Brysko is left off because the wiki lists him as unreleased until the December 2026 Tau update.",
    angle:
      "The board separates frames that trivialise a specific mission from frames that are merely strong everywhere. Utility, survivability and setup cost all count. Frames added from the wiki index sit in the queue with no tier, so the ranking you see is a starting point and not a verdict on 66 kits at once.",
    aliases: ["tier list warframe", "warframe frames tier list"],
    roster: [
      ["Saryn", "S"], ["Mesa", "S"], ["Revenant", "S"],
      ["Volt", "A"], ["Rhino", "A"], ["Wisp", "A"], ["Khora", "A"],
      ["Nekros", "A"], ["Octavia", "A"], ["Gauss", "A"], ["Protea", "A"],
      ["Nova", "A"], ["Trinity", "A"], ["Frost", "A"], ["Ember", "A"],
      ["Titania", "A"], ["Nezha", "A"], ["Baruuk", "A"], ["Hildryn", "A"],
      ["Garuda", "A"], ["Nidus", "A"],
      ["Excalibur", "B"], ["Loki", "B"], ["Ash", "B"], ["Vauban", "B"],
      ["Ivara", "B"], ["Equinox", "B"], ["Atlas", "B"], ["Chroma", "B"],
      ["Mirage", "B"], ["Limbo", "B"], ["Oberon", "B"], ["Harrow", "B"],
      ["Gara", "B"], ["Zephyr", "B"],
      "Banshee", "Caliban", "Citrine", "Cyte-09", "Dagath", "Dante",
      "Follie", "Grendel", "Gyre", "Hydroid", "Inaros", "Jade", "Koumei",
      "Kullervo", "Lavos", "Mag", "Narin", "Nokko", "Nyx", "Oraxia",
      "Qorvex", "Sevagoth", "Sirius & Orion", "Styanax", "Temple", "Uriel",
      "Valkyr", "Voruna", "Wukong", "Xaku", "Yareli",
    ],
    sources: [
      {
        label:
          "WARFRAME Wiki: Warframes index, the full frame list including release status " +
          "(names only, no tier order)",
        url: "https://wiki.warframe.com/w/Warframes",
        checkedAt: "2026-11-05",
      },
    ],
    faqs: [
      ["Is this a weapon tier list?", "The starter board ranks frames. Weapons deserve their own page because their value depends on riven disposition and the mission, and the maker can hold that list separately."],
      ["Why is Saryn in S tier?", "Because she can clear large groups while also supporting a team's damage through status spread. That combination is rare, and it holds up across several mission types."],
      ["Why are 31 frames unranked?", "Because a name being on the wiki index does not tell you what tier it belongs in. The 66 names are checked against that index; the tiers cover the frames this board has an opinion on, and the rest wait in the queue for you to place or for the board to catch up."],
      ["Why is Brysko missing from a list that claims to be complete?", "Because the wiki lists him as unreleased until the December 2026 Tau update. Adding a frame nobody can play yet would pad the count without giving you anything to rank."],
    ],
  },
  {
    slug: "brawl-stars",
    name: "Brawl Stars",
    term: "brawl stars tier list",
    category: "gaming",
    score: 23,
    about:
      "Brawl Stars is Supercell's mobile hero shooter. Brawlers are picked around game mode, map geometry and team composition rather than a single global power level.",
    angle:
      "A single S tier is misleading in Brawl Stars, so this board leans on mode flexibility: brawlers that hold up in at least two ranked modes rank above one-mode specialists.",
    aliases: ["tier list brawl stars"],
    roster: [
      ["Kenji", "S"], ["Melodie", "S"], ["Surge", "S"],
      ["Poco", "A"], ["Byron", "A"], ["Piper", "A"], ["Spike", "A"],
      ["Crow", "A"], ["Leon", "A"], ["Sandy", "A"], ["Gale", "A"], ["Chester", "A"],
      ["Colt", "B"], ["Bull", "B"], ["Jessie", "B"], ["Nita", "B"],
      ["El Primo", "B"], ["Barley", "B"], ["Rosa", "B"], ["Darryl", "B"],
      ["Penny", "B"], ["Carl", "B"], ["Pam", "B"], ["Frank", "B"],
      ["Bibi", "B"], ["Bea", "B"], ["Edgar", "B"], ["Colette", "B"],
      ["Gene", "B"], ["Max", "B"], ["Tara", "B"],
      ["Shelly", "C"], ["Dynamike", "C"], ["Nani", "C"], ["Lou", "C"],
      ["Ruffs", "C"], ["Belle", "C"], ["Buzz", "C"], ["Griff", "C"],
      ["Ash", "C"], ["Meg", "C"], ["Sprout", "C"], ["Squeak", "C"], ["Mr. P", "C"],
    ],
    faqs: [
      ["Which Brawl Stars mode does this rank for?", "The starter board is a cross-mode compromise, weighted toward Ranked and Gem Grab. A Heist-only or Brawl Ball-only board would look different, and the maker lets you build one."],
      ["Why is a brawler I hate in S tier?", "Tier lists measure competitive value, not how fun a brawler is to play against. The vote panel is where you can push back."],
    ],
  },
  {
    slug: "league-of-legends",
    name: "League of Legends",
    term: "lol tier list",
    category: "gaming",
    score: 70,
    about:
      "League of Legends is Riot's five-a-side MOBA. Champion value depends on role, patch numbers, item spikes and the draft around them.",
    angle:
      "The starter board is role-aware: a champion is ranked for the role it is actually picked in, not for a hypothetical flex pick that needs a perfect draft.",
    aliases: ["tier list lol", "league tier list", "league of legends tier list", "tier list league of legends"],
    roster: [
      ["Jinx", "S"], ["Ahri", "S"], ["Vi", "S"], ["Rell", "S"], ["Milio", "S"], ["K'Sante", "S"],
      ["Lee Sin", "A"], ["Thresh", "A"], ["Orianna", "A"], ["Kai'Sa", "A"],
      ["Rakan", "A"], ["Xayah", "A"], ["Yone", "A"], ["Sett", "A"],
      ["Aatrox", "A"], ["Poppy", "A"], ["Skarner", "A"], ["Ashe", "A"],
      ["Jhin", "A"], ["Leona", "A"], ["Nautilus", "A"], ["Lulu", "A"],
      ["Janna", "A"], ["Braum", "A"], ["Ornn", "A"], ["Sejuani", "A"],
      ["Maokai", "A"], ["Nidalee", "A"], ["Graves", "A"], ["Kindred", "A"],
      ["Viego", "A"], ["Sylas", "A"],
      ["Akali", "B"], ["Zed", "B"], ["Yasuo", "B"], ["Riven", "B"],
      ["Fiora", "B"], ["Camille", "B"], ["Jax", "B"], ["Renekton", "B"],
      ["Darius", "B"], ["Garen", "B"], ["Malphite", "B"], ["Amumu", "B"],
      ["Morgana", "B"], ["Lux", "B"], ["Brand", "B"], ["Zyra", "B"],
      ["Karthus", "B"], ["Fiddlesticks", "B"],
    ],
    faqs: [
      ["Is this tier list for solo queue or pro play?", "Solo queue. Pro play rewards coordination that does not exist in a random lobby, and the starter board deliberately favours champions that work without voice comms."],
      ["Which patch is this for?", "The board is dated at the top of the page and reviewed by hand. Live votes update immediately; the patch note itself is not invented."],
    ],
  },
  {
    slug: "wild-rift",
    name: "Wild Rift",
    term: "wild rift tier list",
    category: "gaming",
    score: 28,
    about:
      "Wild Rift is Riot's mobile version of League of Legends. Shorter games and touch controls change which champions are practical.",
    angle:
      "This board rewards champions that come online quickly, do not depend on precise cursor play, and fit the faster objective cadence of a mobile match.",
    aliases: ["tier list wild rift", "lol wild rift tier list"],
    roster: [
      ["Jinx", "S"], ["Ahri", "S"], ["Vi", "S"], ["Leona", "S"],
      ["Lee Sin", "A"], ["Thresh", "A"], ["Orianna", "A"], ["Kai'Sa", "A"],
      ["Rakan", "A"], ["Xayah", "A"], ["Yone", "A"], ["Sett", "A"],
      ["Aatrox", "A"], ["Poppy", "A"], ["Ashe", "A"], ["Jhin", "A"],
      ["Nautilus", "A"], ["Lulu", "A"], ["Janna", "A"], ["Braum", "A"],
      ["Ornn", "A"], ["Sejuani", "A"], ["Maokai", "A"], ["Graves", "A"],
      ["Akali", "B"], ["Zed", "B"], ["Yasuo", "B"], ["Riven", "B"],
      ["Fiora", "B"], ["Camille", "B"], ["Jax", "B"], ["Renekton", "B"],
      ["Darius", "B"], ["Garen", "B"], ["Malphite", "B"], ["Amumu", "B"],
      ["Morgana", "B"], ["Lux", "B"], ["Brand", "B"], ["Zyra", "B"],
    ],
    faqs: [
      ["Is Wild Rift the same tier list as PC League?", "No. The champion pool, item system and match length differ. Treat this as a separate board even where the names overlap."],
      ["Do touch controls change the ranking?", "They can. Champions that need rapid precise targeting are harder to pilot on a phone, so the starter board gives an edge to straightforward kits."],
    ],
  },
  {
    slug: "dota-2",
    name: "Dota 2",
    term: "dota 2 tier list",
    category: "gaming",
    score: 12,
    about:
      "Dota 2 is Valve's MOBA. Hero value is shaped by role, draft timing, item timings and the patch's map economy.",
    angle:
      "The board is role-aware and assumes normal ranked play, not a five-stack with a designed draft. Heroes that need perfect coordination sit lower.",
    aliases: ["dota tier list", "tier list dota 2", "dota2 tier list"],
    roster: [
      ["Juggernaut", "S"], ["Pudge", "S"], ["Invoker", "S"], ["Crystal Maiden", "S"],
      ["Anti-Mage", "A"], ["Axe", "A"], ["Drow Ranger", "A"], ["Earthshaker", "A"],
      ["Mirana", "A"], ["Morphling", "A"], ["Phantom Assassin", "A"], ["Razor", "A"],
      ["Sand King", "A"], ["Storm Spirit", "A"], ["Sven", "A"], ["Tiny", "A"],
      ["Windranger", "A"], ["Zeus", "A"], ["Lina", "A"], ["Lion", "A"],
      ["Shadow Shaman", "A"], ["Slardar", "A"], ["Tidehunter", "A"],
      ["Witch Doctor", "A"], ["Lich", "A"], ["Riki", "A"], ["Enigma", "A"],
      ["Tinker", "A"], ["Sniper", "A"], ["Necrophos", "A"], ["Warlock", "A"],
      ["Queen of Pain", "A"], ["Faceless Void", "A"], ["Wraith King", "A"],
      ["Phantom Lancer", "B"], ["Pugna", "B"], ["Templar Assassin", "B"],
      ["Viper", "B"], ["Luna", "B"], ["Dragon Knight", "B"], ["Dazzle", "B"],
      ["Leshrac", "B"], ["Nature's Prophet", "B"],
    ],
    faqs: [
      ["Is this a carry-only list?", "No. The starter board mixes roles, but each hero is judged in the role it is normally drafted for. Use the maker to produce a role-specific board."],
      ["Why are support heroes in S tier?", "Because a support that wins the lane and controls fights is worth more than a farm-dependent carry in a random ranked game. The board is not a damage ranking."],
    ],
  },
  {
    slug: "deadlock",
    name: "Deadlock",
    term: "deadlock tier list",
    category: "gaming",
    score: 47,
    about:
      "Deadlock is Valve's third-person hero shooter with MOBA economy. Heroes scale through lanes, items and objective pressure.",
    angle:
      "The board values heroes that can lane safely, convert a small lead into map pressure and stay relevant without a dedicated babysitter.",
    aliases: ["tier list deadlock", "deadlock character tier list", "deadlock hero tier list"],
    roster: [
      ["Abrams", "S"], ["Bebop", "S"], ["Dynamo", "S"],
      ["Grey Talon", "A"], ["Haze", "A"], ["Infernus", "A"], ["Ivy", "A"],
      ["Kelvin", "A"], ["Lady Geist", "A"], ["Lash", "A"], ["McGinnis", "A"],
      ["Mo & Krill", "A"], ["Paradox", "A"], ["Pocket", "A"], ["Seven", "A"],
      ["Shiv", "A"], ["Vindicta", "A"], ["Viscous", "A"], ["Warden", "A"],
      ["Wraith", "A"], ["Yamato", "A"],
    ],
    faqs: [
      ["Does this rank heroes by lane or by late game?", "Both, with an emphasis on the first fifteen minutes. A hero that loses lane and needs a perfect comeback is ranked below one that can hold a lane and still scale."],
      ["Is Deadlock's roster final?", "No. It is still changing, which is why the page is dated and the vote board is separate from the starter ranking."],
    ],
  },
  {
    slug: "overwatch-2",
    name: "Overwatch 2",
    term: "overwatch tier list",
    category: "gaming",
    score: 14,
    about:
      "Overwatch 2 is Blizzard's team hero shooter. Heroes are judged by role, map, synergy and the current balance patch.",
    angle:
      "The starter board favours heroes with a clear job and low coordination cost. A hero that only works in a scrim environment is not automatically S tier in ranked.",
    aliases: ["tier list overwatch", "ow tier list", "overwatch 2 tier list"],
    roster: [
      ["Juno", "S"], ["Kiriko", "S"], ["Ana", "S"], ["Tracer", "S"],
      ["D.Va", "A"], ["Doomfist", "A"], ["Junker Queen", "A"], ["Ramattra", "A"],
      ["Reinhardt", "A"], ["Sigma", "A"], ["Winston", "A"], ["Zarya", "A"],
      ["Ashe", "A"], ["Cassidy", "A"], ["Echo", "A"], ["Genji", "A"],
      ["Hanzo", "A"], ["Mei", "A"], ["Pharah", "A"], ["Reaper", "A"],
      ["Sojourn", "A"], ["Soldier: 76", "A"], ["Sombra", "A"], ["Symmetra", "A"],
      ["Torbjörn", "A"], ["Venture", "A"], ["Widowmaker", "A"], ["Baptiste", "A"],
      ["Brigitte", "A"], ["Illari", "A"], ["Lifeweaver", "A"], ["Lúcio", "A"],
      ["Mercy", "A"], ["Moira", "A"], ["Zenyatta", "A"], ["Hazard", "A"],
      ["Bastion", "B"], ["Junkrat", "B"], ["Roadhog", "C"], ["Mauga", "C"],
      ["Wrecking Ball", "C"],
    ],
    faqs: [
      ["Which role does this rank?", "All three, but each hero is judged inside its own role. Comparing a tank to a support on raw output would be meaningless."],
      ["Is this for console or PC?", "PC. Console balance can differ at the top end, and the maker is the right place to publish a console-specific board."],
    ],
  },
  {
    slug: "marvel-rivals",
    name: "Marvel Rivals",
    term: "marvel rivals tier list",
    category: "gaming",
    score: 9,
    about:
      "Marvel Rivals is NetEase's six-a-side hero shooter built on Marvel characters and team-up abilities.",
    angle:
      "The board rewards heroes that create space or deny it without needing a specific team-up, and penalises heroes whose value collapses when the combo is banned or unavailable.",
    aliases: ["tier list marvel rivals"],
    roster: [
      ["Hela", "S"], ["Luna Snow", "S"], ["Mantis", "S"],
      ["Adam Warlock", "A"], ["Black Panther", "A"], ["Blade", "A"],
      ["Captain America", "A"], ["Cloak & Dagger", "A"], ["Doctor Strange", "A"],
      ["Groot", "A"], ["Hawkeye", "A"], ["Hulk", "A"], ["Iron Man", "A"],
      ["Jeff the Land Shark", "A"], ["Loki", "A"], ["Magik", "A"],
      ["Magneto", "A"], ["Moon Knight", "A"], ["Namor", "A"],
      ["Peni Parker", "A"], ["Psylocke", "A"], ["Punisher", "A"],
      ["Rocket Raccoon", "A"], ["Scarlet Witch", "A"], ["Spider-Man", "A"],
      ["Star-Lord", "A"], ["Storm", "A"], ["Thor", "A"], ["Venom", "A"],
      ["Winter Soldier", "A"], ["Wolverine", "A"], ["Emma Frost", "A"],
      ["Ultron", "A"],
      ["Black Widow", "B"], ["Human Torch", "B"], ["Invisible Woman", "B"],
      ["Iron Fist", "B"], ["Mister Fantastic", "B"], ["Squirrel Girl", "B"],
      ["The Thing", "B"], ["Phoenix", "B"], ["Deadpool", "B"],
    ],
    faqs: [
      ["Does this account for team-up bonuses?", "It accounts for them without assuming them. A hero that is only strong with one specific partner is ranked below a hero that works in any composition."],
      ["Is the roster complete?", "It covers the heroes available at the review date. New heroes are added through the admin queue rather than silently inserted."],
    ],
  },
  {
    slug: "smash-ultimate",
    name: "Super Smash Bros. Ultimate",
    term: "smash ultimate tier list",
    category: "gaming",
    score: 17,
    about:
      "Super Smash Bros. Ultimate is Nintendo's platform fighter. The roster is huge, and matchup spread matters more than raw frame data.",
    angle:
      "The starter board reflects tournament results and matchup coverage, not online lag. A fighter that is easy online but has a losing bracket spread sits lower.",
    aliases: ["smash tier list", "ssbu tier list", "tier list smash ultimate", "smash bros tier list"],
    roster: [
      ["Pikachu", "S"], ["Joker", "S"], ["Pyra/Mythra", "S"], ["Steve", "S"],
      ["Mario", "A"], ["Fox", "A"], ["Peach", "A"], ["Daisy", "A"],
      ["Wolf", "A"], ["Palutena", "A"], ["Shulk", "A"], ["Roy", "A"],
      ["Chrom", "A"], ["Lucina", "A"], ["Marth", "A"], ["Cloud", "A"],
      ["Sonic", "A"], ["Snake", "A"], ["R.O.B.", "A"], ["Mr. Game & Watch", "A"],
      ["Zero Suit Samus", "A"], ["Diddy Kong", "A"], ["Greninja", "A"],
      ["Inkling", "A"], ["Sephiroth", "A"], ["Kazuya", "A"],
      ["Link", "B"], ["Samus", "B"], ["Yoshi", "B"], ["Kirby", "B"],
      ["Captain Falcon", "B"], ["Bowser", "B"], ["Sheik", "B"], ["Zelda", "B"],
      ["Falco", "B"], ["Young Link", "B"], ["Ganondorf", "B"], ["Mewtwo", "B"],
      ["Meta Knight", "B"], ["Pit", "B"], ["Wario", "B"], ["Ike", "B"],
      ["Pokemon Trainer", "B"], ["Lucas", "B"], ["King Dedede", "B"],
      ["Olimar", "B"], ["Lucario", "B"], ["Toon Link", "B"], ["Villager", "B"],
      ["Mega Man", "B"], ["Wii Fit Trainer", "B"], ["Rosalina", "B"],
      ["Little Mac", "B"], ["Pac-Man", "B"], ["Robin", "B"], ["Bowser Jr.", "B"],
      ["Duck Hunt", "B"], ["Ryu", "B"], ["Ken", "B"], ["Corrin", "B"],
      ["Bayonetta", "B"], ["Ridley", "B"], ["Simon", "B"], ["Richter", "B"],
      ["King K. Rool", "B"], ["Isabelle", "B"], ["Incineroar", "B"],
      ["Piranha Plant", "B"], ["Hero", "B"], ["Banjo", "B"], ["Terry", "B"],
      ["Byleth", "B"], ["Min Min", "B"], ["Mii Fighters", "B"],
    ],
    faqs: [
      ["Is this an online tier list?", "No. It is a tournament-oriented starter board. Online rulesets and lag change the value of several fighters, so the maker is a better place for an online board."],
      ["Why is the roster so long?", "Because the game has more than eighty fighters. A short list would hide half the cast; the directory below is searchable."],
    ],
  },
  {
    slug: "pokemon",
    name: "Pokemon",
    term: "pokemon tier list",
    category: "gaming",
    score: 42,
    about:
      "Pokemon is Game Freak and Nintendo's creature-collecting RPG. A Pokemon's value depends on the format: in-game, casual battles, or a competitive ruleset.",
    angle:
      "The starter board mixes in-game usefulness with general battle strength. It is not a Smogon viability ranking and does not pretend to be one.",
    aliases: ["tier list pokemon", "pokemon tier list 2026"],
    roster: [
      ["Mewtwo", "S"], ["Rayquaza", "S"], ["Arceus", "S"],
      ["Charizard", "A"], ["Blastoise", "A"], ["Venusaur", "A"],
      ["Gengar", "A"], ["Dragonite", "A"], ["Snorlax", "A"],
      ["Garchomp", "A"], ["Lucario", "A"], ["Greninja", "A"],
      ["Gardevoir", "A"], ["Tyranitar", "A"], ["Metagross", "A"],
      ["Kyogre", "A"], ["Groudon", "A"], ["Dialga", "A"], ["Palkia", "A"],
      ["Giratina", "A"], ["Volcarona", "A"], ["Hydreigon", "A"],
      ["Dragapult", "A"], ["Mimikyu", "A"], ["Corviknight", "A"],
      ["Tinkaton", "A"], ["Annihilape", "A"], ["Clodsire", "A"],
      ["Meowscarada", "A"], ["Skeledirge", "A"], ["Quaquaval", "A"],
      ["Pikachu", "B"], ["Mew", "B"], ["Zoroark", "B"],
    ],
    faqs: [
      ["Which Pokemon format is this for?", "A general one. It rewards Pokemon that are useful in a normal playthrough and still hold up in casual battles. A VGC or Smogon board would be a different page."],
      ["Why is Pikachu not S tier?", "Because popularity is not the same as battle value. The starter board is about usefulness, and the vote panel is where favourites can climb."],
    ],
  },
  {
    slug: "diablo-4",
    name: "Diablo 4",
    term: "diablo 4 tier list",
    category: "gaming",
    score: 12,
    about:
      "Diablo 4 is Blizzard's action RPG. Class and build strength shifts with each season, paragon setup and itemisation.",
    angle:
      "The board ranks builds rather than classes, because a class with one strong build is not the same as a class with five mediocre ones.",
    aliases: ["tier list diablo 4", "diablo iv tier list", "diablo 4 season 15 tier list"],
    roster: [
      ["Spiritborn — Quill Volley", "S"],
      ["Barbarian — Whirlwind", "A"], ["Necromancer — Bone Spear", "A"],
      ["Sorcerer — Chain Lightning", "A"], ["Rogue — Twisting Blades", "A"],
      ["Druid — Pulverize", "A"],
      ["Barbarian — HotA", "B"], ["Druid — Lightning Storm", "B"],
      ["Necromancer — Summon", "B"], ["Rogue — Penetrating Shot", "B"],
      ["Sorcerer — Fireball", "B"], ["Spiritborn — Crushing Hand", "B"],
      ["Barbarian", "C"], ["Druid", "C"], ["Necromancer", "C"],
      ["Rogue", "C"], ["Sorcerer", "C"], ["Spiritborn", "C"],
    ],
    faqs: [
      ["Is this a season-specific list?", "It is a dated starter board, not a promise about the current season's patch. Seasonal changes can move a build several tiers, so check the review date and the vote panel."],
      ["Should I pick a class or a build first?", "Build first. The board ranks builds because that is the decision that actually determines how a season feels."],
    ],
  },
  {
    slug: "last-epoch",
    name: "Last Epoch",
    term: "last epoch tier list",
    category: "gaming",
    score: 10,
    about:
      "Last Epoch is Eleventh Hour Games' action RPG. Masteries are the real class choice, and each one supports several distinct builds.",
    angle:
      "The board ranks masteries by how many viable builds they support and how smoothly they progress from the campaign into empowered monoliths.",
    aliases: ["tier list last epoch", "last epoch season 5 tier list"],
    roster: [
      ["Void Knight", "S"], ["Runemaster", "S"], ["Falconer", "S"],
      ["Paladin", "A"], ["Spellblade", "A"], ["Druid", "A"],
      ["Necromancer", "A"], ["Warlock", "A"], ["Bladedancer", "A"], ["Marksman", "A"],
      ["Forge Guard", "B"], ["Sorcerer", "B"], ["Beastmaster", "B"],
      ["Shaman", "B"], ["Lich", "B"],
    ],
    faqs: [
      ["What is a mastery?", "The permanent subclass you choose partway through the campaign. It unlocks a skill tree and defines the builds available to that character."],
      ["Is this a build guide?", "No. It is a shortlist for choosing a mastery. The maker is where you can rank individual builds inside a mastery."],
    ],
  },
  {
    slug: "world-of-warcraft",
    name: "World of Warcraft",
    term: "wow tier list",
    category: "gaming",
    score: 53,
    about:
      "World of Warcraft is Blizzard's long-running MMORPG. Class value depends on role, raid encounter design, Mythic+ utility and the current tier set.",
    angle:
      "The board looks at group utility across raid and Mythic+, not pure damage. A class with a unique buff or a reliable defensive cooldown ranks above a one-dimensional parser class.",
    aliases: ["tier list wow", "wow class tier list", "wow dps tier list"],
    roster: [
      ["Mage", "S"], ["Paladin", "S"], ["Druid", "S"],
      ["Priest", "A"], ["Shaman", "A"], ["Warlock", "A"], ["Hunter", "A"],
      ["Warrior", "A"], ["Death Knight", "A"], ["Demon Hunter", "A"],
      ["Monk", "A"], ["Evoker", "A"], ["Rogue", "A"],
    ],
    faqs: [
      ["Does this rank specs or classes?", "Classes, because most players pick a class before a spec and swap specs between bosses. A spec-level board belongs in the maker."],
      ["Is this for raid or Mythic+?", "Both, weighted toward group utility. A class that is only good on one boss is not automatically top tier."],
    ],
  },
  {
    slug: "maplestory-classic",
    name: "MapleStory Classic",
    term: "maplestory classic tier list",
    category: "gaming",
    score: 7,
    about:
      "MapleStory Classic recreates the slow, social grind of early MapleStory. Class value is shaped by mobbing, bossing and how much funding a class needs to feel good.",
    angle:
      "The board weights low-funding viability and mobbing comfort. A class that only shines with perfect gear is ranked below one that functions on a fresh account.",
    aliases: ["maplestory classic classes tier list", "maplestory classic class tier list"],
    roster: [
      ["Hero", "S"], ["Bishop", "S"], ["Night Lord", "S"],
      ["Paladin", "A"], ["Dark Knight", "A"], ["Ice/Lightning Mage", "A"],
      ["Bowmaster", "A"], ["Marksman", "A"], ["Shadower", "A"],
      ["Buccaneer", "A"], ["Corsair", "A"],
      ["Fire/Poison Mage", "B"], ["Dawn Warrior", "B"], ["Blaze Wizard", "B"],
      ["Wind Archer", "B"], ["Night Walker", "B"], ["Thunder Breaker", "B"],
    ],
    faqs: [
      ["What makes Classic different?", "Slower progression and more travel. Convenience matters more than raw damage, so the board rewards classes that can move and clear maps without heavy funding."],
      ["Is this a bossing-only list?", "No. Mobbing and bossing are both weighted, because most players do far more grinding than bossing."],
    ],
  },
  {
    slug: "nikke",
    name: "Goddess of Victory: Nikke",
    term: "nikke tier list",
    category: "gaming",
    score: 23,
    about:
      "Nikke is Shift Up's squad-based shooter. Nikkes are built around burst stages, element advantage and raid-specific team compositions.",
    angle:
      "The board rewards Nikkes that fit multiple boss fights and do not require a perfect five-unit shell. Campaign-only picks are marked lower than raid staples.",
    aliases: ["tier list nikke", "goddess of victory nikke tier list"],
    roster: [
      ["Red Hood", "S"], ["Scarlet", "S"], ["Modernia", "S"],
      ["Alice", "A"], ["Snow White", "A"], ["Dorothy", "A"], ["Privaty", "A"],
      ["Liter", "A"], ["Centi", "A"], ["Biscuit", "A"], ["Noise", "A"],
      ["Rapunzel", "A"], ["Helm", "A"], ["Drake", "A"], ["Maxwell", "A"],
      ["Laplace", "A"], ["Crown", "A"], ["Naga", "A"], ["Tia", "A"],
      ["Rapi", "B"], ["Anis", "B"], ["Marian", "B"], ["Diesel", "B"],
      ["Vestia", "B"], ["Mast", "B"], ["Anchor", "B"], ["Quiry", "B"],
      ["Ein", "B"], ["Zwei", "B"], ["Quency", "B"],
    ],
    faqs: [
      ["Does this include limited Nikkes?", "Yes, by name. If you missed a limited banner, the next pick down is the practical substitute — the board is not a collection checklist."],
      ["What is a burst-stage team?", "A team built so its burst skills trigger in a reliable order. Nikkes that fit that cycle without forcing the rest of the team are ranked higher."],
    ],
  },

  // ── Anime & Manga ─────────────────────────────────────────────────────────
  {
    slug: "anime",
    name: "Anime",
    term: "anime tier list",
    category: "anime-manga",
    score: 100,
    about:
      "This board ranks anime series, not characters. It mixes finished classics with currently running shows, so the criteria are deliberately broad.",
    angle:
      "Story payoff, consistency across seasons and rewatch value carry more weight than animation spectacle alone. A show that looks expensive but goes nowhere does not reach S tier.",
    aliases: ["tier list anime", "anime tierlist"],
    roster: [
      ["Fullmetal Alchemist: Brotherhood", "S"], ["Attack on Titan", "S"],
      ["Steins;Gate", "S"], ["Cowboy Bebop", "S"],
      ["Death Note", "A"], ["Hunter x Hunter", "A"], ["Code Geass", "A"],
      ["Monster", "A"], ["Vinland Saga", "A"], ["Mob Psycho 100", "A"],
      ["One Piece", "A"], ["Naruto", "A"], ["Bleach", "A"],
      ["Jujutsu Kaisen", "A"], ["Demon Slayer", "A"], ["Chainsaw Man", "A"],
      ["Frieren", "A"],
      ["My Hero Academia", "B"], ["Tokyo Ghoul", "B"], ["Sword Art Online", "B"],
      ["Neon Genesis Evangelion", "B"], ["Gintama", "B"], ["Solo Leveling", "B"],
      ["Spy x Family", "B"],
      ["Fairy Tail", "C"], ["Black Clover", "C"], ["Dragon Ball Super", "C"],
      ["Boruto", "C"],
    ],
    faqs: [
      ["Is this a characters tier list?", "No. This page ranks series. Character boards for specific shows live on their own pages, and the maker can produce one for any cast."],
      ["Why is a popular show not in S tier?", "Popularity and quality are different axes. The starter board rewards finished, consistent storytelling; the vote panel is where popularity can move the board."],
    ],
  },
  {
    slug: "blue-lock",
    name: "Blue Lock",
    term: "blue lock tier list",
    category: "anime-manga",
    score: 9,
    about:
      "Blue Lock is a football manga and anime built around ego, positioning and individual scoring instinct. Characters are judged as strikers and playmakers.",
    angle:
      "The board ranks football ability and narrative impact together. A character with a strong arc but a limited role on the pitch does not automatically reach S tier.",
    aliases: ["tier list blue lock", "blue lock characters tier list"],
    roster: [
      ["Isagi Yoichi", "S"], ["Rin Itoshi", "S"], ["Nagi Seishiro", "S"],
      ["Bachira Meguru", "A"], ["Barou Shoei", "A"], ["Chigiri Hyoma", "A"],
      ["Kunigami Rensuke", "A"], ["Reo Mikage", "A"], ["Sae Itoshi", "A"],
      ["Shidou Ryusei", "A"], ["Hiori Yo", "A"], ["Karasu Tabito", "A"],
      ["Kaiser Michael", "A"],
      ["Otoya Eita", "B"], ["Yukimiya Kenyu", "B"], ["Lorenzo Don", "B"],
      ["Ness Alexis", "B"], ["Gagamaru Gin", "B"], ["Raichi Jingo", "B"],
      ["Sendou Shuuto", "B"], ["Aiku Oliver", "B"], ["Niko Ikki", "B"],
      ["Aryu Jyubei", "B"], ["Tokimitsu Aoshi", "B"], ["Kurona Ranze", "B"],
      ["Igaguri Gurimu", "C"], ["Iemon Gen", "C"],
    ],
    faqs: [
      ["Is this a football-skill ranking?", "Mostly. Narrative importance is a tiebreaker, but the starter board is about what a character can do on the pitch."],
      ["Why is Isagi in S tier?", "Because his spatial awareness and off-ball movement drive the story's tactical evolution, and those are the traits the board rewards."],
    ],
  },
  {
    slug: "jujutsu-kaisen",
    name: "Jujutsu Kaisen",
    term: "jujutsu kaisen tier list",
    category: "anime-manga",
    score: 8,
    about:
      "Jujutsu Kaisen is Gege Akutami's supernatural battle manga. Strength is a mix of cursed technique, domain expansion, physical ability and matchup knowledge.",
    angle:
      "The board assumes a neutral matchup and full knowledge of both sides. A technique that only wins one specific fight is not ranked as if it were universal.",
    aliases: ["jjk tier list", "tier list jujutsu kaisen", "jjk characters tier list"],
    roster: [
      ["Gojo Satoru", "S"], ["Ryomen Sukuna", "S"],
      ["Yuta Okkotsu", "A"], ["Kenjaku", "A"], ["Yuki Tsukumo", "A"],
      ["Toji Fushiguro", "A"], ["Maki Zenin", "A"], ["Kinji Hakari", "A"],
      ["Hajime Kashimo", "A"],
      ["Yuji Itadori", "B"], ["Megumi Fushiguro", "B"], ["Nobara Kugisaki", "B"],
      ["Kento Nanami", "B"], ["Mahito", "B"], ["Jogo", "B"], ["Hanami", "B"],
      ["Dagon", "B"], ["Choso", "B"], ["Uraume", "B"], ["Hiromi Higuruma", "B"],
      ["Takaba Fumihiko", "B"], ["Atsuya Kusakabe", "B"],
      ["Takuma Ino", "C"], ["Kasumi Miwa", "C"], ["Momo Nishimiya", "C"],
      ["Panda", "C"], ["Toge Inumaki", "C"], ["Shoko Ieiri", "C"],
      ["Suguru Geto", "C"], ["Mei Mei", "C"],
    ],
    faqs: [
      ["Does this include manga-only characters?", "Yes, up to the review date. The page is not anime-only, and spoilers are limited to names and roles."],
      ["Why is Gojo not automatically above everyone?", "He is S tier, but the board avoids pretending one character wins every matchup. Domain matchups and preparation matter."],
    ],
  },
  {
    slug: "one-piece",
    name: "One Piece",
    term: "one piece tier list",
    category: "anime-manga",
    score: 6,
    about:
      "One Piece is Eiichiro Oda's pirate adventure manga. Character strength spans Devil Fruits, Haki, physical training and narrative role.",
    angle:
      "The board separates current strength from eventual potential. A character with giant narrative importance but limited shown feats does not get an automatic S.",
    aliases: ["tier list one piece", "one piece characters tier list"],
    roster: [
      ["Monkey D. Luffy", "S"], ["Roronoa Zoro", "S"], ["Shanks", "S"], ["Kaido", "S"],
      ["Sanji", "A"], ["Trafalgar Law", "A"], ["Eustass Kid", "A"],
      ["Dracule Mihawk", "A"], ["Whitebeard", "A"], ["Blackbeard", "A"],
      ["Akainu", "A"], ["Aokiji", "A"], ["Kizaru", "A"], ["Fujitora", "A"],
      ["Silvers Rayleigh", "A"], ["Monkey D. Garp", "A"], ["Marco", "A"],
      ["Charlotte Katakuri", "A"], ["Yamato", "A"], ["Sabo", "A"],
      ["Nami", "B"], ["Usopp", "B"], ["Tony Tony Chopper", "B"],
      ["Nico Robin", "B"], ["Franky", "B"], ["Brook", "B"], ["Jinbe", "B"],
      ["Big Mom", "B"], ["Ryokugyu", "B"], ["Sengoku", "B"], ["King", "B"],
      ["Queen", "B"], ["Portgas D. Ace", "B"], ["Crocodile", "B"],
      ["Donquixote Doflamingo", "B"], ["Boa Hancock", "B"], ["Smoker", "B"],
      ["Tashigi", "B"], ["Buggy", "B"],
    ],
    faqs: [
      ["Does this rank the Straw Hats only?", "No. It covers the wider cast, including admirals, emperors and major antagonists. The maker can produce a Straw-Hats-only board."],
      ["How do you compare characters who never fought?", "Cautiously. The starter board uses shown feats first, statements second, and narrative role only as a tiebreaker."],
    ],
  },
  {
    slug: "naruto",
    name: "Naruto",
    term: "naruto tier list",
    category: "anime-manga",
    score: 5,
    about:
      "Naruto is Masashi Kishimoto's ninja manga. Strength comes from chakra reserves, bloodline limits, training and, at the top end, tailed-beast power.",
    angle:
      "The board covers the original series and Shippuden, and ranks characters at their shown peak rather than their first appearance.",
    aliases: ["tier list naruto", "naruto characters tier list"],
    roster: [
      ["Naruto Uzumaki", "S"], ["Sasuke Uchiha", "S"], ["Madara Uchiha", "S"],
      ["Hashirama Senju", "S"],
      ["Itachi Uchiha", "A"], ["Kakashi Hatake", "A"], ["Minato Namikaze", "A"],
      ["Tobirama Senju", "A"], ["Pain", "A"], ["Obito Uchiha", "A"],
      ["Might Guy", "A"], ["Gaara", "A"],
      ["Sakura Haruno", "B"], ["Jiraiya", "B"], ["Tsunade", "B"],
      ["Orochimaru", "B"], ["Shikamaru Nara", "B"], ["Rock Lee", "B"],
      ["Hinata Hyuga", "B"], ["Neji Hyuga", "B"], ["Kisame Hoshigaki", "B"],
      ["Deidara", "B"], ["Sasori", "B"], ["Hidan", "B"], ["Kakuzu", "B"],
      ["Konan", "B"], ["Nagato", "B"], ["Kabuto Yakushi", "B"],
      ["Danzo Shimura", "B"], ["Kaguya Otsutsuki", "B"],
    ],
    faqs: [
      ["Does this include Boruto characters?", "No. This board is for Naruto and Naruto Shippuden. Boruto-era scaling deserves its own page."],
      ["Why is Kaguya not S tier?", "She has overwhelming raw power but limited combat skill and is defeated by a specific seal. The board weights practical fight performance, not just power level."],
    ],
  },

  // ── Movies & TV ───────────────────────────────────────────────────────────
  {
    slug: "mcu-movies",
    contentUpdatedAt: "2026-10-28",
    name: "Marvel Cinematic Universe",
    term: "mcu movies tier list",
    category: "movies-tv",
    score: 4,
    about:
      "The MCU is Marvel Studios' connected film series. This board compares a selection of films from the Infinity Saga and Multiverse Saga. Television series and character power levels are outside its scope, and the selection is not a claim to include every current release.",
    angle:
      "The board rewards films that work on their own as well as inside the larger story. A film that only exists to set up the next one does not reach S tier.",
    aliases: ["marvel mcu movies tier list", "tier list mcu movies", "marvel movies tier list", "tier list mcu"],
    roster: [
      ["Avengers: Infinity War", "S"], ["Avengers: Endgame", "S"],
      ["Captain America: The Winter Soldier", "S"], ["Guardians of the Galaxy", "S"],
      ["Iron Man", "A"], ["The Avengers", "A"], ["Captain America: Civil War", "A"],
      ["Thor: Ragnarok", "A"], ["Black Panther", "A"], ["Spider-Man: Homecoming", "A"],
      ["Spider-Man: No Way Home", "A"], ["Guardians of the Galaxy Vol. 3", "A"],
      ["Deadpool & Wolverine", "A"],
      ["Iron Man 3", "B"], ["Doctor Strange", "B"], ["Guardians of the Galaxy Vol. 2", "B"],
      ["Ant-Man", "B"], ["Spider-Man: Far From Home", "B"], ["Shang-Chi", "B"],
      ["Doctor Strange in the Multiverse of Madness", "B"],
      ["Black Panther: Wakanda Forever", "B"], ["Captain America: Brave New World", "B"],
      ["Thunderbolts*", "B"],
      ["Thor", "C"], ["Captain America: The First Avenger", "C"],
      ["Avengers: Age of Ultron", "C"], ["Captain Marvel", "C"],
      ["Black Widow", "C"], ["Eternals", "C"], ["Thor: Love and Thunder", "C"],
      ["Ant-Man and the Wasp: Quantumania", "C"], ["The Marvels", "C"],
      ["Thor: The Dark World", "D"], ["The Incredible Hulk", "D"],
    ],
    faqs: [
      ["Are the TV shows included?", "No. Mixing films and series makes the board hard to compare. A separate MCU TV board is a better page."],
      ["Is this ranking objective?", "No. It is a dated editorial board. The vote panel exists because MCU rankings are famously personal."],
    ],
  },
  {
    slug: "horror-movies",
    name: "Horror Movies",
    term: "horror movies tier list",
    category: "movies-tv",
    score: 3,
    about:
      "This board ranks horror films across eras, from psychological horror to slashers and found footage.",
    angle:
      "The starter board rewards films that remain effective after the first watch: atmosphere, craft and influence, not just jump scares.",
    aliases: ["tier list horror movies", "horror movie tier list"],
    roster: [
      ["The Shining", "S"], ["Alien", "S"], ["The Thing", "S"], ["Hereditary", "S"],
      ["Psycho", "A"], ["Halloween", "A"], ["The Exorcist", "A"], ["Jaws", "A"],
      ["Get Out", "A"], ["The Witch", "A"], ["Midsommar", "A"],
      ["A Quiet Place", "A"], ["It Follows", "A"], ["The Conjuring", "A"],
      ["A Nightmare on Elm Street", "B"], ["Friday the 13th", "B"],
      ["Scream", "B"], ["The Texas Chain Saw Massacre", "B"], ["The Ring", "B"],
      ["Paranormal Activity", "B"], ["Sinister", "B"], ["The Babadook", "B"],
      ["Train to Busan", "B"],
      ["Annabelle", "C"], ["The Nun", "C"], ["Insidious", "C"],
      ["Final Destination", "C"],
    ],
    faqs: [
      ["Is this a scariest-movies list?", "Not exactly. Fear is personal; the board weights craft, influence and rewatch value as much as raw scare factor."],
      ["Why are some classics in B tier?", "Because influence and current effectiveness are different things. A film can be important and still feel dated."],
    ],
  },
  {
    slug: "christmas-movies",
    name: "Christmas Movies",
    term: "christmas movies tier list",
    category: "movies-tv",
    score: 2,
    about:
      "This board ranks Christmas films by rewatch value, holiday atmosphere and how well they hold up beyond December.",
    angle:
      "The starter board favours films that earn a yearly rewatch, not films that merely contain a Christmas tree.",
    aliases: ["tier list christmas movies", "christmas movie tier list"],
    roster: [
      ["Home Alone", "S"], ["Elf", "S"], ["It's a Wonderful Life", "S"], ["Die Hard", "S"],
      ["A Christmas Story", "A"], ["Miracle on 34th Street", "A"],
      ["The Muppet Christmas Carol", "A"], ["How the Grinch Stole Christmas", "A"],
      ["The Polar Express", "A"], ["Love Actually", "A"],
      ["Home Alone 2", "B"], ["Jingle All the Way", "B"], ["The Santa Clause", "B"],
      ["White Christmas", "B"], ["Holiday Inn", "B"], ["Arthur Christmas", "B"],
      ["Fred Claus", "C"], ["Deck the Halls", "C"], ["Christmas with the Kranks", "C"],
    ],
    faqs: [
      ["Is Die Hard a Christmas movie?", "It is on this board, which is the only ruling that matters here. The vote panel can disagree."],
      ["Why is Home Alone in S tier?", "Because it is rewatchable, quotable and still works for a new audience. That combination is rare in holiday films."],
    ],
  },

  // ── Music ─────────────────────────────────────────────────────────────────
  {
    slug: "kpop-girl-groups",
    name: "K-pop Girl Groups",
    term: "kpop girl groups tier list",
    category: "music",
    score: 3,
    about:
      "This board ranks K-pop girl groups by discography, performance identity and lasting influence rather than by a single comeback.",
    angle:
      "The starter board rewards groups with a coherent body of work and a recognisable sound, not just a strong debut single.",
    aliases: ["tier list kpop girl groups", "kpop girl group tier list"],
    roster: [
      ["BLACKPINK", "S"], ["TWICE", "S"], ["Girls' Generation", "S"], ["Red Velvet", "S"],
      ["NewJeans", "A"], ["aespa", "A"], ["IVE", "A"], ["LE SSERAFIM", "A"],
      ["(G)I-DLE", "A"], ["MAMAMOO", "A"], ["Wonder Girls", "A"], ["2NE1", "A"],
      ["ITZY", "B"], ["STAYC", "B"], ["NMIXX", "B"], ["ILLIT", "B"],
      ["BABYMONSTER", "B"], ["Dreamcatcher", "B"], ["Oh My Girl", "B"],
      ["GFRIEND", "B"], ["fromis_9", "B"], ["Kep1er", "B"], ["KATSEYE", "B"],
      ["tripleS", "B"], ["LOONA", "B"],
      ["Apink", "C"], ["AOA", "C"], ["EXID", "C"], ["miss A", "C"], ["f(x)", "C"],
    ],
    faqs: [
      ["Is this about vocals, chart success or influence?", "All three, with an emphasis on discography and identity. A group with one huge hit but no coherent body of work does not reach S tier."],
      ["Why are newer groups ranked so high?", "Because the board is dated and reflects current output, not nostalgia. The vote panel is where longevity can win."],
    ],
  },

  // ── Food & Drink ──────────────────────────────────────────────────────────
  {
    slug: "fast-food",
    name: "Fast Food Chains",
    term: "fast food tier list",
    category: "food-drink",
    score: 4,
    about:
      "This board ranks fast food chains by consistency, value and how well the core menu holds up across locations.",
    angle:
      "The starter board rewards chains that are reliable anywhere, not just at the one perfect location. Price and speed count alongside taste.",
    aliases: ["tier list fast food", "fast food chains tier list"],
    roster: [
      ["Chick-fil-A", "S"], ["In-N-Out", "S"], ["Raising Cane's", "S"],
      ["McDonald's", "A"], ["Wendy's", "A"], ["Taco Bell", "A"], ["Popeyes", "A"],
      ["Five Guys", "A"], ["Shake Shack", "A"], ["Chipotle", "A"],
      ["Jersey Mike's", "A"],
      ["Burger King", "B"], ["KFC", "B"], ["Subway", "B"], ["Domino's", "B"],
      ["Pizza Hut", "B"], ["Papa John's", "B"], ["Panera", "B"], ["Dunkin'", "B"],
      ["Starbucks", "B"], ["Sonic", "B"], ["Whataburger", "B"], ["Culver's", "B"],
      ["Wingstop", "B"], ["Jimmy John's", "B"],
      ["Arby's", "C"], ["Jack in the Box", "C"], ["Carl's Jr.", "C"],
      ["Little Caesars", "C"], ["Dairy Queen", "C"],
    ],
    faqs: [
      ["Is this ranking healthy food?", "No. It ranks fast food on its own terms: taste, consistency, value and speed. A health ranking would produce a different board."],
      ["Why is a cheap chain above a premium one?", "Because consistency and value are part of the criteria. A premium burger that is great once and mediocre the next time does not earn S tier."],
    ],
  },
  {
    slug: "pizza-toppings",
    name: "Pizza Toppings",
    term: "pizza toppings tier list",
    category: "food-drink",
    score: 2,
    about:
      "This board ranks pizza toppings by how well they work on a normal cheese-and-tomato base, not on a specialty pie designed around them.",
    angle:
      "The starter board rewards balance: salt, acidity, texture and how the topping behaves after baking.",
    aliases: ["tier list pizza toppings", "pizza topping tier list"],
    roster: [
      ["Pepperoni", "S"], ["Mushroom", "S"], ["Sausage", "S"],
      ["Cheese", "A"], ["Bacon", "A"], ["Onion", "A"], ["Bell Pepper", "A"],
      ["Black Olive", "A"], ["Jalapeño", "A"],
      ["Ham", "B"], ["Pineapple", "B"], ["Spinach", "B"], ["Chicken", "B"],
      ["Tomato", "B"], ["Basil", "B"], ["Garlic", "B"],
      ["Anchovy", "C"], ["Artichoke", "C"], ["Feta", "C"],
      ["Cheddar", "C"], ["BBQ Chicken", "C"],
    ],
    faqs: [
      ["Is pineapple allowed?", "It is on the board, in B tier. The vote panel is where this argument belongs."],
      ["Why is cheese listed as a topping?", "Because extra cheese changes the balance of a pizza the same way any other topping does. It is a valid choice, not a default."],
    ],
  },

  // ── Sports ────────────────────────────────────────────────────────────────
  {
    slug: "nba-legends",
    name: "NBA Legends",
    term: "nba legends tier list",
    category: "sports",
    score: 2,
    about:
      "This board ranks NBA legends across eras, weighing peak performance, longevity, accolades and playoff impact.",
    angle:
      "The starter board does not adjust for era perfectly — that is impossible — but it refuses to rank purely by ring count.",
    aliases: ["tier list nba legends", "nba players tier list"],
    roster: [
      ["Michael Jordan", "S"], ["LeBron James", "S"], ["Kareem Abdul-Jabbar", "S"],
      ["Magic Johnson", "A"], ["Larry Bird", "A"], ["Bill Russell", "A"],
      ["Wilt Chamberlain", "A"], ["Shaquille O'Neal", "A"], ["Tim Duncan", "A"],
      ["Kobe Bryant", "A"], ["Stephen Curry", "A"],
      ["Hakeem Olajuwon", "B"], ["Oscar Robertson", "B"], ["Kevin Durant", "B"],
      ["Giannis Antetokounmpo", "B"], ["Nikola Jokic", "B"], ["Jerry West", "B"],
      ["Julius Erving", "B"], ["Moses Malone", "B"], ["Karl Malone", "B"],
      ["Dirk Nowitzki", "B"],
      ["Charles Barkley", "C"], ["Allen Iverson", "C"], ["Dwyane Wade", "C"],
      ["Scottie Pippen", "C"], ["Isiah Thomas", "C"], ["Steve Nash", "C"],
      ["Chris Paul", "C"],
    ],
    faqs: [
      ["How do you compare eras?", "Imperfectly. The board uses peak dominance, longevity and playoff impact, and states that era adjustment is a judgment call rather than a formula."],
      ["Why is ring count not the main criterion?", "Because Robert Horry has more rings than Charles Barkley. Rings are a team achievement; the board tries to rank individual impact."],
    ],
  },

  // ── Tech ──────────────────────────────────────────────────────────────────
  {
    slug: "ai-coding-tools",
    name: "AI Coding Tools",
    term: "ai coding tools tier list",
    category: "tech",
    score: 3,
    about:
      "This board ranks AI coding tools by day-to-day usefulness: codebase understanding, edit quality, terminal workflow and how much supervision they need.",
    angle:
      "The starter board rewards tools that work inside an existing repository, not tools that only generate a demo from a blank page.",
    aliases: ["tier list ai coding tools", "ai code editor tier list"],
    roster: [
      ["Claude Code", "S"], ["Cursor", "S"], ["GitHub Copilot", "S"],
      ["Codex", "A"], ["Windsurf", "A"], ["Cline", "A"], ["Zed", "A"],
      ["Aider", "A"],
      ["Continue", "B"], ["Replit Agent", "B"], ["Bolt", "B"],
      ["Lovable", "B"], ["v0", "B"],
      ["Tabnine", "C"], ["Amazon Q Developer", "C"], ["Gemini Code Assist", "C"],
    ],
    faqs: [
      ["Is this a benchmark ranking?", "No. Benchmarks measure tasks, not daily workflow. The board weights repository understanding and edit reliability, which are harder to benchmark."],
      ["Why are some browser builders ranked lower?", "Because they are excellent at starting a project and weaker at maintaining an existing one. The criteria favour maintenance."],
    ],
  },
  {
    slug: "programming-languages",
    name: "Programming Languages",
    term: "programming languages tier list",
    category: "tech",
    score: 2,
    about:
      "This board ranks programming languages by general usefulness, ecosystem health and how well they fit modern production work.",
    angle:
      "The starter board is deliberately general. A language that is perfect for one domain but painful everywhere else does not reach S tier.",
    aliases: ["tier list programming languages", "coding languages tier list"],
    roster: [
      ["Python", "S"], ["TypeScript", "S"], ["JavaScript", "S"],
      ["Rust", "A"], ["Go", "A"], ["Java", "A"], ["C# (C Sharp)", "A"], ["SQL", "A"],
      ["C++ (C Plus Plus)", "B"], ["Kotlin", "B"], ["Swift", "B"], ["Ruby", "B"],
      ["PHP", "B"], ["Dart", "B"], ["Elixir", "B"],
      ["Scala", "C"], ["R", "C"], ["Haskell", "C"], ["Bash", "C"], ["Perl", "C"],
    ],
    faqs: [
      ["Is this about salary or enjoyment?", "Neither, directly. It ranks general production usefulness and ecosystem health. A salary board or a fun board would look different."],
      ["Why is JavaScript in S tier despite its flaws?", "Because reach matters. It runs everywhere, has the largest ecosystem and is unavoidable for web work. The board rewards usefulness, not elegance."],
    ],
  },

  // ── Internet & Memes ──────────────────────────────────────────────────────
  {
    slug: "internet-memes",
    name: "Internet Memes",
    term: "internet memes tier list",
    category: "internet",
    score: 2,
    about:
      "This board ranks internet memes by staying power, format flexibility and how quickly they became recognisable.",
    angle:
      "The starter board rewards memes that survived their own hype. A format that was everywhere for two weeks and then vanished sits below one that keeps returning.",
    aliases: ["tier list internet memes", "popular memes tier list"],
    roster: [
      ["Doge", "S"], ["Trollface", "S"], ["Pepe", "S"], ["Rickroll", "S"],
      ["Grumpy Cat", "A"], ["Distracted Boyfriend", "A"],
      ["Woman Yelling at Cat", "A"], ["Drake Hotline Bling", "A"],
      ["Among Us", "A"], ["Skibidi Toilet", "A"], ["Gigachad", "A"],
      ["This Is Fine", "A"],
      ["Wojak", "B"], ["Cheems", "B"], ["Stonks", "B"], ["Harambe", "B"],
      ["Nyan Cat", "B"], ["Loss", "B"], ["Italian Brainrot", "B"],
      ["Sigma", "B"], ["Rizz", "B"], ["Ohio", "B"],
      ["Gyatt", "C"], ["Brainrot", "C"], ["Bernie Mittens", "C"],
    ],
    faqs: [
      ["Is this a serious ranking?", "No. It is deliberately unserious. The criteria are staying power and format flexibility, not cultural importance."],
      ["Why is an old meme still S tier?", "Because people still recognise and reuse it. Longevity is the main thing the board rewards."],
    ],
  },
  ...EXPANSION_KEYWORDS,
  ...EXPANSION2_KEYWORDS,
  ...EXPANSION3_KEYWORDS,
  ...EXPANSION4_KEYWORDS,
  ...EXPANSION5_KEYWORDS,
  ...EXPANSION6_KEYWORDS,
  ...EXPANSION7_KEYWORDS,
  ...EXPANSION8_KEYWORDS,
  ...EXPANSION9_KEYWORDS,
  ...EXPANSION10_KEYWORDS,
  ...EXPANSION11_KEYWORDS,
  ...EXPANSION12_KEYWORDS,
  ...EXPANSION13_KEYWORDS,
  ...EXPANSION14_KEYWORDS,
  ...EXPANSION15_KEYWORDS,
  ...EXPANSION16_KEYWORDS,
  ...EXPANSION17_KEYWORDS,
  ...EXPANSION18_KEYWORDS,
  ...EXPANSION19_KEYWORDS,
  ...EXPANSION20_KEYWORDS,
  ...EXPANSION21_KEYWORDS,
  ...EXPANSION22_KEYWORDS,
  ...EXPANSION23_KEYWORDS,
  ...EXPANSION24_KEYWORDS,
];

export const KEYWORD_BY_SLUG = new Map(KEYWORDS.map((keyword) => [keyword.slug, keyword]));

export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((category) => [category.slug, category]));

// Every alias maps to exactly one curated page. The ingest endpoint uses this to
// fold "tier list genshin" and "genshin tier list" into one row instead of
// creating duplicates that compete with each other.
export const ALIAS_TO_SLUG = (() => {
  const map = new Map();
  for (const keyword of KEYWORDS) {
    for (const term of [keyword.term, ...(keyword.aliases || [])]) {
      map.set(canonicalTerm(term), keyword.slug);
    }
  }
  for (const [term, slug] of Object.entries(QUERY_ALIASES)) {
    if (KEYWORD_BY_SLUG.has(slug) && !map.has(canonicalTerm(term))) map.set(canonicalTerm(term), slug);
  }
  return map;
})();

export function keywordBySlug(slug) {
  return KEYWORD_BY_SLUG.get(slug) || null;
}

export function rosterOf(keyword) {
  return (keyword?.roster || []).map((entry) => {
    if (Array.isArray(entry)) return { name: entry[0], starter: entry[1] || null };
    if (entry && typeof entry === "object") {
      return {
        name: String(entry.name || ""),
        starter: entry.starter || null,
        type: entry.type || "",
        role: entry.role || "",
        detail: entry.detail || "",
        unlock: entry.unlock || "",
        image: entry.image || "",
      };
    }
    return { name: String(entry), starter: null };
  });
}

const TOPIC_STOP = new Set([
  "tier", "list", "lists", "the", "and", "for", "with", "from", "that", "this",
  "best", "top", "free", "maker", "items", "item", "guide", "game", "games",
]);

// Shared words in the name, slug and aliases. "pokemon" on a PokéBonk alias
// should surface Pokémon boards, not whichever gaming page was written first.
function topicTokens(keyword) {
  const blob = [keyword.slug, keyword.name, keyword.term, keyword.collection, ...(keyword.aliases || [])]
    .filter(Boolean)
    .join(" ");
  const tokens = new Set();
  for (const raw of blob.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/)) {
    if (raw.length < 4 || TOPIC_STOP.has(raw)) continue;
    tokens.add(raw);
  }
  return tokens;
}

export function topicOverlap(left, right) {
  if (left.collection && left.collection === right.collection) return 100;
  const theirs = topicTokens(right);
  let shared = 0;
  for (const token of topicTokens(left)) if (theirs.has(token)) shared += 1;
  return shared;
}

export function relatedKeywords(keyword, limit = 8) {
  return KEYWORDS
    .map((candidate, index) => ({ candidate, index }))
    .filter((row) => row.candidate.slug !== keyword.slug)
    .sort((left, right) => {
      const overlap = topicOverlap(keyword, right.candidate) - topicOverlap(keyword, left.candidate);
      if (overlap) return overlap;
      const category = (right.candidate.category === keyword.category) - (left.candidate.category === keyword.category);
      if (category) return category;
      return left.index - right.index;
    })
    .slice(0, limit)
    .map((row) => row.candidate);
}

export { normaliseTerm, slugFromTerm, displayNameFromTerm };
