// Second expansion: high-volume game clusters from the 2026-10-26/27 Trends
// exports. Each board has a real, named roster; variants live as aliases on the
// same page rather than as thin duplicate URLs.

export const EXPANSION2_KEYWORDS = [
  {
    slug: "apex-legends",
    name: "Apex Legends",
    term: "apex legends tier list",
    category: "gaming",
    score: 47,
    about:
      "Apex Legends is a squad-based battle royale built around legend abilities, movement and gunplay. A legend's value depends on the map, the team composition and the player's comfort with the kit.",
    angle:
      "This board weighs team utility and escape tools over raw damage. A legend that can reset a fight or open a rotation ranks above one that only works when the team is already ahead.",
    aliases: ["apex tier list", "apex legends characters tier list", "tier list apex legends"],
    roster: [
      ["Wraith", "S"], ["Bangalore", "S"], ["Lifeline", "S"], ["Pathfinder", "A"],
      ["Gibraltar", "A"], ["Caustic", "A"], ["Octane", "A"], ["Wattson", "A"],
      ["Crypto", "A"], ["Revenant", "B"], ["Loba", "A"], ["Rampart", "B"],
      ["Horizon", "S"], ["Fuse", "B"], ["Valkyrie", "A"], ["Seer", "A"],
      ["Ash", "B"], ["Mad Maggie", "B"], ["Newcastle", "A"], ["Vantage", "B"],
      ["Catalyst", "A"], ["Ballistic", "B"], ["Conduit", "A"], ["Alter", "B"],
    ],
    faqs: [
      ["Is this a tier list for ranked or competitive play?", "Ranked, with a bias toward teams that communicate. A coordinated three-stack can make several B-tier legends look stronger; a solo queue player should weight escape tools more heavily."],
      ["Why is Wraith still S tier?", "Because her portal and phase give a team two ways to reset a bad fight. Raw damage is not the criterion; the ability to survive and reposition is."],
    ],
  },
  {
    slug: "fgo",
    name: "Fate/Grand Order",
    term: "fgo tier list",
    category: "gaming",
    score: 45,
    about:
      "Fate/Grand Order is a turn-based RPG built around Servants, class advantage, Noble Phantasms and a stamina-based farming loop.",
    angle:
      "The board rewards Servants that make farming faster or solve challenge quests without a specific support. A Servant that only works with one premium support sits below a self-sufficient one.",
    aliases: ["fate grand order tier list", "fate go tier list", "tier list fgo"],
    roster: [
      ["Morgan", "S"], ["Artoria Caster", "S"], ["Koyanskaya of Light", "S"],
      ["Oberon", "S"], ["Castoria", "S"], ["Merlin", "A"], ["Skadi", "A"],
      ["Arjuna Alter", "A"], ["Gilgamesh", "A"], ["Ishtar", "A"],
      ["Space Ishtar", "A"], ["Muramasa", "A"], ["Melusine", "A"],
      ["Kama", "A"], ["Summer Ibuki", "A"], ["Tezcatlipoca", "A"],
      ["Draco", "B"], ["Tiamat", "B"], ["Aesc", "B"], ["Mash Kyrielight", "B"],
    ],
    faqs: [
      ["Does this rank farming or challenge quests?", "Both, with a bias toward farming because most playtime is spent there. A Servant that is only strong in a single challenge quest can still be useful; the board just does not put it in S for that reason alone."],
      ["Why are supports ranked alongside damage dealers?", "Because FGO's damage ceiling depends on support. A support that enables multiple farming setups is as valuable as a damage dealer that clears one node."],
    ],
  },
  {
    slug: "blue-archive",
    name: "Blue Archive",
    term: "blue archive tier list",
    category: "gaming",
    score: 43,
    about:
      "Blue Archive is a tactical RPG where students fill striker and special slots, and team value depends on terrain, armour type and raid boss mechanics.",
    angle:
      "The board ranks students by how often they solve a raid or event without a perfect roster. A specialist with one strong boss is useful; a student who fits every lineup is S.",
    aliases: ["blue archive characters tier list", "tier list blue archive", "bluearchive tier list"],
    roster: [
      ["Mika", "S"], ["Shiroko", "S"], ["Hoshino", "S"], ["Aru", "A"],
      ["Mutsuki", "A"], ["Kayoko", "A"], ["Haruna", "A"], ["Iori", "A"],
      ["Hina", "A"], ["Atsuko", "A"], ["Azusa", "A"], ["Koharu", "A"],
      ["Yuuka", "B"], ["Noa", "B"], ["Aris", "B"], ["Yuzu", "B"],
      ["Midori", "B"], ["Momoi", "B"], ["Serina", "B"], ["Hibiki", "B"],
      ["Saki", "B"], ["Miyako", "B"],
    ],
    faqs: [
      ["Is this a PvP or raid tier list?", "Raid and event content, where most account progression happens. PvP has a different speed and range meta, so a separate board is more useful than one compromised list."],
      ["Why is Mika in S tier?", "Because she fits multiple raid bosses and does not need a narrow support package to work. That flexibility is the board's main criterion."],
    ],
  },
  {
    slug: "azur-lane",
    contentUpdatedAt: "2026-10-28",
    name: "Azur Lane",
    term: "azur lane tier list",
    category: "gaming",
    score: 41,
    about:
      "Azur Lane is a side-scrolling naval shooter with shipgirl fleets, equipment loadouts and faction synergies. A ship's value depends on its slot, its barrage and the current event mechanics.",
    angle:
      "The board rewards ships that work in a mob fleet and a boss fleet without rebuilding the whole dock. A ship that only shines in one faction synergy sits below a flexible one.",
    aliases: ["azur lane ships tier list", "tier list azur lane", "al tier list", "azur lane community tier list", "azur lane tier", "azur lane"],
    roster: [
      ["New Jersey", "S"], ["Shinano", "S"], ["Musashi", "S"], ["Vanguard", "S"],
      ["Ulrich von Hutten", "A"], ["Bismarck Zwei", "A"], ["Friedrich der Große", "A"],
      ["Ägir", "A"], ["Hakuryuu", "A"], ["Implacable", "A"], ["Unzen", "A"],
      ["Kearsarge", "A"], ["Anchorage", "A"], ["Helena", "A"], ["Plymouth", "A"],
      ["Cheshire", "B"], ["Z23", "B"],
    ],
    faqs: [
      ["Why are so many ships in A tier?", "Because the top of Azur Lane is broad: several ships clear the same content with different fleets. A-tier means recommended, not interchangeable with S."],
      ["Does this include equipment?", "No. Equipment changes a ship's output enough that it deserves its own board. This page ranks the hull and its built-in kit."],
      ["Is this the Azur Lane English Community Tier List?", "No. This is an independent tier-list.org board with its own editorial starting order and reader votes. It is not affiliated with the English Community Tier List, and the votes here should not be presented as that project's ratings."],
    ],
  },
  {
    slug: "cookie-run-kingdom",
    name: "Cookie Run: Kingdom",
    term: "cookie run kingdom tier list",
    category: "gaming",
    score: 42,
    about:
      "Cookie Run: Kingdom is a team-building RPG with cookies, toppings, treasures and a constantly rotating meta across PvE, PvP and guild content.",
    angle:
      "The board values cookies that work in more than one mode. A cookie that only wins one Arena season sits below one that also clears story and guild bosses.",
    aliases: ["crk tier list", "cookie run kingdom characters tier list", "tier list crk"],
    roster: [
      ["Pure Vanilla Cookie", "S"], ["Hollyberry Cookie", "S"],
      ["Dark Cacao Cookie", "S"], ["Golden Cheese Cookie", "S"],
      ["White Lily Cookie", "S"], ["Black Pearl Cookie", "A"],
      ["Sea Fairy Cookie", "A"], ["Moonlight Cookie", "A"],
      ["Frost Queen Cookie", "A"], ["Sherbet Cookie", "A"],
      ["Espresso Cookie", "A"], ["Madeleine Cookie", "A"],
      ["Tea Knight Cookie", "A"], ["Cotton Cookie", "A"],
      ["Pumpkin Pie Cookie", "B"], ["Parfait Cookie", "B"],
      ["Cream Puff Cookie", "B"], ["Eclair Cookie", "B"],
      ["Financier Cookie", "B"], ["Wildberry Cookie", "B"],
    ],
    faqs: [
      ["Does this rank cookies for Arena or story?", "Both, with Arena weighted slightly higher because that is where most players notice a difference. A story-only cookie can still be A if it also contributes to guild content."],
      ["Why are ancient cookies all S tier?", "They have broad kits that survive multiple meta shifts. The board is not saying they are equal; it is saying they are all safe investments under the stated criterion."],
    ],
  },
  {
    slug: "helldivers-2",
    name: "Helldivers 2",
    term: "helldivers 2 tier list",
    category: "gaming",
    score: 46,
    about:
      "Helldivers 2 is a co-op third-person shooter where stratagems, support weapons and squad coordination matter more than a single loadout.",
    angle:
      "The board ranks tools by how reliably they solve a patrol, a breach or a heavy unit without requiring a specific teammate. A niche weapon with one use sits below a flexible one.",
    aliases: ["helldivers 2 weapons tier list", "helldivers tier list", "tier list helldivers 2"],
    roster: [
      ["Eagle 500kg Bomb", "S"], ["Orbital Laser", "S"], ["Eagle Airstrike", "S"],
      ["Railgun", "S"], ["Autocannon", "A"], ["Recoilless Rifle", "A"],
      ["Spear", "A"], ["Quasar Cannon", "A"], ["Laser Cannon", "A"],
      ["Arc Thrower", "A"], ["Flamethrower", "A"], ["Shield Generator Pack", "A"],
      ["Supply Pack", "A"], ["Jump Pack", "A"], ["Grenade Launcher", "B"],
      ["Machine Gun", "B"], ["Anti-Materiel Rifle", "B"], ["Stalwart", "B"],
    ],
    faqs: [
      ["Is this a solo or squad tier list?", "Squad. A tool that requires a teammate to cover reloads can still be S in a coordinated group, but it drops a row in random matchmaking."],
      ["Why is the Railgun S tier?", "Because it answers a common problem — armored units at range — without a backpack slot. That efficiency is the board's definition of S."],
    ],
  },
  {
    slug: "honkai-impact-3rd",
    name: "Honkai Impact 3rd",
    term: "honkai impact 3rd tier list",
    category: "gaming",
    score: 35,
    about:
      "Honkai Impact 3rd is an action RPG with battlesuits, stigmatas, weapons and a scoring system that rewards specific team rotations.",
    angle:
      "The board ranks battlesuits by how often they are the best answer in their weather and role, not by raw damage in a vacuum. A suit that needs a full signature set sits below one that works with a budget build.",
    aliases: ["hi3 tier list", "honkai impact tier list", "tier list honkai impact"],
    roster: [
      ["Herrscher of Finality", "S"], ["Herrscher of Origin", "S"],
      ["Herrscher of Truth", "S"], ["Herrscher of Sentience", "S"],
      ["Herrscher of Thunder", "A"], ["Herrscher of Flamescion", "A"],
      ["Silver Wing", "A"], ["Palatinus Equinox", "A"], ["Starchasm Nyx", "A"],
      ["Fallen Rosemary", "A"], ["Azure Empyrea", "A"], ["Reverist Calico", "A"],
      ["Terminal Aide", "B"], ["Chrono Navi", "B"], ["Jade Knight", "B"],
      ["Void Drifter", "B"], ["Crimson Impulse", "C"], ["Valkyrie Ranger", "C"],
    ],
    faqs: [
      ["Does this rank battlesuits for Memorial Arena or Abyss?", "Both, with Abyss weighted higher because it is the main recurring scoring mode. A suit that is only strong in one boss can still be A."],
      ["Why are older suits ranked low?", "Because the board assumes current endgame weather and full team options. An older suit can still clear story content; it is not the best answer under this criterion."],
    ],
  },
  {
    slug: "limbus-company",
    name: "Limbus Company",
    term: "limbus company tier list",
    category: "gaming",
    score: 34,
    about:
      "Limbus Company is a turn-based RPG built around Identities, E.G.O, status effects and a combat system that rewards clash planning over raw stats.",
    angle:
      "The board ranks Identities by how well they function without a perfect team and how many status archetypes they enable. A high-roll Identity with one niche team sits below a reliable generalist.",
    aliases: ["limbus tier list", "limbus company identities tier list", "tier list limbus company"],
    roster: [
      ["Yi Sang", "S"], ["Faust", "S"], ["Don Quixote", "S"], ["Ryoshu", "S"],
      ["Meursault", "A"], ["Hong Lu", "A"], ["Heathcliff", "A"],
      ["Ishmael", "A"], ["Rodion", "A"], ["Sinclair", "A"], ["Outis", "A"],
      ["Gregor", "A"],
    ],
    faqs: [
      ["Is this a tier list for Identities or Sinners?", "Sinners. Each Sinner has multiple Identities, and the best Identity changes the ranking. This board is a starting point for which Sinner to invest in first."],
      ["Why only twelve entries?", "Because the game has twelve Sinners. The roster is complete at the character level; a separate Identity-level board can go deeper once the next banner is released."],
    ],
  },
  {
    slug: "marvel-snap",
    name: "Marvel Snap",
    term: "marvel snap tier list",
    category: "gaming",
    score: 38,
    about:
      "Marvel Snap is a fast two-lane card game where energy, priority and location effects decide most matches. A card's value depends on the deck and the current meta.",
    angle:
      "The board rewards cards that fit multiple shells or force the opponent to answer them. A card that only works in one combo deck sits below a flexible staple.",
    aliases: ["marvel snap cards tier list", "snap tier list", "tier list marvel snap"],
    roster: [
      ["Alioth", "S"], ["Loki", "S"], ["Arishem", "S"], ["Thanos", "S"],
      ["Galactus", "A"], ["Hela", "A"], ["Iron Man", "A"], ["Wong", "A"],
      ["Odin", "A"], ["Silver Surfer", "A"], ["Zabu", "A"], ["Sera", "A"],
      ["Darkhawk", "A"], ["Devil Dinosaur", "A"], ["Collector", "B"],
      ["Morbius", "B"], ["Apocalypse", "B"], ["Dracula", "B"],
    ],
    faqs: [
      ["Does this rank cards by win rate?", "No. Win rate depends on the deck and the rank. The board ranks flexibility and how often a card forces a response across multiple shells."],
      ["Why is Alioth in S tier?", "Because it changes how the opponent can play the final turn. A card that constrains the opponent's choices is valuable even when its raw stats are not impressive."],
    ],
  },
  {
    slug: "mobile-legends",
    name: "Mobile Legends: Bang Bang",
    term: "mobile legends tier list",
    category: "gaming",
    score: 40,
    about:
      "Mobile Legends: Bang Bang is a five-on-five mobile MOBA with lanes, roles, emblems and a fast match pace.",
    angle:
      "The board ranks heroes by draft flexibility and solo-queue impact. A hero that needs a coordinated team sits below one that can create its own advantage.",
    aliases: ["mlbb tier list", "mobile legends heroes tier list", "tier list mlbb"],
    roster: [
      ["Ling", "S"], ["Fanny", "S"], ["Lancelot", "S"], ["Gusion", "S"],
      ["Hayabusa", "A"], ["Chou", "A"], ["Selena", "A"], ["Kagura", "A"],
      ["Valentina", "A"], ["Yve", "A"], ["Pharsa", "A"], ["Xavier", "A"],
      ["Faramis", "A"], ["Mathilda", "A"], ["Estes", "A"], ["Angela", "A"],
      ["Tigreal", "A"], ["Khufra", "A"], ["Atlas", "A"], ["Edith", "B"],
      ["Fredrinn", "B"], ["Gloo", "B"],
    ],
    faqs: [
      ["Is this a solo-queue or five-man tier list?", "Solo queue, with a bias toward heroes that can create their own lead. A five-man board would move several supports and tank initiators up."],
      ["Why are assassins at the top?", "Because the current solo-queue pace rewards early picks and snowballing. A coordinated team can answer them more easily, which is why the criterion is stated."],
    ],
  },
  {
    slug: "blox-fruits",
    name: "Blox Fruits",
    term: "blox fruits tier list",
    category: "gaming",
    score: 44,
    about:
      "Blox Fruits is a Roblox adventure game built around Devil Fruits, fighting styles, guns and sea-based progression.",
    angle:
      "The board ranks fruits by grinding speed, boss damage and PvP utility together. A fruit that is only good in one activity sits below one that covers the whole progression.",
    aliases: ["blox fruit tier list", "blox fruits fruits tier list", "tier list blox fruits"],
    roster: [
      ["Kitsune", "S"], ["Dragon", "S"], ["Leopard", "S"], ["Dough", "S"],
      ["Venom", "A"], ["Shadow", "A"], ["Control", "A"], ["Portal", "A"],
      ["Buddha", "A"], ["Mammoth", "A"], ["T-Rex", "A"], ["Gas", "A"],
      ["Spirit", "A"], ["Phoenix", "B"], ["Rumble", "B"], ["Magma", "B"],
      ["Ice", "B"], ["Light", "B"], ["Dark", "B"], ["Rubber", "B"],
    ],
    faqs: [
      ["Is this a grinding or PvP tier list?", "Both. The board weighs grinding speed first because most playtime is progression, then boss damage and PvP utility. A PvP-only fruit can still be A if it is dominant in that mode."],
      ["Why is Kitsune S tier?", "Because it covers movement, damage and farming without needing a second fruit. That breadth is the board's main criterion."],
    ],
  },
  {
    slug: "anime-adventures",
    name: "Anime Adventures",
    term: "anime adventures tier list",
    category: "gaming",
    score: 48,
    about:
      "Anime Adventures is a Roblox tower-defense game where anime-inspired units are placed along a path to clear waves and bosses.",
    angle:
      "The board ranks units by damage per cost, placement flexibility and usefulness in the current raid or story map. A unit that only works in one mode sits below a generalist.",
    aliases: ["anime adventure tier list", "anime adventures units tier list", "tier list anime adventures"],
    roster: [
      ["Yamato", "S"], ["Shanks", "S"], ["Blackbeard", "S"], ["Whitebeard", "S"],
      ["Luffy", "A"], ["Zoro", "A"], ["Sanji", "A"], ["Law", "A"],
      ["Ace", "A"], ["Sabo", "A"], ["Mihawk", "A"], ["Crocodile", "A"],
      ["Doflamingo", "A"], ["Big Mom", "A"], ["Kaido", "A"], ["Rayleigh", "B"],
      ["Garp", "B"], ["Aokiji", "B"],
    ],
    faqs: [
      ["Is this a tier list for story or infinite mode?", "Story and raid first, because that is where most progression happens. Infinite-mode specialists can move up in a separate board."],
      ["Why are the top units all S tier?", "Because they clear multiple maps without a narrow support setup. The board separates them from units that are strong only on one map."],
    ],
  },
  {
    slug: "anime-vanguards",
    name: "Anime Vanguards",
    term: "anime vanguards tier list",
    category: "gaming",
    score: 47,
    about:
      "Anime Vanguards is a Roblox tower-defense game with anime-inspired units, upgrades and wave-based maps.",
    angle:
      "The board ranks units by early-game carry, late-wave scaling and how much support they need. A unit that only becomes strong after a full team is built sits below one that works from the first wave.",
    aliases: ["anime vanguard tier list", "anime vanguards units tier list", "tier list anime vanguards"],
    roster: [
      ["Sukuna", "S"], ["Gojo", "S"], ["Naruto", "S"], ["Ichigo", "S"],
      ["Luffy", "A"], ["Zoro", "A"], ["Goku", "A"], ["Vegeta", "A"],
      ["Tanjiro", "A"], ["Nezuko", "A"], ["Levi", "A"], ["Eren", "A"],
      ["Kirito", "A"], ["Asuna", "A"], ["Meliodas", "A"], ["Escano", "B"],
      ["Asta", "B"], ["Yuji", "B"],
    ],
    faqs: [
      ["Does this rank units by DPS or cost efficiency?", "Cost efficiency first, then late-wave scaling. A unit that costs too much to place early can still be S if it carries the late waves, but it needs a note."],
      ["Why are anime crossover units at the top?", "Because they tend to have broader kits and higher scaling than the baseline roster. The board is editorial; the vote panel is where readers can disagree."],
    ],
  },
];
