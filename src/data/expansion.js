// Additional curated pages mapped from the competitor templates and the daily
// Trends queue. Every roster here is real, named and editable. Tiers are an
// editorial starting point, not a claim of official data.

export const EXPANSION_KEYWORDS = [
  {
    slug: "dnd-races",
    name: "D&D 5e Races",
    term: "dnd races tier list",
    category: "tabletop-tcg",
    score: 38,
    about:
      "D&D 5e races are the ancestry part of a character sheet: ability bonuses, darkvision, resistances, proficiencies and a handful of features that shape how a build comes together.",
    angle:
      "This board weighs build flexibility and table usefulness, not lore popularity. A race with a floating ability bonus and a broadly useful feature ranks above one that only fits a single class.",
    aliases: ["dnd 5e races tier list", "d&d races tier list", "tier list dnd races"],
    roster: [
      ["Human", "S"], ["Half-Elf", "S"], ["Elf", "A"], ["Dwarf", "A"],
      ["Halfling", "A"], ["Tiefling", "A"], ["Aasimar", "A"], ["Goliath", "B"],
      ["Firbolg", "B"], ["Tabaxi", "B"], ["Satyr", "B"], ["Changeling", "B"],
      ["Warforged", "B"], ["Tortle", "B"], ["Genasi", "B"], ["Dragonborn", "B"],
      ["Gnome", "B"], ["Half-Orc", "B"], ["Bugbear", "C"], ["Goblin", "C"],
      ["Kobold", "C"], ["Orc", "C"], ["Kenku", "C"], ["Triton", "C"],
    ],
    faqs: [
      ["Are floating ability bonuses the only thing that matters?", "No. They are the main reason Human and Half-Elf sit at the top, but darkvision, resistances and features such as Halfling Lucky or Satyr Magic Resistance can matter more at a specific table."],
      ["Why is a race with strong lore ranked low?", "Because this board scores mechanical flexibility in a typical campaign. A race can be a great story choice and still be a narrow fit for most builds."],
    ],
  },
  {
    slug: "dnd-classes",
    name: "D&D 5e Classes",
    term: "dnd classes tier list",
    category: "tabletop-tcg",
    score: 34,
    about:
      "The twelve D&D 5e classes define a character's main loop: spell list, resource schedule, armor and the actions they will repeat in most rounds.",
    angle:
      "The ranking rewards classes that stay useful across tiers of play and party compositions. A class that needs the whole party built around it sits below one that contributes in almost any group.",
    aliases: ["dnd 5e classes tier list", "d&d classes tier list", "tier list dnd classes"],
    roster: [
      ["Wizard", "S"], ["Cleric", "S"], ["Paladin", "S"], ["Bard", "A"],
      ["Druid", "A"], ["Sorcerer", "A"], ["Warlock", "A"], ["Fighter", "A"],
      ["Rogue", "B"], ["Ranger", "B"], ["Barbarian", "B"], ["Monk", "B"],
    ],
    faqs: [
      ["Does this rank subclasses too?", "No. This is the base class only. A subclass can move a class several rows, which is exactly why the maker lets you build a separate board for your own table."],
      ["Is Wizard really better than every other caster?", "On this board it is the most flexible spell list with the least party setup. Cleric and Paladin share S tier because they contribute from level one without needing a specific party composition."],
    ],
  },
  {
    slug: "cedh-commanders",
    name: "cEDH Commanders",
    term: "cedh tier list",
    category: "tabletop-tcg",
    score: 24,
    about:
      "cEDH is competitive Commander: four-player pods, fast mana, compact win conditions and decks built to interact on the stack from turn one.",
    angle:
      "The board rewards commanders that provide card advantage, mana or a compact combo in the command zone, and punishes five-mana engines that cannot keep up with a table that is already trying to win.",
    aliases: ["cedh commanders tier list", "tier list cedh", "competitive edh tier list"],
    roster: [
      ["Atraxa, Grand Unifier", "S"], ["Kenrith, the Returned King", "S"],
      ["Kinnan, Bonder Prodigy", "S"], ["Urza, Lord High Artificer", "S"],
      ["Najeela, the Blade-Blossom", "A"], ["Tymna / Thrasios", "A"],
      ["Tymna / Kraum", "A"], ["Sisay, Weatherlight Captain", "A"],
      ["Winota, Joiner of Forces", "A"], ["Magda, Brazen Outlaw", "A"],
      ["Rograkh / Silas Renn", "A"], ["Thrasios / Vial Smasher", "A"],
      ["Korvold, Fae-Cursed King", "B"], ["Chulane, Teller of Tales", "B"],
      ["Yuriko, the Tiger's Shadow", "B"], ["Niv-Mizzet, Parun", "B"],
      ["Grand Arbiter Augustin IV", "B"], ["Zur the Enchanter", "B"],
      ["Tasigur, the Golden Fang", "B"], ["Codie, Vociferous Codex", "B"],
      ["Jhoira, Weatherlight Captain", "C"], ["Godo, Bandit Warlord", "C"],
      ["Selvala, Heart of the Wilds", "C"], ["Marwyn, the Nurturer", "C"],
    ],
    faqs: [
      ["What makes a commander cEDH-viable?", "It has to do something the deck cannot easily replace: produce mana, draw cards, or assemble a two-card win. A commander that only adds value after the deck is already ahead is not enough at this level."],
      ["Why are partners ranked as pairs?", "Because the pair is the commander. Tymna/Thrasios and Tymna/Kraum are evaluated as one four-color command zone, not as two separate cards."],
    ],
  },
  {
    slug: "haikyuu-characters",
    name: "Haikyuu Characters",
    term: "haikyuu characters tier list",
    category: "anime-manga",
    score: 46,
    about:
      "Haikyuu!! is Haruichi Furudate's volleyball manga and anime, following Shoyo Hinata and the Karasuno team through regional and national competition.",
    angle:
      "This board ranks characters by story contribution, match impact and how much the series uses them, not by real-world volleyball skill alone. A great player with one scene does not outrank a central rival.",
    aliases: ["haikyuu tier list", "haikyu characters tier list", "tier list haikyuu"],
    roster: [
      ["Shoyo Hinata", "S"], ["Tobio Kageyama", "S"], ["Kei Tsukishima", "S"],
      ["Yamaguchi Tadashi", "A"], ["Ryunosuke Tanaka", "A"], ["Yu Nishinoya", "A"],
      ["Asahi Azumane", "A"], ["Koshi Sugawara", "A"], ["Daichi Sawamura", "A"],
      ["Toru Oikawa", "S"], ["Hajime Iwaizumi", "A"], ["Wakatoshi Ushijima", "S"],
      ["Kotaro Bokuto", "S"], ["Keiji Akaashi", "A"], ["Tetsuro Kuroo", "A"],
      ["Kenma Kozume", "A"], ["Lev Haiba", "B"], ["Morisuke Yaku", "B"],
      ["Shinsuke Kita", "A"], ["Atsumu Miya", "S"], ["Osamu Miya", "A"],
      ["Rintaro Suna", "A"], ["Aran Ojiro", "B"], ["Korai Hoshiumi", "S"],
      ["Sakusa Kiyoomi", "A"], ["Komori Motoya", "B"],
    ],
    faqs: [
      ["Is this a power ranking?", "No. It is a character-tier list: story importance, match impact and how memorable the arc is. A bench player with a great chapter can rank above a stronger player who is barely on the page."],
      ["Why are Hinata and Kageyama both S tier?", "They are the two poles of the series. Hinata drives the emotional arc; Kageyama drives the volleyball system that makes Karasuno work. Removing either one changes the story more than removing any other character."],
    ],
  },
  {
    slug: "bfdi-characters",
    name: "BFDI Characters",
    term: "bfdi characters tier list",
    category: "anime-manga",
    score: 28,
    contentUpdatedAt: "2026-11-23",
    seoTitle: "BFDI Tier List — 26 Selected Characters & Maker",
    seoDescription:
      "BFDI tier list — rank 26 Battle for Dream Island characters with starter notes, live community votes, and a free maker with PNG export.",
    about:
      "Battle for Dream Island is Michael and Cary Huang's animated object-show competition. " +
      "This is a selection of 26 contestants from BFDI, BFDIA and BFB, not the full cast: " +
      "the official 2019 character guide alone covers 64 characters. The rows are subjective " +
      "starting opinions, with a preference for original-series relationships and comedy. " +
      "They are not official placements, power levels or a poll of the show's audience. " +
      "The character notes use secondary reference summaries; an independent episode-by-episode " +
      "human review remains pending.",
    angle:
      "This subjective starter order favours original BFDI relationships and recurring " +
      "comedy. The character notes explain that preference and where a BFB-focused viewer " +
      "may disagree. Choose your season and criteria before rearranging; no tier measures " +
      "combat strength or predicts an elimination result.",
    aliases: ["bfdi tier list", "battle for dream island characters tier list", "tier list bfdi"],
    roster: [
      { name: "Firey", starter: "S", role: "BFDI contestant", detail: "Subjective S: his conflict with Leafy gives the original finale an emotional centre; this values their relationship over challenge results." },
      { name: "Leafy", starter: "S", role: "BFDI contestant", detail: "Subjective S: the tension between her helpful image and troubled friendships makes her a compelling counterpart to Firey." },
      { name: "Bubble", starter: "S", role: "BFDI contestant", detail: "Subjective S: her fragility and difficulty asserting herself make the alliance scenes memorable; this is a character preference, not durability advice." },
      { name: "Coiny", starter: "A", role: "BFDI contestant", detail: "Subjective A: his recurring rivalry with Firey supplies a clear comic contrast, while this board gives the finale's central relationships more weight." },
      { name: "Pin", starter: "A", role: "BFDI contestant", detail: "Subjective A: her assertive approach to leadership creates useful character conflict. A ranking focused on a different season may judge that behaviour differently." },
      { name: "Needle", starter: "A", role: "BFDI contestant", detail: "Subjective A: her reaction to the nickname Needy is an immediately recognisable running joke; viewers who prefer quieter comedy may place her lower." },
      { name: "Ice Cube", starter: "A", role: "BFDI contestant", detail: "Subjective A: quiet delivery, resentment and the wish to belong give her alliance scenes a distinctive tone." },
      { name: "Book", starter: "A", role: "BFDIA contestant", detail: "Subjective A: her strained relationship with Pencil's alliance adds a contrasting viewpoint. This preference concerns the story, not how well she performs in challenges." },
      { name: "Match", starter: "A", role: "BFDI contestant", detail: "Subjective A: her double act with Pencil gives the alliance a recognisable social dynamic, though its treatment of others can make her divisive." },
      { name: "Pencil", starter: "A", role: "BFDI contestant", detail: "Subjective A: her alliance leadership drives interpersonal conflict. Enjoying that role does not mean endorsing how she treats its members." },
      { name: "Pen", starter: "A", role: "BFDI contestant", detail: "Subjective A: the relaxed friendship with Eraser and Blocky balances louder personalities; a board prioritising dramatic arcs could place him lower." },
      { name: "Eraser", starter: "A", role: "BFDI contestant", detail: "Subjective A: impatient reactions and the friendship with Pen give him a comic role distinct from the alliance leaders." },
      { name: "Spongy", starter: "B", role: "BFDI contestant", detail: "Subjective B: the contrast between his large presence and treatment by the others provides character tension, but it is not this board's main preference." },
      { name: "Woody", starter: "B", role: "BFDI contestant", detail: "Subjective B: his fearful reactions support the early comedy. A BFB-focused board that values his growing confidence could reasonably put him much higher." },
      { name: "Blocky", starter: "B", role: "BFDI contestant", detail: "Subjective B: prank-based comedy gives him a clear identity; this board favours the relationship stories over repeated pranks." },
      { name: "Tennis Ball", starter: "B", role: "BFDI contestant", detail: "Subjective B: curiosity and his partnership with Golf Ball are appealing supporting dynamics. A board centred on problem-solving could rank him higher." },
      { name: "Golf Ball", starter: "B", role: "BFDI contestant", detail: "Subjective B: her planning and forceful leadership create comedy and friction, while this starter order puts more weight on other relationships." },
      { name: "Rocky", starter: "B", role: "BFDI contestant", detail: "Subjective B: his recurring gross-out gag is recognisable, but repetition matters less here than changing relationships." },
      { name: "Flower", starter: "B", role: "BFDI contestant", detail: "Subjective B: this position reflects her abrasive original-season portrayal. A BFB-only character-development list could differ substantially." },
      { name: "Yellow Face", starter: "B", role: "BFDIA contestant", detail: "Subjective B: advertisement jokes give him a distinctive voice; viewers who value that style more than the original cast's friendships may raise him." },
      { name: "David", starter: "C", role: "BFDI contestant", detail: "Subjective C: his repeated catchphrase works as a brief joke, while this board prefers characters with more relationship material." },
      { name: "Dora", starter: "C", role: "BFDIA contestant", detail: "Subjective C: the island-eating premise is memorable, but this original-series-focused order gives her less weight than the central relationship arcs." },
      { name: "Liy", starter: "C", role: "BFB contestant", detail: "Subjective C: her curiosity offers a different BFB viewpoint; a ranking of BFB or later stories should reassess this original-series-biased placement." },
      { name: "Lollipop", starter: "C", role: "BFB contestant", detail: "Subjective C: sharp sarcasm is her appeal, but this board favours the original BFDI relationships. A BFB dialogue-focused ranking may place her much higher." },
      { name: "Taco", starter: "B", role: "BFB contestant", detail: "Subjective B: resourcefulness and misunderstandings with her team provide a story to discuss. A BFB-only board could give those conflicts more weight." },
      { name: "Bell", starter: "C", role: "BFB contestant", detail: "Subjective C: the mystery around her string gives her a distinctive hook, but this board weights the original cast's relationships more heavily." },
    ],
    sources: [
      { label: "Jacknjellify: BFDI 1a, Take the Plunge (official original-series episode)", url: "https://www.youtube.com/watch?v=YQa2-DY7Y_Q", checkedAt: "2026-11-09" },
      { label: "Jacknjellify: BFDI 25, Return of the Hang Glider (official finale; not a source for our preference tiers)", url: "https://www.youtube.com/watch?v=ye_HKD_C5o0", checkedAt: "2026-11-09" },
      { label: "Jacknjellify: BFB 1, Getting Teardrop to Talk (official BFB episode)", url: "https://www.youtube.com/watch?v=m_7nnajnaI8", checkedAt: "2026-11-09" },
      { label: "Jacknjellify Shop: official 2019 character guide covers 64 characters; this page selects 26", url: "https://shop.jacknjellify.com/products/bfdi-character-guide", checkedAt: "2026-11-09" },
      { label: "BFDI Wiki: secondary BFB contestant index and linked character summaries; not official tier results", url: "https://battlefordreamisland.fandom.com/wiki/BFB", checkedAt: "2026-11-09" },
    ],
    faqs: [
      ["Does this include every character and season?", "No. It is a 26-character selection spanning BFDI, BFDIA and BFB. It is not a complete cast list or a review of every TPOT episode. Add missing characters in your own editor and state the season you are ranking."],
      ["Why is Firey in S tier?", "This starter opinion gives his relationship with Leafy and the original finale more weight than challenge placements. That is a subjective choice, not an official score or a claim that every viewer agrees."],
      ["Are these the show's audience votes?", "No. Community votes here are submitted to tier-list.org. They are separate from BFDI episode voting, official placements and the subjective starter rows."],
      ["Can I add missing BFB or TPOT contestants to my BFDI tier list?", "Yes. Open the maker directly on this page to drag these 26 contestants, type additional BFB or TPOT names into the tray, rename rows for a specific season, and export a free 1400 px PNG or share link without signing in."],
      ["How do I separate BFDI, BFDIA, BFB, and TPOT character arcs on one board?", "State the season lens in the board title (for example, 'BFDIA Comedy' or 'BFB Character Growth') before moving picks out of C tier. You can also save separate share links for each season without overwriting the public community vote."],
    ],
  },
  {
    slug: "dandys-world-characters",
    name: "Dandy's World Characters",
    term: "dandys world characters tier list",
    category: "gaming",
    score: 42,
    about:
      "Dandy's World is a Roblox horror-survival game where players play as toons, collect ichor and survive twisted versions of familiar characters across procedurally generated floors.",
    angle:
      "The board weighs survivability, utility and how much a toon helps a team finish a run. A character with one strong stat but no escape tool sits below a generalist who can survive a bad floor.",
    aliases: ["dandys world tier list", "dandy's world characters tier list", "tier list dandys world"],
    roster: [
      ["Dandy", "S"], ["Astro", "S"], ["Shelly", "S"], ["Sprout", "A"],
      ["Cosmo", "A"], ["Poppy", "A"], ["Boxten", "A"], ["Brightney", "A"],
      ["Teagan", "A"], ["Finn", "A"], ["Gigi", "A"], ["Flutter", "A"],
      ["Rodger", "B"], ["Toodles", "B"], ["Scraps", "B"], ["Razzle & Dazzle", "B"],
      ["Pebble", "B"], ["Coal", "B"], ["Ginger", "B"], ["Bassie", "B"],
      ["Shrimpo", "C"], ["Goob", "C"], ["Connie", "C"], ["Vee", "C"],
    ],
    faqs: [
      ["Is this a tier list for solo or team runs?", "Team runs. Dandy's World is balanced around extraction and distraction; a solo-only board would push survival tools much higher and support toons much lower."],
      ["Why are some popular toons not in S tier?", "Popularity is not the criterion. The board asks whether the toon gives the team a reliable answer to a bad floor, not whether the character has a large fan base."],
    ],
  },
  {
    slug: "italian-brainrot-characters",
    name: "Italian Brainrot Characters",
    term: "italian brainrot characters tier list",
    category: "internet",
    score: 55,
    about:
      "Italian brainrot is a family of AI-generated animal-object characters with absurd Italian-sounding names, short-form videos and a shared fictional universe.",
    angle:
      "The board ranks staying power and recognisability, not animation quality. A character that keeps appearing in new edits outranks one that peaked in a single week.",
    aliases: ["italian brainrot tier list", "brainrot characters tier list", "tier list italian brainrot"],
    roster: [
      ["Tralalero Tralala", "S"], ["Bombardiro Crocodilo", "S"],
      ["Tung Tung Tung Sahur", "S"], ["Brr Brr Patapim", "S"],
      ["Lirilì Larilà", "A"], ["Cappuccino Assassino", "A"],
      ["Ballerina Cappuccina", "A"], ["Chimpanzini Bananini", "A"],
      ["Frigo Camelo", "A"], ["Boneca Ambalabu", "A"],
      ["Tric Trac Baraboom", "B"], ["La Vaca Saturno Saturnita", "B"],
      ["Bobrito Bandito", "B"], ["Rhino Toasterino", "B"],
      ["Orangutini Ananasini", "B"], ["Girafa Celestre", "B"],
      ["Blueberrinni Octopussini", "C"], ["Cocofanto Elefanto", "C"],
      ["Bombombini Gusini", "C"], ["Glorbo Fruttodrillo", "C"],
    ],
    faqs: [
      ["Is this a serious cultural ranking?", "No. It is a staying-power board for an internet joke. The tiers measure recognition and reuse, not artistic merit."],
      ["Why do some characters disappear from the roster?", "Because the format moves quickly. New characters are added through the admin queue when they show up in Trends; the board is not frozen at launch."],
    ],
  },
  {
    slug: "clash-of-clans-hero-equipment",
    name: "Clash of Clans Hero Equipment",
    term: "clash of clans hero equipment tier list",
    category: "gaming",
    score: 40,
    about:
      "Clash of Clans hero equipment adds active abilities and passive stats to the Barbarian King, Archer Queen, Grand Warden and Royal Champion.",
    angle:
      "The board values equipment that changes a common attack plan, not gear that only looks good in a niche composition. Utility that survives a base layout change ranks above a single-interaction gimmick.",
    aliases: ["coc hero equipment tier list", "clash hero equipment tier list", "tier list clash of clans equipment"],
    roster: [
      ["Giant Gauntlet", "S"], ["Rage Vial", "S"], ["Spiky Ball", "S"],
      ["Earthquake Boots", "S"], ["Vampstache", "A"], ["Giant Arrow", "A"],
      ["Healer Puppet", "A"], ["Eternal Tome", "A"], ["Life Gem", "A"],
      ["Heroic Torch", "A"], ["Magic Mirror", "A"], ["Haste Vial", "A"],
      ["Reconstruction", "B"], ["Dark Orb", "B"], ["Hog Rider Puppet", "B"],
      ["Valkyrie Puppet", "B"], ["L.A.S.S.O.", "B"], ["Fireball", "B"],
      ["Seeking Shield", "B"], ["Royal Gem", "B"],
    ],
    faqs: [
      ["Does this rank equipment by town hall level?", "No. It assumes max-level equipment in a near-max account. A piece that is strong early can fall once every hero has a full loadout."],
      ["Why is Giant Gauntlet still S tier?", "Because it changes the King's role from a tank that walks into a base to a tank that opens the base. That utility survives most layout changes."],
    ],
  },
  {
    slug: "tekken-8",
    name: "Tekken 8",
    term: "tekken 8 tier list",
    category: "gaming",
    score: 44,
    about:
      "Tekken 8 is Bandai Namco's 3D fighting game, built around the Heat system, aggressive pressure and a roster that mixes legacy characters with new entrants.",
    angle:
      "The board weighs tournament results, matchup spread and how much effort a character needs at high level. A character with one strong gimmick but several losing matchups sits below a stable all-rounder.",
    aliases: ["tekken 8 characters tier list", "tier list tekken 8", "tekken tier list"],
    roster: [
      ["Jin Kazama", "S"], ["Kazuya Mishima", "S"], ["Devil Jin", "S"],
      ["Heihachi Mishima", "S"], ["Reina Mishima", "A"], ["Nina Williams", "A"],
      ["Sergei Dragunov", "A"], ["Feng Wei", "A"], ["Bryan Fury", "A"],
      ["Marshall Law", "A"], ["Paul Phoenix", "A"], ["King", "A"],
      ["Armor King", "A"], ["Lars Alexandersson", "A"], ["Alisa Bosconovitch", "A"],
      ["Claudio Serafino", "B"], ["Ling Xiaoyu", "B"], ["Hwoarang", "B"],
      ["Steve Fox", "B"], ["Leroy Smith", "B"], ["Lili De Rochefort", "B"],
      ["Asuka Kazama", "B"], ["Jun Kazama", "B"], ["Azucena Milagros Ortiz Castillo", "B"],
      ["Victor Chevalier", "B"], ["Raven", "B"], ["Zafina", "B"],
      ["Leo Kliesen", "B"], ["Kuma", "C"], ["Yoshimitsu", "B"],
    ],
    faqs: [
      ["Does this reflect the latest patch?", "It reflects the editorial pass dated on the page. Tekken 8 balance patches can move a character several rows, so use the vote panel and the maker to record your own patch opinion."],
      ["Why is a popular character not in S tier?", "Popularity and tournament strength are different. A character can be common online and still have a narrow matchup spread at the top level."],
    ],
  },
  {
    slug: "elden-ring-weapons",
    name: "Elden Ring Weapons",
    term: "elden ring weapons tier list",
    category: "gaming",
    score: 48,
    about:
      "Elden Ring weapons are defined by moveset, scaling, status buildup and the Ashes of War they can accept. A weapon's rank changes with the build around it.",
    angle:
      "The board assumes a completed build with upgrade materials available, and rewards weapons that solve common bosses without requiring a specific buff stack. Style is not a tiebreaker.",
    aliases: ["elden ring weapon tier list", "tier list elden ring weapons", "best elden ring weapons"],
    roster: [
      ["Blasphemous Blade", "S"], ["Rivers of Blood", "S"], ["Moonveil", "S"],
      ["Dark Moon Greatsword", "S"], ["Giant-Crusher", "S"], ["Star Fists", "A"],
      ["Nagakiba", "A"], ["Uchigatana", "A"], ["Bloodhound's Fang", "A"],
      ["Sword of Night and Flame", "A"], ["Wing of Astel", "A"],
      ["Death's Poker", "A"], ["Mohgwyn's Sacred Spear", "A"],
      ["Siluria's Tree", "A"], ["Ordovis's Greatsword", "A"],
      ["Envoy's Long Horn", "B"], ["Pest's Glaive", "B"], ["Halo Scythe", "B"],
      ["Grave Scythe", "B"], ["Banished Knight's Halberd", "B"],
      ["Serpent-Hunter", "B"], ["Reduvia", "B"],
      ["Eleonora's Poleblade", "B"], ["Fallingstar Beast Jaw", "B"],
    ],
    faqs: [
      ["Is this a PvE or PvP ranking?", "PvE. Boss damage, range and ease of use matter more than roll-catch potential. A PvP board would promote several weapons that are only average against a boss."],
      ["Why is Giant-Crusher in S tier?", "Because it turns stance breaks into a reliable plan against most bosses, and it does not need a long combo to work. That is exactly the kind of low-setup consistency the board rewards."],
    ],
  },
  {
    slug: "pokemon-unite",
    name: "Pokemon Unite",
    term: "pokemon unite tier list",
    category: "gaming",
    score: 36,
    about:
      "Pokemon Unite is a five-on-five team battle game. Each Pokemon has a role, a lane preference, a Unite move and a build that changes between patches.",
    angle:
      "The board ranks current team value: lane pressure, objective control and how well a Pokemon works without a dedicated duo partner. A pick that only wins with a specific support sits below a flexible one.",
    aliases: ["pokemon unite characters tier list", "tier list pokemon unite", "unite tier list"],
    roster: [
      ["Mewtwo X", "S"], ["Mewtwo Y", "S"], ["Zacian", "S"], ["Miraidon", "S"],
      ["Ho-Oh", "A"], ["Lapras", "A"], ["Blissey", "A"], ["Comfey", "A"],
      ["Umbreon", "A"], ["Trevenant", "A"], ["Buzzwole", "A"], ["Urshifu", "A"],
      ["Metagross", "A"], ["Dragonite", "A"], ["Cinderace", "A"],
      ["Greninja", "A"], ["Zoroark", "B"], ["Sableye", "B"], ["Pikachu", "B"],
      ["Decidueye", "B"], ["Aegislash", "B"], ["Venusaur", "B"],
      ["Charizard", "B"], ["Lucario", "B"], ["Gengar", "B"], ["Absol", "B"],
      ["Slowbro", "B"], ["Eldegoss", "B"],
    ],
    faqs: [
      ["Does this rank Pokemon by role?", "The board is a single list, but the criteria are role-aware. A defender is not expected to out-damage an attacker; it is expected to create space and survive the first objective fight."],
      ["Why are Mewtwo forms at the top?", "They combine damage, mobility and objective pressure with very little team setup. That combination is the board's definition of S tier, not a claim that every player will win with them."],
    ],
  },
  {
    slug: "premier-league-25-26",
    name: "Premier League 25/26",
    term: "premier league tier list",
    category: "sports",
    score: 32,
    about:
      "The Premier League 25/26 season ranks twenty clubs across a 38-game campaign of squad depth, tactical fit and fixture congestion.",
    angle:
      "This is a season-outlook board, not a current form table. It weighs squad quality, manager fit and the ability to survive injuries; a hot month does not move a club above a stronger roster.",
    aliases: ["premier league 25/26 tier list", "premier league 2025-26 tier list", "tier list premier league"],
    roster: [
      ["Arsenal", "S"], ["Liverpool", "S"], ["Manchester City", "S"],
      ["Chelsea", "A"], ["Tottenham Hotspur", "A"], ["Newcastle United", "A"],
      ["Aston Villa", "A"], ["Manchester United", "A"], ["Brighton & Hove Albion", "B"],
      ["Bournemouth", "B"], ["Crystal Palace", "B"], ["West Ham United", "B"],
      ["Everton", "B"], ["Fulham", "B"], ["Nottingham Forest", "B"],
      ["Brentford", "C"], ["Wolverhampton Wanderers", "C"], ["Leeds United", "C"],
      ["Burnley", "C"], ["Sunderland", "C"],
    ],
    faqs: [
      ["Is this a prediction of the final table?", "No. It is a tier board for squad strength and season outlook. A club can finish above its tier because of coaching, injuries or a strong transfer window."],
      ["Why are all three title contenders in S tier?", "Because the gap between them is smaller than the gap to the next group. The board uses broad bands, not a one-to-twenty ranking."],
    ],
  },
  {
    slug: "fruit",
    name: "Fruit",
    term: "fruit tier list",
    category: "food-drink",
    score: 30,
    about:
      "Fruit is the rare tier list where almost everyone has a strong opinion and nobody needs a source. The board ranks everyday fruit by flavor, texture and how reliably it delivers.",
    angle:
      "The ranking assumes ripe fruit eaten fresh. It rewards consistent sweetness and texture, and penalizes fruit that is only good in a narrow season or needs a lot of work to be enjoyable.",
    aliases: ["fruits tier list", "tier list fruit", "best fruit tier list"],
    roster: [
      ["Mango", "S"], ["Strawberry", "S"], ["Watermelon", "S"], ["Pineapple", "S"],
      ["Banana", "A"], ["Apple", "A"], ["Grapes", "A"], ["Orange", "A"],
      ["Peach", "A"], ["Cherry", "A"], ["Blueberry", "A"], ["Raspberry", "A"],
      ["Avocado", "A"], ["Pomegranate", "A"], ["Kiwi", "B"], ["Pear", "B"],
      ["Plum", "B"], ["Lemon", "B"], ["Lime", "B"], ["Coconut", "B"],
      ["Papaya", "B"], ["Lychee", "B"], ["Passionfruit", "B"],
      ["Dragon Fruit", "B"], ["Guava", "B"], ["Persimmon", "C"], ["Fig", "C"],
      ["Apricot", "C"], ["Cantaloupe", "C"], ["Grapefruit", "C"],
    ],
    faqs: [
      ["Is this a health ranking?", "No. It is a taste and texture board. A fruit can be nutritious and still sit low if it is inconsistent or unpleasant to eat fresh."],
      ["Why is avocado in A tier?", "Because at its best it is rich, versatile and reliable. The board is not saying it belongs in a fruit salad; it is ranking the eating experience."],
    ],
  },
  {
    slug: "greatest-rappers",
    name: "Greatest Rappers of All Time",
    term: "greatest rappers of all time tier list",
    category: "music",
    score: 39,
    about:
      "The greatest-rappers debate is a mix of catalog, influence, technical skill and longevity. No single board can settle it, which is why the argument keeps returning.",
    angle:
      "This board weighs influence on the genre, consistency across albums and technical ability, in that order. A rapper with one classic album can rank high, but not above a career that changed several eras.",
    aliases: ["greatest rappers tier list", "best rappers of all time tier list", "tier list greatest rappers"],
    roster: [
      ["Jay-Z", "S"], ["Nas", "S"], ["Kendrick Lamar", "S"], ["Eminem", "S"],
      ["The Notorious B.I.G.", "S"], ["Tupac Shakur", "S"], ["Rakim", "A"],
      ["Kanye West", "A"], ["Lil Wayne", "A"], ["André 3000", "A"],
      ["MF DOOM", "A"], ["Black Thought", "A"], ["Ghostface Killah", "A"],
      ["Snoop Dogg", "A"], ["Ice Cube", "A"], ["Drake", "A"], ["J. Cole", "A"],
      ["Scarface", "B"], ["Common", "B"], ["Redman", "B"], ["Method Man", "B"],
      ["GZA", "B"], ["Q-Tip", "B"], ["Lauryn Hill", "A"], ["Missy Elliott", "A"],
    ],
    faqs: [
      ["Why is Lauryn Hill in A tier with one solo album?", "Because that album changed the lane for both rap and R&B, and her verse catalog is unusually strong. Influence is weighted heavily on this board."],
      ["Is this list biased toward older artists?", "It is biased toward longevity and influence, which favors artists with long careers. The maker exists so you can build a board weighted toward your own era."],
    ],
  },
  {
    slug: "cartoon-network-shows",
    name: "Cartoon Network Shows",
    term: "cartoon network shows tier list",
    category: "movies-tv",
    score: 33,
    about:
      "Cartoon Network's library spans three decades of original animation, from Hanna-Barbera-era shorts to the Cartoon Cartoons and the 2010s adventure era.",
    angle:
      "The board rewards shows that stayed funny or emotionally resonant after their original run, not just shows with a strong first season. A cult classic with a complete arc ranks above a long runner that lost its voice.",
    aliases: ["cartoon network tier list", "cn shows tier list", "tier list cartoon network"],
    roster: [
      ["Adventure Time", "S"], ["Regular Show", "S"], ["Steven Universe", "S"],
      ["The Powerpuff Girls", "S"], ["Dexter's Laboratory", "S"],
      ["Samurai Jack", "S"], ["Courage the Cowardly Dog", "S"],
      ["Ed, Edd n Eddy", "A"], ["Johnny Bravo", "A"],
      ["Foster's Home for Imaginary Friends", "A"], ["Chowder", "A"],
      ["The Marvelous Misadventures of Flapjack", "A"], ["Ben 10", "A"],
      ["Teen Titans", "A"], ["Justice League", "A"],
      ["Batman: The Animated Series", "S"], ["Star Wars: The Clone Wars", "A"],
      ["OK K.O.! Let's Be Heroes", "B"], ["We Bare Bears", "B"],
      ["Craig of the Creek", "B"], ["Infinity Train", "B"],
      ["Over the Garden Wall", "S"], ["The Amazing World of Gumball", "A"],
      ["Teen Titans Go!", "B"], ["Uncle Grandpa", "C"], ["Clarence", "C"],
      ["Codename: Kids Next Door", "A"],
    ],
    faqs: [
      ["Why is Batman: The Animated Series on a Cartoon Network list?", "It aired on Cartoon Network and helped define the network's action block. The board treats it as part of the CN legacy, not as a Fox Kids exclusive."],
      ["Is Teen Titans Go! ranked low because it is bad?", "No. It is ranked lower because the board weights complete arcs and rewatch value. It is a successful show with a very different goal from the drama-first Teen Titans."],
    ],
  },
  {
    slug: "psu-tier-list",
    name: "PSU",
    term: "psu tier list",
    category: "tech",
    score: 22,
    about:
      "A PSU tier list ranks power supplies by electrical performance, protection behavior, build quality and warranty support. A cheap unit can work for years, but it is the one component that can take the rest of a build with it.",
    angle:
      "The board prioritizes stable voltage regulation, sensible protections and a warranty that is actually serviceable. RGB and wattage numbers do not move a unit up unless the electrical platform supports them.",
    aliases: ["psu tier list 2026", "power supply tier list", "tier list psu"],
    roster: [
      ["Corsair RM850x", "S"], ["Corsair RM1000x", "S"], ["Corsair HX1200", "S"],
      ["Seasonic Prime TX-1000", "S"], ["Seasonic Vertex GX-1000", "A"],
      ["Seasonic Focus GX-850", "A"], ["be quiet! Dark Power 13", "A"],
      ["be quiet! Straight Power 12", "A"], ["MSI MPG A1000G", "A"],
      ["MSI MEG Ai1300P", "A"], ["ASUS ROG Thor 1200P", "A"],
      ["ASUS TUF Gaming 850W", "B"], ["Thermaltake Toughpower GF3", "A"],
      ["Thermaltake Toughpower PF3", "B"], ["EVGA SuperNOVA G6", "A"],
      ["EVGA SuperNOVA G7", "B"], ["Super Flower Leadex VII", "A"],
      ["Super Flower Leadex VII Pro", "A"], ["NZXT C1200", "A"],
      ["NZXT C850", "B"], ["Cooler Master MWE Gold V2", "B"],
      ["XPG Core Reactor II", "B"], ["Lian Li Edge", "B"],
      ["FSP Hydro Ti Pro", "A"],
    ],
    faqs: [
      ["Is a higher wattage always better?", "No. A well-built 750W unit with good transient response can be safer than a cheap 1000W unit. The board ranks the platform, not the number on the box."],
      ["Why is a Tier A unit not automatically S?", "S is reserved for units with excellent electrical performance and fewer caveats at the price. Tier A is still a recommendation; the difference is the strength of the evidence."],
    ],
  },
];
