// Final batch of the 2026-10-27 curation pass: subjects where the roster is
// stable enough to publish without guessing. Everything else stays pending.

export const EXPANSION6_KEYWORDS = [
  {
    slug: "afk-arena",
    name: "AFK Arena",
    term: "afk arena tier list",
    category: "gaming",
    score: 22,
    contentUpdatedAt: "2026-12-07",
    seoTitle: "AFK Arena Tier List — 16 Core Heroes, Roles & Maker",
    seoDescription:
      "Shemira, Lucretia and Ainz head this AFK Arena tier list. Compare 16 heroes by role, vote live, or build and export your PNG with no login.",
    about:
      "AFK Arena is Lilith Games' faction-based idle RPG built around five-hero formations, energy batteries, and investment-gated hypercarries. A hero's real account value depends on how many campaign, King's Tower, and boss formations can use them without locking down three dedicated supports. This 16-hero starter board focuses on recognizable core carries, healers, tanks, and Dimensional staples so returning players and beginners can compare evergreen archetypes before rearranging tiers for their own box.",
    angle:
      "This starter board ranks 16 recognizable AFK Arena heroes by general progression flexibility, energy synergy, and how easily they slot into mixed-faction teams. Specialist heroes who require narrow faction pairings sit below multi-mode carries and universal energy supports. Separate live community votes let players register current-patch opinions independently.",
    aliases: ["tier list afk arena", "afk arena heroes tier list", "afk arena characters tier list"],
    roster: [
      { name: "Shemira", starter: "S", role: "Graveborn Mage", detail: "Iconic early-to-mid campaign carry whose self-sustain ultimate clears waves once leveled past 161; falls off at extreme late-game deficits compared to newer Awakened kits." },
      { name: "Lucretia", starter: "S", role: "Hypogean Ranger", detail: "Classic one-woman cheese carry who scales sharply as allies fall, turning low-investment filler teammates into massive attack and defense buffs." },
      { name: "Ainz Ooal Gown", starter: "S", role: "Dimensional Mage", detail: "Screen-wide burst nuker who anchors classic Dimensional cores when paired with Albedo and fast energy feeders for rapid first-ult wipes." },
      { name: "Albedo", starter: "S", role: "Dimensional Tank", detail: "Cornerstone Dimensional buffer whose Signature Item amplifies attack and defense for every Dimensional ally on the field while intercepting burst dives." },
      { name: "Shalltear", starter: "A", role: "Dimensional Warrior", detail: "Frontline bruiser with self-healing and sustain windows that thrive in extended Dimensional brawls and multi-team PvP rounds." },
      { name: "Rem", starter: "A", role: "Dimensional Warrior", detail: "Explosive melee cleave carry capable of shredding early campaign stages and Treasure Scramble lobbies with minimal ramp time once protected." },
      { name: "Emilia", starter: "A", role: "Dimensional Mage", detail: "High-tempo control and energy disruptor whose freeze openers buy fragile hypercarries the extra seconds needed to trigger ultimates." },
      { name: "Ivan", starter: "A", role: "Graveborn Support", detail: "Premier single-carry enabler who shields, pumps energy into, and amplifies the strongest allied damage dealer across campaign and boss fights." },
      { name: "Rosaline", starter: "A", role: "Lightbearer Support", detail: "Dedicated follow-up battery who doubles your main carry's ultimate cadence and remains one of the easiest ways to scale burst rotations." },
      { name: "Rowan", starter: "A", role: "Lightbearer Support", detail: "Universal energy cart support whose early +30 Signature Item accelerates almost every early and mid-game team's first ultimate cycle." },
      { name: "Belinda", starter: "A", role: "Lightbearer Mage", detail: "Reliable Lightbearer burst mage and attack buffer for early tower floors and boss comps before players transition into Awakened variants." },
      { name: "Lucius", starter: "A", role: "Lightbearer Tank", detail: "Team-wide shield and healing tank who stabilizes early campaign chapters and Arcane Labyrinth runs before high-deficit scaling overtakes flat shields." },
      { name: "Brutus", starter: "A", role: "Mauler Tank", detail: "Guaranteed immunity stall frontline who buys a predictable 7-second window at zero heavy investment so fragile backline carries can charge." },
      { name: "Tasi", starter: "A", role: "Wilder Support", detail: "Map-wide sleep and banish controller who neutralizes dangerous enemy carries and buys tempo in Wilder Tower and multi-stage clears." },
      { name: "Khasos", starter: "B", role: "Mauler Warrior", detail: "Life-leech aura bruiser with solid early Mauler Tower utility, though eclipsed in survivability and DPS by modern carries at higher deficits." },
      { name: "Nemora", starter: "B", role: "Wilder Support", detail: "Steady Wilder healer and charm disruptor whose 9/9 furniture charm still finds niche PvP and tower counters despite slower pacing." },
    ],
    sources: [
      { label: "AFK Arena Official Site (Lilith Games)", url: "https://afkarena.lilith.com/", checkedAt: "2026-12-07" },
      { label: "AFK Arena Wiki (Fandom CC BY-SA)", url: "https://afk-arena.fandom.com/wiki/Heroes", checkedAt: "2026-12-07" },
    ],
    faqs: [
      ["Why are Dimensional and support heroes ranked so high?", "Because universal enablers like Albedo, Rowan, and Ivan fit across multiple modes without needing four matched faction allies, while Dimensional carries deliver immediate multi-stage return once garrisoned."],
      ["Is this a tier list for AFK Journey?", "No. AFK Journey is a separate Lilith Games title with its own hex-grid combat and hero balance. Heroes and investments from AFK Arena do not transfer."],
      ["Does this board separate Campaign, Treasure Scramble, and Cursed Realm?", "This starter board reflects broad early-to-mid account flexibility across 16 classic heroes. Because endgame Cursed Realm and Nightmare Corridor metas shift with Awakened and Draconis releases, open the maker to filter or add Awakened heroes for your exact mode."],
      ["Can I add Awakened or Draconis heroes to my own AFK Arena tier list?", "Yes. Open the interactive maker on this page to drag these 16 heroes, type Awakened Belinda, Awakened Shemira, Liberta, or any current hero into the tray, and export a 1400 px PNG or public share link with no sign-up."],
    ],
  },
  {
    slug: "mcoc",
    name: "Marvel Contest of Champions",
    term: "mcoc tier list",
    category: "gaming",
    score: 18,
    about:
      "Marvel Contest of Champions is a fighting game built around champion abilities, buffs and node matchups. A champion that is strong in one matchup can be useless against a node that punishes their damage type.",
    angle:
      "This board ranks champions by general questing value and how many nodes they can handle. A champion that needs a specific synergy team sits below one that works alone.",
    aliases: ["tier list mcoc", "mcoc champions tier list", "marvel contest of champions tier list"],
    roster: [
      ["Doctor Doom", "S"], ["Ghost Rider", "S"], ["Blade", "S"], ["Apocalypse", "S"],
      ["Wolverine", "A"], ["Magneto", "A"], ["Spider-Man", "A"], ["Iron Man", "A"],
      ["Captain America", "A"], ["Hulk", "A"], ["Thor", "A"], ["Venom", "A"],
      ["Corvus Glaive", "A"], ["Archangel", "A"], ["Human Torch", "A"], ["Silver Surfer", "A"],
    ],
    faqs: [
      ["Is this a tier list for Alliance War?", "It is a general questing board. Alliance War adds nodes and bans that change the ranking; a separate war board would be a different page."],
      ["Why is Doctor Doom S tier?", "Because he brings damage, control and utility in one kit. A champion that only does one of those needs a team built around them."],
    ],
  },
  {
    slug: "undertale-adventures-x",
    name: "Undertale Adventures X",
    term: "undertale adventures x tier list",
    seoTitle: 'Undertale Adventures X Tier List — All 16 Characters',
    seoDescription: 'Sans, Papyrus and Frisk head this Undertale Adventures X tier list. All 16 characters with starter tiers, community votes and a free maker — no login.',
    category: "gaming",
    score: 15,
    about:
      "Undertale Adventures X is a fan-made Roblox RPG that uses Undertale characters, attacks and story beats. Characters differ in damage, range and how forgiving their attack pattern is.",
    angle:
      "This board ranks characters by general PvE value and ease of use. A character that needs perfect timing sits below one that can clear a wave without a rare item.",
    aliases: ["tier list undertale adventures x", "undertale adventures x characters tier list", "uax tier list"],
    roster: [
      ["Sans", "S"], ["Papyrus", "S"], ["Frisk", "S"], ["Chara", "S"],
      ["Flowey", "A"], ["Toriel", "A"], ["Asgore", "A"], ["Undyne", "A"],
      ["Alphys", "A"], ["Mettaton", "A"], ["Napstablook", "A"], ["Muffet", "A"],
      ["Grillby", "B"], ["Gaster", "A"], ["Asriel Dreemurr", "A"], ["Temmie", "B"],
    ],
    faqs: [
      ["Is this an official Undertale game?", "No. It is a fan-made Roblox game. The characters come from Undertale, but the balance is the project's own."],
      ["Why are the skeletons at the top?", "Because their kits combine range and damage without a long setup. A character that needs a rare item to function is a worse general pick."],
    ],
  },
  {
    slug: "rov",
    name: "ROV",
    term: "rov tier list",
    category: "gaming",
    score: 15,
    about:
      "ROV (Arena of Valor) is a mobile MOBA with a hero pool built around lane roles, jungle pressure and teamfight ultimates. A hero that is strong in one role can be a poor flex pick.",
    angle:
      "This board ranks heroes by ranked-ladder consistency and role flexibility. A hero that only works with one specific composition sits below one that can be drafted early.",
    aliases: ["tier list rov", "rov heroes tier list", "arena of valor tier list"],
    roster: [
      ["Nakroth", "S"], ["Butterfly", "S"], ["Violet", "S"], ["Tel'Annas", "S"],
      ["Lauriel", "A"], ["Tulen", "A"], ["Murad", "A"], ["Airi", "A"],
      ["Krixi", "A"], ["Yorn", "A"], ["Zephys", "A"], ["Raz", "A"],
      ["Lindis", "A"], ["Slimz", "A"], ["Alice", "A"], ["Thane", "A"],
    ],
    faqs: [
      ["Is ROV the same as Arena of Valor?", "ROV is the regional name for Arena of Valor in several markets. The hero pool is shared, though balance patches can differ by server."],
      ["Why is Nakroth S tier?", "Because his mobility lets him create pressure without a team commitment. A hero that needs a setup to engage is easier to play around."],
    ],
  },
];
