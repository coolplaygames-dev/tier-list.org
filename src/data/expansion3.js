// Console and PC pages added from the 2026-10-27 curation pass. Every roster is
// a real, named list for that subject; the tiers are an editorial starting point
// and are editable in the maker. Patch-dependent games state the assumption in
// `angle` rather than pretending the board is official.

export const EXPANSION3_KEYWORDS = [
  {
    slug: "valorant",
    name: "Valorant",
    term: "valorant tier list",
    category: "gaming",
    score: 46,
    about:
      "Valorant is a 5v5 tactical shooter where each agent brings a small kit of smokes, flashes, recon or healing. A pick is only as good as the team that uses it.",
    angle:
      "This board weighs solo-queue impact and utility that does not need a five-stack to work. An agent that only enables a set play sits below one that changes every round.",
    aliases: ["tier list valorant", "valorant agents tier list", "valorant agent tier list"],
    roster: [
      ["Jett", "S"], ["Raze", "S"], ["Sova", "S"], ["Omen", "S"],
      ["Viper", "A"], ["Cypher", "A"], ["Killjoy", "A"], ["Fade", "A"],
      ["Chamber", "A"], ["Neon", "A"], ["Skye", "A"], ["KAY/O", "A"],
      ["Astra", "A"], ["Clove", "A"], ["Iso", "A"], ["Tejo", "A"],
      ["Sage", "B"], ["Reyna", "B"], ["Yoru", "B"], ["Breach", "B"],
      ["Brimstone", "B"], ["Phoenix", "B"], ["Waylay", "B"], ["Vyse", "B"],
    ],
    faqs: [
      ["Is this a pro-play tier list?", "No. It is a ranked ladder board. Pro play values utility trades and set executes; ranked rewards agents that can create their own opening or reset a lost round."],
      ["Why is Reyna only B tier?", "Because her kit depends on winning the first duel. When the team is behind she has fewer tools than a controller or initiator, which makes her a narrow pick rather than a bad one."],
    ],
  },
  {
    slug: "minecraft",
    name: "Minecraft",
    term: "minecraft tier list",
    category: "gaming",
    score: 34,
    about:
      "Minecraft's mobs range from harmless ambient creatures to the Warden, a blind underground threat that can end a run in seconds. This board ranks the hostile and neutral mobs a survival player actually plans around.",
    angle:
      "The ranking weighs danger in normal survival plus what the mob drops. A mob that is lethal once but drops nothing useful sits below one that shapes how you build a base.",
    aliases: ["tier list minecraft", "minecraft mob tier list", "minecraft mobs tier list"],
    roster: [
      ["Warden", "S"], ["Ender Dragon", "S"], ["Wither", "S"], ["Iron Golem", "S"],
      ["Elder Guardian", "A"], ["Ravager", "A"], ["Enderman", "A"], ["Piglin Brute", "A"],
      ["Blaze", "A"], ["Wither Skeleton", "A"], ["Ghast", "A"], ["Shulker", "A"],
      ["Guardian", "B"], ["Hoglin", "B"], ["Evoker", "B"], ["Vindicator", "B"],
      ["Creeper", "B"], ["Witch", "B"], ["Skeleton", "B"], ["Zombie", "B"],
    ],
    faqs: [
      ["Does this include passive mobs?", "No. Cows, pigs and sheep are resources, not threats. A separate farming board would rank them by yield."],
      ["Why is the Warden above the Ender Dragon?", "Because most players meet the Warden by accident, underground, with no preparation. The dragon is a planned boss fight; the Warden is a survival check you can stumble into."],
    ],
  },
  {
    slug: "risk-of-rain-2",
    name: "Risk of Rain 2",
    term: "risk of rain 2 tier list",
    category: "gaming",
    score: 30,
    about:
      "Risk of Rain 2 is a third-person roguelike where survivors, items and time pressure decide a run. A survivor that scales badly with items can still be strong early; one that scales well can carry a long run.",
    angle:
      "This board weighs consistency across a full run, not the first two stages. Survivors that need a specific item to function sit below ones that can work with whatever the run gives them.",
    aliases: ["tier list risk of rain 2", "ror2 survivor tier list", "risk of rain 2 survivors tier list"],
    roster: [
      ["Loader", "S"], ["Railgunner", "S"], ["Void Fiend", "S"], ["Engineer", "A"],
      ["Artificer", "A"], ["Mercenary", "A"], ["Huntress", "A"], ["REX", "A"],
      ["Acrid", "A"], ["Captain", "A"], ["Bandit", "A"], ["Seeker", "A"],
      ["Commando", "B"], ["MUL-T", "B"], ["False Son", "B"],
    ],
    faqs: [
      ["Is this a tier list for Eclipse?", "No. It is a normal-mode board. Eclipse adds permanent damage and shrinks the safe options, which moves several survivors down."],
      ["Why is Commando at the bottom?", "Because his kit has no built-in scaling. He is the baseline survivor: usable, but every other pick does something he cannot."],
    ],
  },
  {
    slug: "valheim-weapon",
    name: "Valheim Weapons",
    term: "valheim weapon tier list",
    category: "gaming",
    score: 20,
    about:
      "Valheim's weapons are defined by damage type, attack pattern and stamina cost. A weapon that is strong against one biome can be a poor choice in the next because resistances change.",
    angle:
      "The board ranks general-purpose weapons for a solo or small-group progression, not the best-in-slot for one boss. Stamina efficiency and crowd control are weighted alongside raw damage.",
    aliases: ["tier list valheim weapons", "valheim weapons tier list"],
    roster: [
      ["Bow", "S"], ["Axe", "S"], ["Mace", "S"], ["Atgeir", "A"],
      ["Sword", "A"], ["Sledgehammer", "A"], ["Spear", "A"], ["Battleaxe", "A"],
      ["Crossbow", "B"], ["Knife", "B"], ["Club", "B"], ["Fists", "C"],
    ],
    faqs: [
      ["Why is the bow S tier?", "Because it is the only weapon that lets you control the fight at range. Against groups and bosses, the ability to start and reset an encounter matters more than a single hit."],
      ["Should I carry more than one weapon?", "Yes. Damage resistances mean a single weapon type will hit a wall in some biome. The maker lets you build a board for the loadout you actually carry."],
    ],
  },
  {
    slug: "monster-hunter-wilds-weapon",
    name: "Monster Hunter Wilds Weapons",
    term: "monster hunter wilds weapon tier list",
    category: "gaming",
    score: 30,
    about:
      "Monster Hunter Wilds has fourteen weapon types, each with its own meter, guard or mobility loop. The best weapon is the one whose loop matches the monster and the player.",
    angle:
      "This board weighs ease of use and matchup coverage, not speedrun damage. A weapon that requires perfect timing sits below one that stays useful while you learn the monster.",
    aliases: ["tier list monster hunter wilds weapons", "mh wilds weapon tier list", "monster hunter wilds weapons tier list"],
    roster: [
      ["Great Sword", "S"], ["Long Sword", "S"], ["Sword & Shield", "S"], ["Charge Blade", "S"],
      ["Dual Blades", "A"], ["Hammer", "A"], ["Hunting Horn", "A"], ["Switch Axe", "A"],
      ["Insect Glaive", "A"], ["Light Bowgun", "A"], ["Heavy Bowgun", "A"], ["Bow", "A"],
      ["Lance", "B"], ["Gunlance", "B"],
    ],
    faqs: [
      ["Is this a damage ranking?", "No. It is a matchup and usability board. A speedrunner can make a B-tier weapon look broken; a new hunter cannot."],
      ["Why are the bowguns A tier?", "Because ranged weapons keep you out of the monster's guard break and let you target wounds. The trade-off is ammo management and lower margin for error up close."],
    ],
  },
  {
    slug: "r6-operator",
    contentUpdatedAt: "2026-10-28",
    name: "Rainbow Six Siege Operators",
    term: "r6 operator tier list",
    category: "gaming",
    score: 28,
    about:
      "Rainbow Six Siege operators are defined by their gadget, speed and the site they are played on. An operator can be strong on one bomb site and a liability on another.",
    angle:
      "This board ranks ranked-ladder usefulness across the current operator pool, weighting gadget value, gun feel and how much teamwork the pick requires.",
    aliases: ["tier list r6 operators", "rainbow six siege operator tier list", "r6 operators tier list"],
    roster: [
      ["Ash", "S"], ["Thermite", "S"], ["Thatcher", "S"], ["Sledge", "S"],
      ["Twitch", "A"], ["Hibana", "A"], ["Zofia", "A"], ["Buck", "A"],
      ["Ace", "A"], ["Maverick", "A"], ["Nomad", "A"], ["Zero", "A"],
      ["Smoke", "S"], ["Mute", "S"], ["Castle", "A"], ["Pulse", "A"],
      ["Doc", "A"], ["Rook", "A"], ["Kapkan", "A"], ["Jager", "A"],
      ["Bandit", "A"], ["Valkyrie", "A"], ["Lesion", "A"], ["Maestro", "A"],
      ["Kaid", "A"], ["Mozzie", "A"], ["Wamai", "A"], ["Aruni", "A"],
      ["Azami", "A"], ["Solis", "B"],
    ],
    faqs: [
      ["Why are attackers and defenders mixed together?", "Because the page is about pick value, not a single side. A reader choosing an operator for a round can compare the utility of an Ash against a Smoke instead of reading two separate boards."],
      ["Is this based on pro league?", "No. It is a ranked board. Pro play bans and coordinated setups change which gadgets are mandatory; ranked rewards self-sufficient operators."],
      ["How should a beginner choose an R6 operator?", "Start with operators you can practise and a gadget whose job you can explain in one sentence. Make a separate shortlist for learning difficulty, keeping map knowledge and team coordination in mind. A high overall tier does not automatically make an operator easy for a new player."],
    ],
  },
  {
    slug: "sf6",
    contentUpdatedAt: "2026-10-28",
    name: "Street Fighter 6",
    term: "street fighter 6 tier list",
    category: "gaming",
    score: 25,
    about:
      "Street Fighter 6 characters are built around drive gauge, normals and a game plan. A character with strong neutral can win without a comeback mechanic; one with high damage often needs to get started first.",
    angle:
      "This board weighs ranked-ladder consistency and matchup spread, not tournament results. Characters that demand perfect drive management sit below ones that can play a simple plan.",
    aliases: ["tier list street fighter 6", "sf6 tier list", "street fighter 6 characters tier list"],
    roster: [
      ["Ken", "S"], ["JP", "S"], ["Luke", "S"], ["Cammy", "S"],
      ["Chun-Li", "A"], ["Guile", "A"], ["Ryu", "A"], ["Juri", "A"],
      ["Dee Jay", "A"], ["Marisa", "A"], ["Blanka", "A"], ["Dhalsim", "A"],
      ["Zangief", "A"], ["Lily", "A"], ["Rashid", "A"], ["A.K.I.", "A"],
      ["Ed", "B"], ["Akuma", "S"], ["Terry", "A"], ["Mai", "A"],
      ["Elena", "B"], ["Sagat", "A"], ["M. Bison", "A"], ["C. Viper", "B"],
    ],
    faqs: [
      ["Which characters top this Street Fighter 6 tier list?", "On the dated editorial starter board, Ken, JP, Luke, Cammy and Akuma sit in S tier for consistent neutral tools and matchup spread. Community votes are tracked separately and assign a community tier once a fighter reaches three votes."],
      ["Why is Akuma in S tier?", "Because he combines damage, mobility and a fireball in one kit. The cost is low health and execution, which is why he is not automatically the best pick for a new player."],
      ["Does this Street Fighter 6 tier list separate Classic and Modern controls?", "The starter board evaluates general ranked-ladder consistency rather than splitting Classic and Modern controls. Open the free browser maker below to rename the title for Classic or Modern controls and rank the cast under your own ruleset."],
      ["Does this include every DLC character?", "It includes the characters on the roster at the time of the editorial pass. A new release can change the board; the maker lets you publish your own version immediately."],
      ["Is this a verified October 2026 patch tier list?", "No patch-specific testing or tournament sample is attached to this board. Treat the starter order as an editorial opinion, check the displayed review information, and write the game version on your own copy when comparing balance changes."],
    ],
  },
  {
    slug: "tekken-6",
    name: "Tekken 6",
    term: "tekken 6 tier list",
    category: "gaming",
    score: 15,
    about:
      "Tekken 6 is the 2009 entry in the Mishima saga, with a large legacy roster, bound combos and a scenario campaign mode. Its tier lists are usually about the arcade/console versus scene.",
    angle:
      "This board is a legacy board: it ranks the roster by tournament tools and ease of use in Tekken 6, not by Tekken 8 balance. Treat it as a historical reference and an editable starting point.",
    aliases: ["tier list tekken 6", "tekken 6 characters tier list"],
    roster: [
      ["Kazuya", "S"], ["Jin", "S"], ["Heihachi", "S"], ["Devil Jin", "S"],
      ["Lars", "A"], ["Alisa", "A"], ["Bob", "A"], ["Bryan", "A"],
      ["Nina", "A"], ["Anna", "A"], ["King", "A"], ["Armor King", "A"],
      ["Steve", "A"], ["Hwoarang", "A"], ["Law", "A"], ["Paul", "A"],
      ["Lee", "A"], ["Julia", "A"], ["Xiaoyu", "A"], ["Asuka", "A"],
      ["Lili", "A"], ["Dragunov", "A"], ["Feng", "A"], ["Bruce", "A"],
      ["Yoshimitsu", "B"], ["Raven", "B"], ["Zafina", "B"], ["Miguel", "B"],
      ["Jack-6", "B"], ["Mokujin", "B"],
    ],
    faqs: [
      ["Is this the current Tekken 8 tier list?", "No. Tekken 6 has its own balance and movement. Tekken 8 changes rage, heat and several move properties, so the two boards are not interchangeable."],
      ["Why rank a 2009 game?", "Because people still search for it and play it on legacy hardware. A dated board with a clear label is more useful than pretending it is current."],
    ],
  },
  {
    slug: "hearthstone",
    name: "Hearthstone",
    term: "hearthstone tier list",
    category: "gaming",
    score: 20,
    about:
      "Hearthstone classes are defined by their hero power, class cards and the current expansion's support. A class with a strong core set can survive a rotation; one that depends on a single card cannot.",
    angle:
      "This board ranks class flexibility in constructed, not Arena. It rewards classes that can play more than one archetype and punishes ones that fold when their key card is not drawn.",
    aliases: ["tier list hearthstone", "hearthstone classes tier list", "hearthstone class tier list"],
    roster: [
      ["Death Knight", "S"], ["Demon Hunter", "S"], ["Druid", "A"], ["Hunter", "A"],
      ["Mage", "A"], ["Paladin", "A"], ["Priest", "A"], ["Rogue", "A"],
      ["Shaman", "A"], ["Warlock", "A"], ["Warrior", "B"],
    ],
    faqs: [
      ["Is this a Standard or Wild board?", "Standard. Wild has a much larger card pool and different power outliers, so a separate board is the honest way to rank it."],
      ["Why is Warrior last?", "Because its current tools are reactive. A class that only answers the opponent needs the right draw; the classes above it can set the pace."],
    ],
  },
  {
    slug: "pokemon-tcg-deck",
    name: "Pokemon TCG Decks",
    term: "pokemon tcg deck tier list",
    category: "gaming",
    score: 20,
    about:
      "Pokemon TCG decks are built around a main attacker, an engine and a recovery plan. A deck that wins game one can lose a best-of-three if its energy or draw engine is fragile.",
    angle:
      "This board ranks deck archetypes by consistency and matchup coverage in the Standard format, not by one lucky tournament run. The list is dated and should be re-checked after a set release.",
    aliases: ["tier list pokemon tcg decks", "pokemon tcg deck tier list", "pokemon tcg archetypes tier list"],
    roster: [
      ["Charizard ex", "S"], ["Gardevoir ex", "S"], ["Miraidon ex", "S"], ["Chien-Pao ex", "A"],
      ["Lost Zone Box", "A"], ["Lugia VSTAR", "A"], ["Mew VMAX", "A"], ["Arceus VSTAR", "A"],
      ["Raging Bolt ex", "A"], ["Terapagos ex", "A"], ["Dragapult ex", "A"], ["Pidgeot Control", "B"],
    ],
    faqs: [
      ["Is this a single-card ranking?", "No. It ranks deck archetypes. A card can be strong and still fail in a deck with a weak engine."],
      ["How often does this change?", "Every set release and rotation can move the board. The page date is the editorial pass; the maker is there for your own post-rotation list."],
    ],
  },
  {
    slug: "wow-forever",
    name: "WoW Forever",
    term: "wow forever tier list",
    category: "gaming",
    score: 40,
    about:
      "WoW Forever is a classic-style private server project. Its class balance follows an older design: specs bring unique buffs, mana matters and a raid slot is often decided by utility rather than personal damage.",
    angle:
      "This board ranks classes for a fresh progression raid, weighting buffs, sustain and how many roles a class can fill. It is not a retail WoW board.",
    aliases: ["tier list wow forever", "wow forever classes tier list", "wow forever class tier list", "wow forever dps tier list", "wow forever healer tier list", "wow forever tank tier list", "wow forever pvp tier list", "forever tier list", "class tier list wow forever", "dps tier list wow forever", "healer tier list wow forever", "wow forever pve tier list", "wow forever leveling tier list"],
    roster: [
      ["Warrior", "S"], ["Paladin", "S"], ["Priest", "S"], ["Mage", "S"],
      ["Rogue", "A"], ["Shaman", "A"], ["Warlock", "A"], ["Druid", "A"],
      ["Hunter", "A"], ["Monk", "B"], ["Demon Hunter", "B"], ["Evoker", "B"],
    ],
    faqs: [
      ["Is this retail WoW?", "No. WoW Forever is a separate classic-style project. Retail has different talents, scaling and raid design, so the boards are not interchangeable."],
      ["Why are hybrid classes at the top?", "Because a raid slot is often about what a class brings to the group. A hybrid that can heal, buff and switch roles is easier to fit into a roster than a pure damage class."],
    ],
  },
  {
    slug: "yba",
    name: "Your Bizarre Adventure",
    term: "yba tier list",
    category: "gaming",
    score: 25,
    about:
      "Your Bizarre Adventure is a JoJo-inspired Roblox fighting game. Stands are the core pick: each has a different combo route, range and utility move, and the value changes with the player's ping and skill.",
    angle:
      "This board ranks stands for one-on-one PvP and general progression, weighting combo reliability and escape tools over raw damage on a training dummy.",
    aliases: ["tier list yba", "yba stands tier list", "your bizarre adventure tier list"],
    roster: [
      ["The World", "S"], ["Star Platinum", "S"], ["Gold Experience Requiem", "S"], ["Made in Heaven", "S"],
      ["Killer Queen", "A"], ["Crazy Diamond", "A"], ["King Crimson", "A"], ["D4C", "A"],
      ["Whitesnake", "A"], ["C-Moon", "A"], ["Tusk", "A"], ["Soft & Wet", "A"],
      ["Hierophant Green", "B"], ["Magician's Red", "B"], ["Silver Chariot", "B"], ["Gold Experience", "A"],
    ],
    faqs: [
      ["Why is Gold Experience Requiem S tier?", "Because its return-to-zero utility is hard to play around. Raw damage is not the reason; the ability to undo an opponent's winning sequence is."],
      ["Does this include skins?", "No. Skins are cosmetic. A separate skin board would rank rarity and look, not combat value."],
    ],
  },
  {
    slug: "fisch-rod",
    name: "Fisch Rods",
    term: "fisch rod tier list",
    category: "gaming",
    score: 15,
    about:
      "Fisch is a Roblox fishing game where rods differ in luck, lure speed, control and price. A cheap rod with good luck can outperform an expensive rod that only adds strength.",
    angle:
      "This board ranks rods by progression value: how much they improve your catch rate per coin, not by their rarity label. A rod you cannot afford yet is not a recommendation.",
    aliases: ["tier list fisch rods", "fisch rods tier list"],
    roster: [
      ["Flimsy Rod", "F"], ["Carbon Rod", "C"], ["Spring Rod", "B"], ["Steady Rod", "A"],
      ["Fortune Rod", "S"], ["Lucky Rod", "A"], ["Rapid Rod", "B"], ["Magma Rod", "A"],
      ["Mythical Rod", "S"], ["King's Rod", "S"], ["Destiny Rod", "A"], ["No-Life Rod", "S"],
    ],
    faqs: [
      ["Is the most expensive rod always the best?", "No. Price buys stats, but luck and lure speed decide how many catches you get per hour. The board ranks the return on the coins you spend."],
      ["Why is the Flimsy Rod listed at all?", "Because every player starts with it. A board that only lists endgame rods does not help someone deciding what to buy next."],
    ],
  },
  {
    slug: "gpo",
    name: "Grand Piece Online",
    term: "gpo tier list",
    category: "gaming",
    score: 15,
    about:
      "Grand Piece Online is a One Piece-inspired Roblox RPG. Devil fruits define a build's damage, mobility and farming loop; a fruit that is strong in PvP can be slow to level.",
    angle:
      "This board weighs PvP and boss utility together, with a bias toward fruits that do not need a full combo to contribute. Rarity alone is not a ranking.",
    aliases: ["tier list gpo", "gpo fruits tier list", "grand piece online tier list"],
    roster: [
      ["Magu Magu", "S"], ["Mera Mera", "S"], ["Goro Goro", "S"], ["Hie Hie", "S"],
      ["Pika Pika", "A"], ["Ito Ito", "A"], ["Gomu Gomu", "A"], ["Bari Bari", "A"],
      ["Nikyu Nikyu", "A"], ["Suna Suna", "A"], ["Yami Yami", "A"], ["Uo Uo", "B"],
    ],
    faqs: [
      ["Is this a fruit rarity list?", "No. Rarity affects price and drop rate, not combat value. A common fruit with a reliable combo can beat a rare fruit with a slow startup."],
      ["Why are logia fruits at the top?", "Because their mobility and area coverage make farming and escaping easier. The trade-off is that a skilled opponent can punish a predictable logia route."],
    ],
  },
];
