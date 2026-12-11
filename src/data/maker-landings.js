// Keyword landings for "<game> tier list maker". Each one opens the existing
// roster in the paid maker. The ranking board at /tier-list/<board> stays the
// comparison page; these URLs are the "I want to build one" pages.

export const MAKER_LANDINGS = [
  {
    slug: "league-of-legends-tier-list-maker",
    board: "league-of-legends",
    h1: "League of Legends Tier List Maker",
    seoTitle: "League of Legends Tier List Maker",
    seoDescription:
      "Rank League of Legends champions on a live S–F board. Start from the current roster, save your own order, and export a watermark-free 4K PNG from $19.",
    lede:
      "This is the maker for people who already know the champions and want their own patch order: solo queue, one role, or a clash draft. The public board stays a comparison. The editor below is yours, and a watermark-free 4K PNG starts at $19.",
    audience:
      "Players and creators who search for a League of Legends tier list maker because a static champion ranking is not the board they want to post.",
    llms: "Editable League of Legends champion board. Free 1400 px PNG, watermark-free 4K from $19.",
    criteria: [
      ["Pick one lane or queue first", "Solo queue blind picks, flex five-stacks, and Clash drafts reward completely different champions. Name the queue in your board title before moving icons."],
      ["Separate blind-pick safety from counter value", "A champion who survives every lane matchup belongs in a different row than a situational counter-pick that only shines last rotation."],
      ["Judge reliability at your rank bracket", "High-ceiling skirmishers and simple front-to-back teamfighters trade places depending on mechanical execution and team coordination."],
    ],
    faqs: [
      ["Who is this League of Legends tier list maker for?", "Anyone who wants to rank champions themselves: a role, a patch, or a clash draft. The public page is a comparison. This editor starts from that roster and saves a separate board."],
      ["Does building a board change the public League ranking?", "No. Save and share keep your order. Community votes on the champion page are a different board."],
      ["What does the $19 export include?", "The free PNG is 1400 px. A one-time 4K pack from $19, or the $49 Creator Lifetime pack, exports the same board at 3850 px without the credit line."],
      ["Can I add champions that are missing?", "Yes. Add a name in the tray, then place it. The starter roster is an editorial set, not a promise that every champion is already on it."],
    ],
    aliases: ["lol-tier-list-maker", "league-of-legends-maker"],
  },
  {
    slug: "ssbu-tier-list-maker",
    board: "smash-ultimate",
    h1: "SSBU Tier List Maker",
    seoTitle: "SSBU Tier List Maker",
    seoDescription:
      "Build a Super Smash Bros. Ultimate tier list from the fighter roster. Drag or tap fighters into S–F, share the board, and export a 4K PNG from $19.",
    lede:
      "SSBU here means Super Smash Bros. Ultimate. This page is for players who want to rank the cast themselves, online or for bracket, instead of only reading someone else's list. The editor opens on that roster. A watermark-free 4K PNG starts at $19.",
    audience:
      "Smash players and commentators who search \"ssbu tier list maker\" because they want a board they can reorder and post.",
    llms: "Editable Super Smash Bros. Ultimate fighter board. Free 1400 px PNG, watermark-free 4K from $19.",
    criteria: [
      ["Declare offline bracket or Wi-Fi rules", "Input delay changes projectile zoning, reaction tech-chases, and burst options enough to move fighters by two full tiers."],
      ["Weigh matchup spread against solo viability", "Some top fighters win nearly every matchup solo, while others need a secondary pocket pick to cover two terrible stages or zoners."],
      ["Separate recovery safety from advantage state", "Explosive combo trees look S-tier on clips, whereas surviving offstage pressure decides three-stock tournament sets."],
    ],
    faqs: [
      ["What does SSBU mean on this page?", "Super Smash Bros. Ultimate. The roster and the save target are the Smash Ultimate board, under the name people type when they want a maker."],
      ["Is this an official Nintendo ranking?", "No. The starter order is an editorial opinion plus community votes on the fighter page. Your saved board is a separate list."],
      ["Can I rank for online rules instead of bracket?", "Yes. Move fighters in the editor. Saving does not overwrite the public tournament-oriented board."],
      ["How do I get a clean image for a video or post?", "Download the free 1400 px PNG, or unlock the watermark-free 3850 px export from $19. The price is on the button in the editor."],
    ],
    aliases: ["smash-ultimate-tier-list-maker", "smash-ultimate-maker", "ssbu-maker"],
  },
  {
    slug: "sf6-tier-list-maker",
    board: "sf6",
    h1: "SF6 Tier List Maker",
    seoTitle: "SF6 Tier List Maker",
    seoDescription:
      "Make a Street Fighter 6 tier list from the character roster. Place the cast in S–F, save your own order, and export a watermark-free 4K PNG from $19.",
    lede:
      "SF6 means Street Fighter 6. Use this when you want your own character order for ranked, a local scene, or a patch you actually play, not a list someone else froze. The editor starts from the SF6 roster. A watermark-free 4K PNG starts at $19.",
    audience:
      "Fighting-game players who search for an SF6 tier list maker so they can publish their own character order.",
    llms: "Editable Street Fighter 6 character board. Free 1400 px PNG, watermark-free 4K from $19.",
    criteria: [
      ["State Classic or Modern control context", "Instant supers and one-button anti-airs shift mid-level ranked matchups differently than Master-rate tournament sets."],
      ["Judge Drive gauge economy and corner carry", "Characters who convert stray pokes into Drive Rush corner throw loops dictate the pace of First-to-2 and First-to-3 sets."],
      ["Account for burnout defense", "Invincible reversals, reliable level-1 supers, and neutral skip resistance separate tournament staples from volatile glass cannons."],
    ],
    faqs: [
      ["Is this a Street Fighter 6 tier list maker?", "Yes. SF6 is Street Fighter 6. The characters and the save target are that board."],
      ["Will my board replace the public character ranking?", "No. The public page keeps its own votes. Save stores your order separately."],
      ["What is free, and what is the $19?", "Ranking, sharing, and a 1400 px PNG are free. The $19 pack is the watermark-free 3850 px export. It is a one-time purchase, listed in the editor."],
      ["Can I label a board for a specific patch?", "Yes. Rename the title before you save, and add characters the starter roster does not show yet."],
    ],
    aliases: ["street-fighter-6-tier-list-maker", "sf6-maker", "street-fighter-6-maker"],
  },
  {
    slug: "umamusume-tier-list-maker",
    board: "umamusume",
    h1: "Umamusume Tier List Maker",
    seoTitle: "Umamusume Tier List Maker — S to F Trainee Board",
    seoDescription:
      "Rank Umamusume trainees across S–F tiers by distance or running style. Save your own order, share a link, and export a 4K PNG from $19.",
    lede:
      "Use this maker to sort Umamusume Pretty Derby trainees for Champions Meeting distances, Team Trials slots, or favourite character designs. Your board stays separate from the public community vote, and watermark-free 4K PNG exports start at $19.",
    audience:
      "Trainers and creators searching for an Umamusume tier list maker to share distance-specific or personal trainee boards.",
    llms: "Editable Umamusume Pretty Derby trainee board. Free 1400 px PNG, watermark-free 4K from $19.",
    criteria: [
      ["Name the track distance and surface", "A top Sprint or Dirt trainee will not share a tier with a Long-distance specialist. Put Mile, Medium, Long, or Team Trials in the board title."],
      ["Group or judge by running style", "Front Runners, Pace Chasers, Late Surgers, and End Closers trigger unique acceleration skills at different phases of the final corner."],
      ["Keep trainees separate from support cards", "Trainee aptitude and inheritable unique skills solve a different problem than support card stat training; add custom items if you want a support deck board."],
    ],
    faqs: [
      ["What roster loads in this Umamusume tier list maker?", "It opens the published Umamusume trainee starter roster in the interactive S–F editor so you can drag or tap characters into your own order immediately."],
      ["Does saving my trainee list overwrite the community Umamusume board?", "No. The public comparison board at /tier-list/umamusume keeps its own community votes, while your saved link stores your exact arrangement."],
      ["Can I add newly released trainees or outfits?", "Yes. Type any trainee, alt outfit, or support card name in the maker tray, upload same-origin art if needed, and place it into any row."],
      ["What is the difference between the free PNG and the $19 export?", "Every board downloads free at 1400 px with no account. Unlocking the one-time $19 4K pack or $49 Creator Lifetime pack exports 3850 px watermark-free PNGs."],
    ],
    aliases: ["uma-musume-tier-list-maker", "umamusume-maker", "uma-musume-maker"],
  },
  {
    slug: "wuwa-tier-list-maker",
    board: "wuthering-waves",
    h1: "WuWa Tier List Maker",
    seoTitle: "WuWa Tier List Maker — Wuthering Waves S–F Board",
    seoDescription:
      "Build a Wuthering Waves (WuWa) Resonator tier list on a live S–F board. Reorder the cast, share your link, and export a 4K PNG from $19.",
    lede:
      "WuWa stands for Wuthering Waves. Open the Resonator roster below to build your own S–F order for single-target bosses, multi-wave endgame clears, or F2P weapon baselines without touching the public ranking. Clean 4K PNG exports start at $19.",
    audience:
      "Rovers and guide makers searching \"wuwa tier list maker\" to publish custom Resonator rankings by mode or investment level.",
    llms: "Editable Wuthering Waves (WuWa) Resonator board. Free 1400 px PNG, watermark-free 4K from $19.",
    criteria: [
      ["Split boss timers from multi-wave modes", "Burst hypercarries built for single-target boss windows rank differently than wide-area Resonators built for continuous wave clearing."],
      ["Evaluate Main DPS, Sub-DPS, and Sustain in role", "Outro skill amplification, Concerto generation speed, and team-wide healing belong on distinct yardsticks rather than raw personal damage alone."],
      ["State your sequence and weapon baseline", "Clarify whether five-star Resonators are judged at S0 with standard four-star weapons or with signature weapons and Resonance Chain copies."],
    ],
    faqs: [
      ["What does WuWa mean on this maker page?", "WuWa is the community shorthand for Wuthering Waves. This page loads the Wuthering Waves Resonator board directly into the tier list editor."],
      ["Can I rank Resonators at S0 F2P investment?", "Yes. Rename the board title to state your S0 or signature-weapon rule, reorder the cast across S–F, and save a shareable URL."],
      ["Can I add upcoming Resonators that are not on the starter list?", "Yes. Add custom names in the unranked tray at the bottom of the editor and drag them into any tier."],
      ["Do I need an account to download my WuWa tier list?", "No account is required for ranking, sharing links, or downloading the free 1400 px PNG. Watermark-free 3850 px 4K exports start at $19 one-time."],
    ],
    aliases: ["wuthering-waves-tier-list-maker", "wuwa-maker", "wuthering-waves-maker"],
  },
  {
    slug: "valorant-agent-tier-list-maker",
    board: "valorant",
    h1: "Valorant Agent Tier List Maker",
    seoTitle: "Valorant Agent Tier List Maker — S to F Board",
    seoDescription:
      "Rank Valorant agents from S to F for solo queue, map pools, or team comps. Save your own board, share it free, or export a 4K PNG from $19.",
    lede:
      "Rank the Valorant agent roster for ranked solo queue, Premier five-stacks, or a single map without editing the public community board. Drag Duelists, Initiators, Controllers, and Sentinels into S–F, share free, or export a watermark-free 4K PNG from $19.",
    audience:
      "Players, coaches, and streamers who search for a Valorant agent tier list maker to post map-specific or ranked agent boards.",
    llms: "Editable Valorant agent board across Duelist, Initiator, Controller and Sentinel roles. Free 1400 px PNG, watermark-free 4K from $19.",
    criteria: [
      ["Separate ranked solo queue from coordinated five-stacks", "Self-sufficient Duelists and clutch Clove-style smokes climb in solo queue, whereas double-initiator exec setups shine with rehearsed comms."],
      ["Anchor the board to the active map geometry", "Long sightlines and open mid lanes demand dome smokes or wall controllers differently than tight two-site choke maps."],
      ["Judge utility floor when aim is cold", "Info darts, flank traps, and post-plant mollies deliver consistent round value even when entry duels go fifty-fifty."],
    ],
    faqs: [
      ["Does this Valorant agent tier list maker include every role?", "Yes. The starter roster spans Duelists, Initiators, Controllers, and Sentinels from the Valorant board, and you can add any newly released agent in the tray."],
      ["Will saving a map-specific board affect the main Valorant ranking?", "No. Community votes stay on /tier-list/valorant. Every board saved here gets its own independent link."],
      ["Can streamers export a high-resolution image for overlays or thumbnails?", "Yes. The 1400 px PNG is free with no login, and watermark-free 3850 px 4K exports are available from a $19 one-time pack."],
      ["Can I rename the S–F tier labels for agent roles or buy-round value?", "Yes. Edit the board title and arrange agents however your video, coaching review, or watch-party segment needs."],
    ],
    aliases: ["valorant-tier-list-maker", "valorant-agents-tier-list-maker", "valorant-maker"],
  },
  {
    slug: "aion-2-tier-list-maker",
    path: "/aion-2-tier-list-maker",
    board: null,
    subjectName: "Aion 2",
    category: "gaming",
    h1: "Aion 2 Tier List Maker",
    seoTitle: "Aion 2 Tier List Maker — Rank All 8 Classes S–F",
    seoDescription:
      "Build your Aion 2 tier list with all 8 core classes pre-loaded. Filter by PvE Dungeon, Solo Leveling, or Abyss PvP, drag into S–F, and export PNGs.",
    lede:
      "Create and share your own Aion 2 tier list across all eight Daeva classes: Gladiator, Templar, Assassin, Ranger, Sorcerer, Spiritmaster, Cleric, and Chanter. Toggle PvE Dungeon, Solo Leveling, or Abyss PvP tags to focus your tier list Aion 2 ranking, share a link free, or export a 4K PNG from $19.",
    audience:
      "MMORPG players, legion leaders, and guide creators searching \"aion 2 tier list\" or \"tier list aion 2\" who want an interactive class board sorted by endgame mode.",
    llms: "Interactive Aion 2 class tier list maker with all 8 Daeva classes and PvE Dungeon, Solo Leveling, and Abyss PvP filters. Free 1400 px PNG, 4K from $19.",
    filterTags: ["PvE Dungeon", "Solo Leveling", "Abyss PvP"],
    presetItems: [
      { name: "Gladiator", starter: "S", tags: ["PvE Dungeon", "Solo Leveling", "Abyss PvP"] },
      { name: "Cleric", starter: "S", tags: ["PvE Dungeon", "Solo Leveling", "Abyss PvP"] },
      { name: "Templar", starter: "A", tags: ["PvE Dungeon", "Abyss PvP"] },
      { name: "Assassin", starter: "A", tags: ["PvE Dungeon", "Abyss PvP"] },
      { name: "Sorcerer", starter: "A", tags: ["PvE Dungeon", "Abyss PvP"] },
      { name: "Ranger", starter: "B", tags: ["Solo Leveling", "Abyss PvP"] },
      { name: "Chanter", starter: "B", tags: ["PvE Dungeon", "Solo Leveling"] },
      { name: "Spiritmaster", starter: "C", tags: ["Solo Leveling", "Abyss PvP"] },
    ],
    criteria: [
      ["Separate PvE Dungeon utility from Abyss PvP burst", "Templar mitigation and Cleric cleanse anchor dungeon clear speed, while Assassin stealth openers and Ranger kiting dominate open-air Abyss skirmishes."],
      ["Judge Solo Leveling sustain on fresh servers", "Spiritmaster elemental summons, Cleric self-heals, and Chanter recovery mantras chain quests with zero downtime compared with gear-dependent melee classes."],
      ["Note group synergy vs solo duel power", "Chanter offensive mantras and Spiritmaster buff strips multiply a full party far beyond what personal dummy DPS suggests."],
    ],
    faqs: [
      ["Which classes are pre-loaded in this Aion 2 tier list maker?", "All eight core Daeva classes are pre-loaded across S through C starter rows: Gladiator, Templar, Assassin, Ranger, Sorcerer, Spiritmaster, Cleric, and Chanter. Drag or tap any class into S–F or add custom weapon builds below."],
      ["How do the PvE Dungeon, Solo Leveling, and Abyss PvP filter tags work?", "Click a mode tag above the board to highlight classes tagged for PvE Dungeon, Solo Leveling, or Abyss PvP, then drag cards into your own tier order for that content."],
      ["Is this an official NCSoft Aion 2 class ranking?", "No. The starter layout is an editable draft so your board does not open empty. Every saved board generates its own shareable URL."],
      ["Can I download a clean Aion 2 tier list image without an account?", "Yes. Downloading a 1400 px PNG and copying a share link are free with no sign-up. One-time 3850 px watermark-free 4K exports start at $19."],
    ],
    aliases: ["aion-2-maker", "aion2-tier-list-maker", "tier-list-aion-2", "aion-2-tier-list", "aion-2-class-tier-list-maker"],
  },
  {
    slug: "wow-forever-tier-list-maker",
    path: "/wow-forever-tier-list-maker",
    board: "wow-forever",
    subjectName: "WoW Forever",
    category: "gaming",
    h1: "WoW Forever Tier List Maker",
    seoTitle: "WoW Forever Tier List Maker — Classic+ Class Specs",
    seoDescription:
      "Rank WoW Forever Classic+ classes and specs across S–F by Raid DPS, Tank, Healer, or PvP. Drag presets, share a link, or export a 4K PNG from $19.",
    lede:
      "Build a custom WoW Forever tier list for Classic+ progression raids, dungeons, or battlegrounds. Every core class spec — from Warrior Fury and Protection to Mage Frost/Fire and Paladin Holy/Ret/Prot — starts pre-loaded with Raid DPS, Tank, Healer, and PvP filter tags.",
    audience:
      "Classic+ raid leaders and players searching \"forever tier list\", \"tier list wow forever\", or \"wow forever class tier list\" to publish spec-level rankings.",
    llms: "Editable WoW Forever Classic+ class specialization board with Raid DPS, Tank, Healer, and PvP filters. Free 1400 px PNG, watermark-free 4K from $19.",
    filterTags: ["Raid DPS", "Tank", "Healer", "PvP"],
    presetItems: [
      { name: "Warrior (Fury)", starter: "S", tags: ["Raid DPS"] },
      { name: "Warrior (Protection)", starter: "S", tags: ["Tank"] },
      { name: "Paladin (Holy)", starter: "S", tags: ["Healer", "PvP"] },
      { name: "Priest (Holy)", starter: "S", tags: ["Healer"] },
      { name: "Mage (Frost)", starter: "A", tags: ["Raid DPS", "PvP"] },
      { name: "Mage (Fire)", starter: "A", tags: ["Raid DPS"] },
      { name: "Rogue", starter: "A", tags: ["Raid DPS", "PvP"] },
      { name: "Shaman (Restoration)", starter: "A", tags: ["Healer", "PvP"] },
      { name: "Warlock", starter: "A", tags: ["Raid DPS", "PvP"] },
      { name: "Paladin (Protection)", starter: "B", tags: ["Tank"] },
      { name: "Paladin (Retribution)", starter: "B", tags: ["Raid DPS", "PvP"] },
      { name: "Hunter", starter: "B", tags: ["Raid DPS", "PvP"] },
      { name: "Druid (Restoration)", starter: "B", tags: ["Healer", "PvP"] },
      { name: "Druid (Feral)", starter: "B", tags: ["Tank", "Raid DPS", "PvP"] },
      { name: "Priest (Shadow)", starter: "C", tags: ["Raid DPS", "PvP"] },
      { name: "Shaman (Enhancement)", starter: "C", tags: ["Raid DPS", "PvP"] },
      { name: "Druid (Balance)", starter: "D", tags: ["Raid DPS", "PvP"] },
    ],
    criteria: [
      ["Weight raid-wide buffs alongside personal DPS", "Totems, blessings, curses, and innervate slots earn raid spots in Classic+ progression even when pure melee parses top the meter."],
      ["Filter by Raid DPS, Tank, Healer, or PvP before grading", "Comparing a Protection tank directly against a Fire Mage muddies a 40-man roster chart; toggle a role tag or rename your board for one role."],
      ["Specify gear phase and mana sustain length", "Early pre-BiS dungeon gear favors Frost Mage control and Hunter base damage, while late tier scaling unlocks Fury Warrior and Fire Mage ceilings."],
    ],
    faqs: [
      ["What specs are included in this WoW Forever tier list maker?", "It pre-loads Classic+ class specializations across S–D starter rows: Warrior (Fury/Protection), Mage (Frost/Fire), Paladin (Holy/Retribution/Protection), Priest (Holy/Shadow), Rogue, Warlock, Hunter, Druid (Restoration/Feral/Balance), and Shaman (Restoration/Enhancement)."],
      ["Does saving my Forever tier list change the community WoW Forever board?", "No. Community votes stay on /tier-list/wow-forever, while saving here creates a standalone shareable link for your guild or video."],
      ["Can I filter by Raid DPS, Tank, Healer, or PvP?", "Yes. Use the role filter chips above the tier rows to highlight specs for Raid DPS, Tank, Healer, or PvP while dragging cards into S through F."],
      ["How much does exporting a WoW Forever tier list PNG cost?", "Standard 1400 px PNG downloads and shareable links are 100% free with no account. Watermark-free 3850 px 4K exports start at $19 one-time."],
    ],
    aliases: ["forever-tier-list-maker", "tier-list-wow-forever-maker", "wow-forever-class-tier-list-maker", "wow-forever-maker", "forever-maker"],
  },
  {
    slug: "anime-zero-tier-list-maker",
    path: "/anime-zero-tier-list-maker",
    board: "anime-zero",
    subjectName: "Anime Zero",
    category: "gaming",
    h1: "Anime Zero Tier List Maker",
    seoTitle: "Anime Zero Tier List Maker — Weapons, Traits & PvP",
    seoDescription:
      "Build an Anime Zero tier list for weapons, traits, and bloodlines across PvE Boss, Arena PvP, and Grinding. Free S–F board and 4K PNG export from $19.",
    lede:
      "Rank Anime Zero weapons, traits, and bloodlines on a live S–F tier board. Filter picks by PvE Boss damage, Arena PvP combos, or AFK Grinding speed, drag cards into your own patch order, and share a link or export a 4K PNG from $19.",
    audience:
      "Roblox players and showcase creators searching \"tier list anime zero\" or \"anime zero tier list\" who want an editable weapon, trait, and bloodline board.",
    llms: "Interactive Anime Zero weapon, trait, and bloodline tier list maker with PvE Boss, Arena PvP, and Grinding filters. Free 1400 px PNG, 4K from $19.",
    filterTags: ["PvE Boss", "Arena PvP", "Grinding"],
    presetItems: [
      { name: "Shadow Monarch", starter: "S", tags: ["PvE Boss", "Grinding", "Arena PvP"] },
      { name: "Void Arbiter", starter: "S", tags: ["PvE Boss", "Arena PvP"] },
      { name: "Solar Radiance", starter: "S", tags: ["Grinding", "PvE Boss"] },
      { name: "Monarch Trait", starter: "S", tags: ["PvE Boss", "Arena PvP", "Grinding"] },
      { name: "Crimson Eclipse", starter: "A", tags: ["PvE Boss", "Arena PvP"] },
      { name: "Cursed King", starter: "A", tags: ["Arena PvP", "PvE Boss"] },
      { name: "Divine Emperor", starter: "A", tags: ["PvE Boss", "Grinding"] },
      { name: "Astral Blossom", starter: "A", tags: ["Grinding", "Arena PvP"] },
      { name: "Sovereign Bloodline", starter: "A", tags: ["PvE Boss", "Arena PvP"] },
      { name: "Inferno Prince", starter: "B", tags: ["Grinding", "PvE Boss"] },
      { name: "Silver Calamity", starter: "B", tags: ["Arena PvP", "Grinding"] },
      { name: "Dragon Eclipse", starter: "B", tags: ["PvE Boss", "Grinding"] },
      { name: "Overdrive Trait", starter: "B", tags: ["Grinding", "PvE Boss"] },
      { name: "Mochi Commander", starter: "C", tags: ["Arena PvP", "Grinding"] },
      { name: "Cataclysm", starter: "C", tags: ["Grinding"] },
      { name: "Eclipse Bloodline", starter: "C", tags: ["Arena PvP", "Grinding"] },
      { name: "Thunder Prodigy", starter: "D", tags: ["Grinding"] },
      { name: "Rubber Man", starter: "D", tags: ["Grinding", "Arena PvP"] },
    ],
    criteria: [
      ["Split single-target PvE Boss DPS from wave Grinding", "Wide AoE clearers like Solar Radiance farm story waves effortlessly, whereas burst kits like Void Arbiter shine on high-HP raid bosses."],
      ["Judge Arena PvP by iframe priority and stun confirm", "Fast startup hitboxes and iframe counters win 1v1 Arena sets even when raw PvE damage multipliers look lower on paper."],
      ["State whether weapons are paired with mythic traits", "Cooldown and crit traits reshape weapon scaling; add new update weapons or bloodlines in the tray so viewers know your exact build."],
    ],
    faqs: [
      ["What items come pre-loaded in this Anime Zero tier list maker?", "It pre-loads top Anime Zero weapons (including Shadow Monarch, Void Arbiter, Solar Radiance, Crimson Eclipse, and Cursed King) alongside popular trait and bloodline archetypes across S–D starter rows."],
      ["Can I add new update weapons, traits, or accessories?", "Yes. Type any newly dropped weapon, trait, or bloodline into the Add item box below the tray and drag it straight into S through F."],
      ["Does saving here overwrite the public Anime Zero weapon board?", "No. The comparison page at /tier-list/anime-zero keeps its own community votes, while your saved maker board gets an independent share URL."],
      ["Is PNG export free for YouTube thumbnails and Discord guides?", "The 1400 px PNG download and share link are free with no login. Creators needing crisp 3850 px watermark-free 4K or transparent PNGs can unlock packs from $19."],
    ],
    aliases: ["tier-list-anime-zero-maker", "anime-zero-maker", "anime-zero-weapon-tier-list-maker"],
  },
  {
    slug: "deadlock-tier-list-maker",
    path: "/deadlock-tier-list-maker",
    board: "deadlock",
    subjectName: "Deadlock",
    category: "gaming",
    h1: "Deadlock Tier List Maker",
    seoTitle: "Deadlock Tier List Maker — S to F Hero Roster Board",
    seoDescription:
      "Rank all 22 Valve Deadlock heroes across S–F tiers by Lane, Carry, or Support role. Reorder the roster, share a link, or export a 4K PNG from $19.",
    lede:
      "Sort Valve's Deadlock hero roster — from Abrams, Dynamo, Haze, and Seven to Mirage, Lash, Pocket, and Yamato — on an interactive S–F board. Filter heroes by Lane pressure, late-game Carry scaling, or teamfight Support utility, share free, or export a 4K PNG from $19.",
    audience:
      "Players, stack captains, and creators searching \"tier list deadlock\" or \"deadlock hero tier list\" to publish patch-specific hero rankings.",
    llms: "Editable Valve Deadlock 22-hero tier list maker with Lane, Carry, and Support filters. Free 1400 px PNG, watermark-free 4K from $19.",
    filterTags: ["Lane", "Carry", "Support"],
    presetItems: [
      { name: "Abrams", starter: "S", tags: ["Lane", "Carry"] },
      { name: "Dynamo", starter: "S", tags: ["Support", "Lane"] },
      { name: "Haze", starter: "S", tags: ["Carry"] },
      { name: "Seven", starter: "S", tags: ["Carry", "Lane"] },
      { name: "Bebop", starter: "A", tags: ["Lane", "Support"] },
      { name: "Infernus", starter: "A", tags: ["Carry", "Lane"] },
      { name: "Ivy", starter: "A", tags: ["Support", "Carry"] },
      { name: "Kelvin", starter: "A", tags: ["Support", "Lane"] },
      { name: "Lash", starter: "A", tags: ["Lane", "Carry"] },
      { name: "Pocket", starter: "A", tags: ["Lane", "Carry"] },
      { name: "Shiv", starter: "A", tags: ["Lane", "Carry"] },
      { name: "Wraith", starter: "A", tags: ["Carry", "Lane"] },
      { name: "Lady Geist", starter: "B", tags: ["Lane", "Carry"] },
      { name: "Mirage", starter: "B", tags: ["Lane", "Support"] },
      { name: "Mo & Krill", starter: "B", tags: ["Lane", "Support"] },
      { name: "Paradox", starter: "B", tags: ["Support", "Lane"] },
      { name: "Viscous", starter: "B", tags: ["Support", "Lane"] },
      { name: "Warden", starter: "B", tags: ["Lane", "Carry"] },
      { name: "Yamato", starter: "B", tags: ["Lane", "Carry"] },
      { name: "Grey Talon", starter: "C", tags: ["Lane", "Carry"] },
      { name: "McGinnis", starter: "C", tags: ["Support", "Lane"] },
      { name: "Vindicta", starter: "D", tags: ["Carry", "Lane"] },
    ],
    criteria: [
      ["Separate first-10-minute Lane priority from 35k-soul Carry scaling", "Solo and duo lane bullies secure early Guardians and soul leads, whereas hypercarries like Haze and Seven spike after core spirit or gun thresholds."],
      ["Value pick potential and teamfight Support ultimates", "Dynamo Black Hole, Kelvin Dome, and Paradox Swap win Patron fights even on low soul economy."],
      ["Date your Deadlock board to the active balance patch", "Hero Labs additions and bi-weekly soul economy tweaks move heroes rapidly; put the patch date in your board title before exporting."],
    ],
    faqs: [
      ["Which heroes are pre-loaded in this Deadlock tier list maker?", "All 22 core Deadlock heroes are pre-placed across S–D starter rows: Abrams, Bebop, Dynamo, Grey Talon, Haze, Infernus, Ivy, Kelvin, Lady Geist, Lash, McGinnis, Mirage, Mo & Krill, Paradox, Pocket, Seven, Shiv, Vindicta, Viscous, Warden, Wraith, and Yamato."],
      ["Can I add Hero Labs characters or custom builds?", "Yes. Type any new Hero Labs character or gun/spirit build variant into the Add item input below the board and drag it into S through F."],
      ["Will saving my Deadlock hero tier list overwrite the community ranking?", "No. Public votes stay on /tier-list/deadlock. Your saved board gets its own shareable link so your stack can review or remix it."],
      ["What comes with the free export vs the $19 4K pack?", "Ranking, share links, and 1400 px PNG downloads are free without an account. One-time packs from $19 unlock watermark-free 3850 px 4K and transparent stream overlay PNGs."],
    ],
    aliases: ["tier-list-deadlock-maker", "deadlock-hero-tier-list-maker", "deadlock-maker", "deadlock-character-tier-list-maker"],
  },
  {
    slug: "vox-seas-fruit-tier-list-maker",
    path: "/vox-seas-fruit-tier-list-maker",
    board: "vox-seas-fruit",
    subjectName: "Vox Seas Fruits",
    category: "gaming",
    h1: "Vox Seas Fruit Tier List Maker",
    seoTitle: "Vox Seas Fruit Tier List Maker — 15 Devil Fruits",
    seoDescription:
      "Rank all 15 Vox Seas Devil Fruits from Zen and Orbit to Thorn across S–F tiers by Grinding, Boss Raids, or PvP Bounty. Free PNG or 4K from $19.",
    lede:
      "Build your own Roblox Vox Seas Devil Fruit tier list with all 15 documented fruits pre-loaded across S–D starter rows. Filter by island Grinding, Boss Raids, or PvP Bounty combos, save a share link free, or export a watermark-free 4K PNG from $19.",
    audience:
      "Roblox Vox Seas players and creators searching \"vox seas fruit tier list\" who want to publish their own Update 0.5 grinding or PvP bounty fruit rankings.",
    llms: "Editable Roblox Vox Seas 15-fruit tier list maker with Grinding, Boss Raids, and PvP Bounty filters. Free 1400 px PNG, watermark-free 4K from $19.",
    filterTags: ["Grinding", "Boss Raids", "PvP Bounty"],
    presetItems: [
      { name: "Zen", starter: "S", tags: ["PvP Bounty", "Boss Raids"] },
      { name: "Orbit", starter: "S", tags: ["Grinding", "PvP Bounty"] },
      { name: "Mirror", starter: "S", tags: ["PvP Bounty", "Boss Raids"] },
      { name: "Eclipse", starter: "A", tags: ["Boss Raids", "PvP Bounty"] },
      { name: "Shine", starter: "A", tags: ["Grinding", "Boss Raids"] },
      { name: "Frozen", starter: "A", tags: ["PvP Bounty", "Grinding"] },
      { name: "Vulcanic", starter: "A", tags: ["Grinding", "Boss Raids"] },
      { name: "Blaze", starter: "B", tags: ["Grinding", "Boss Raids"] },
      { name: "Divide", starter: "B", tags: ["PvP Bounty", "Grinding"] },
      { name: "Dust", starter: "B", tags: ["Grinding"] },
      { name: "Protection", starter: "B", tags: ["Boss Raids", "PvP Bounty"] },
      { name: "Boom", starter: "C", tags: ["Grinding"] },
      { name: "Haze", starter: "C", tags: ["Grinding", "PvP Bounty"] },
      { name: "Weight", starter: "D", tags: ["Boss Raids"] },
      { name: "Thorn", starter: "D", tags: ["Grinding"] },
    ],
    criteria: [
      ["Separate island Grinding AoE from PvP Bounty stun combos", "Elemental AoE fruits like Shine, Vulcanic, and Blaze melt quest mobs fast, while combo extenders like Zen, Mirror, and Frozen dominate bounty hunts."],
      ["Weigh roll rarity and fruit dealer cost against mastery speed", "Mythical fruits carry huge endgame ceilings, yet early-sea players often clear faster with accessible Legendary or Epic AoE kits before switching."],
      ["Match fruits to your Sword and Fighting Style slot", "Declare whether you rank pure Fruit-main builds or hybrid Sword/Style setups in your board title before exporting."],
    ],
    faqs: [
      ["Which fruits are pre-loaded in this Vox Seas fruit tier list maker?", "All 15 documented Vox Seas Devil Fruits are pre-loaded: Zen, Orbit, Mirror, Eclipse, Shine, Frozen, Vulcanic, Blaze, Divide, Dust, Protection, Boom, Haze, Weight, and Thorn."],
      ["Can I add new Vox Seas update fruits or awakened movesets?", "Yes. Use the Add item box below the board to drop in newly released fruits or custom fruit-plus-sword combos and drag them into S through F."],
      ["Does saving my Vox Seas fruit board change the public community ranking?", "No. Community votes stay on /tier-list/vox-seas-fruit while your custom board gets its own shareable URL."],
      ["What is included in the free PNG export vs the $19 4K pack?", "Ranking, share links, and 1400 px PNG downloads are free without sign-in. One-time packs from $19 unlock watermark-free 3850 px 4K and transparent PNG overlays."],
    ],
    aliases: ["vox-seas-fruit-maker", "vox-seas-fruits-tier-list-maker", "vox-seas-fruit-tier-list-creator"],
  },
  {
    slug: "anime-crusaders-x-tier-list-maker",
    path: "/anime-crusaders-x-tier-list-maker",
    board: "anime-crusaders-x",
    subjectName: "Anime Crusaders X",
    category: "gaming",
    h1: "Anime Crusaders X Tier List Maker",
    seoTitle: "Anime Crusaders X Tier List Maker — 16 Units Board",
    seoDescription:
      "Rank 16 Anime Crusaders X units across S–F tiers by Infinite, Hard Trials, Boss Rush, or Support role. Build free and export 4K PNGs from $19.",
    lede:
      "Rank 16 documented Update 10 and 10.5 Anime Crusaders X units — including Crusader duos, boss carries, and key buffers — on a live S–F maker. Filter by Infinite, Hard Trials, Boss Rush, or Support, share free, or export 4K PNGs from $19.",
    audience:
      "Roblox tower-defense players searching \"anime crusaders x tier list\" or \"anime crusader x tier list\" who want to publish patch-specific unit rankings.",
    llms: "Editable Anime Crusaders X 16-unit tier list maker with Infinite, Hard Trials, Boss Rush, and Support filters. Free 1400 px PNG, 4K from $19.",
    filterTags: ["Infinite", "Hard Trials", "Boss Rush", "Support"],
    presetItems: [
      { name: "Goju VS Sukuno", starter: "S", tags: ["Infinite", "Boss Rush"] },
      { name: "Akuzo VS Renkuro", starter: "S", tags: ["Boss Rush", "Hard Trials"] },
      { name: "Sun God VS Dragon", starter: "S", tags: ["Infinite", "Boss Rush"] },
      { name: "Dracula (Vampire King)", starter: "S", tags: ["Infinite", "Hard Trials"] },
      { name: "Eskanoor (The One)", starter: "A", tags: ["Boss Rush", "Hard Trials"] },
      { name: "Einz (Sorcerer King)", starter: "A", tags: ["Infinite", "Support"] },
      { name: "Beyond Heaven", starter: "A", tags: ["Infinite", "Boss Rush"] },
      { name: "Gilgamesh (The Golden King)", starter: "A", tags: ["Infinite", "Hard Trials"] },
      { name: "Vegeto", starter: "A", tags: ["Boss Rush", "Hard Trials"] },
      { name: "Flame (Burning Fist)", starter: "B", tags: ["Hard Trials", "Boss Rush"] },
      { name: "Mely (Assault)", starter: "B", tags: ["Boss Rush"] },
      { name: "Undead Knight (King)", starter: "B", tags: ["Hard Trials", "Infinite"] },
      { name: "Puci (Made in Heaven)", starter: "B", tags: ["Support", "Infinite"] },
      { name: "Higuru (Judgement)", starter: "C", tags: ["Hard Trials", "Support"] },
      { name: "Falcon (Wings of Light)", starter: "C", tags: ["Support"] },
      { name: "Useless Goddess", starter: "D", tags: ["Support"] },
    ],
    criteria: [
      ["Split Infinite wave scaling from 3-minute Boss Rush DPS", "Multi-upgrade Crusader duos shine in late Infinite waves once economy ramps up, while fast placement nukers win short Boss Rush and Hard Trials timers."],
      ["Credit Support buffers and cooldown accelerators separately", "Units like Puci (Made in Heaven) and Einz (Sorcerer King) multiply your entire squad DPS even when their personal damage chart stays modest."],
      ["Note trait rolls and Air coverage assumptions", "Hybrid air-and-ground coverage plus mythic trait rolls swing placements by a full tier; state your trait baseline in the board title."],
    ],
    faqs: [
      ["Which units are included in this Anime Crusaders X tier list maker?", "All 16 documented Update 10 and 10.5 units are pre-loaded: Goju VS Sukuno, Akuzo VS Renkuro, Dracula (Vampire King), Eskanoor (The One), Einz (Sorcerer King), Beyond Heaven, Flame (Burning Fist), Vegeto, Sun God VS Dragon, Gilgamesh (The Golden King), Mely (Assault), Undead Knight (King), Puci (Made in Heaven), Higuru (Judgement), Falcon (Wings of Light), and Useless Goddess."],
      ["Can I add new banner units or evolved Crusader forms?", "Yes. Type any newly added banner unit, secret drop, or trait build into the Add item input below the tray and place it into S through F."],
      ["Will my saved board change the public Anime Crusaders X ranking?", "No. Community votes stay separate on /tier-list/anime-crusaders-x, and your custom maker board gets its own shareable link."],
      ["Can I download a free PNG or upgrade to watermark-free 4K?", "Every board exports a 1400 px PNG for free without an account. One-time packs from $19 unlock watermark-free 3850 px 4K PNGs and transparent overlays."],
    ],
    aliases: ["anime-crusaders-x-maker", "anime-crusader-x-tier-list-maker", "anime-crusaders-x-unit-tier-list-maker"],
  },
  {
    slug: "stand-out-roblox-tier-list-maker",
    path: "/stand-out-roblox-tier-list-maker",
    board: "stand-out",
    subjectName: "Stand Out Roblox",
    category: "gaming",
    h1: "Stand Out Roblox Tier List Maker",
    seoTitle: "Stand Out Roblox Tier List Maker — 18 Stands Board",
    seoDescription:
      "Rank all 18 Stand Out Roblox Stands from Star Platinum and King Crimson to Hermit Purple across S–F tiers by PvP or Boss Farming. 4K PNGs from $19.",
    lede:
      "Sort 18 documented Roblox Stand Out Stands across S–F tiers with 1v1 PvP, Ranked Ladder, and Boss Farming filters. Drag starter cards, add new arrow drops, share free, or export a watermark-free 4K PNG from $19.",
    audience:
      "Roblox Stand Out players and YouTubers searching \"stand out roblox tier list\" or \"stand tier list stand out\" who want an editable Stand ranking board.",
    llms: "Editable Stand Out Roblox 18-Stand tier list maker with 1v1 PvP, Ranked Ladder, and Boss Farming filters. Free 1400 px PNG, 4K from $19.",
    filterTags: ["1v1 PvP", "Ranked Ladder", "Boss Farming"],
    presetItems: [
      { name: "Star Platinum: The World", starter: "S", tags: ["1v1 PvP", "Ranked Ladder"] },
      { name: "The World (AU)", starter: "S", tags: ["1v1 PvP", "Ranked Ladder"] },
      { name: "King Crimson", starter: "S", tags: ["1v1 PvP", "Ranked Ladder"] },
      { name: "Star Platinum", starter: "A", tags: ["1v1 PvP", "Boss Farming"] },
      { name: "The World", starter: "A", tags: ["1v1 PvP", "Boss Farming"] },
      { name: "Crazy Diamond", starter: "A", tags: ["Ranked Ladder", "Boss Farming"] },
      { name: "Silver Chariot", starter: "A", tags: ["1v1 PvP", "Ranked Ladder"] },
      { name: "Heaven's Door", starter: "A", tags: ["1v1 PvP", "Ranked Ladder"] },
      { name: "November Rain", starter: "B", tags: ["Boss Farming", "Ranked Ladder"] },
      { name: "Magician's Red", starter: "B", tags: ["Boss Farming", "1v1 PvP"] },
      { name: "Under World", starter: "B", tags: ["1v1 PvP"] },
      { name: "Mandom", starter: "B", tags: ["1v1 PvP", "Ranked Ladder"] },
      { name: "Highway Star", starter: "B", tags: ["Boss Farming"] },
      { name: "Catch The Rainbow", starter: "C", tags: ["1v1 PvP"] },
      { name: "The Grateful Dead", starter: "C", tags: ["Boss Farming"] },
      { name: "Rolling Stones", starter: "C", tags: ["1v1 PvP"] },
      { name: "Hermit Purple", starter: "D", tags: ["Boss Farming"] },
      { name: "Kraft Work", starter: "D", tags: ["1v1 PvP"] },
    ],
    criteria: [
      ["Separate time-stop 1v1 PvP duels from PvE Boss Farming", "Time-manipulation kits like Star Platinum: The World and King Crimson control neutral in Ranked arenas, whereas burn and AoE kits like Magician's Red and November Rain speed up raid clears."],
      ["Factor arrow rarity against skill ceiling", "Pinnacle and Mythical Stands pack stronger burst punish windows, but reliable Epic stands like Silver Chariot or Crazy Diamond punish missed counters consistently."],
      ["Name the balance patch and spec pairing", "Sub-specs and combat styles alter combo routes dramatically; add your spec assumption in the board title before sharing."],
    ],
    faqs: [
      ["Which Stands are pre-loaded in this Stand Out Roblox tier list maker?", "All 18 documented Stand Out Stands are pre-loaded: Star Platinum, Star Platinum: The World, The World, The World (AU), King Crimson, Crazy Diamond, Silver Chariot, Heaven's Door, Under World, Mandom, Rolling Stones, Highway Star, November Rain, Magician's Red, Catch The Rainbow, The Grateful Dead, Hermit Purple, and Kraft Work."],
      ["Can I add newly released Stands or Requiem evolutions?", "Yes. Enter any new Stand or evolution in the Add item box below the tray and drag it into S through F."],
      ["Does saving my Stand Out board edit the community ranking?", "No. Community votes remain on /tier-list/stand-out, while your board gets a separate share link."],
      ["Is the Stand Out tier list PNG export free?", "You can rank, share, and download a 1400 px PNG free without an account. Watermark-free 3850 px 4K exports and transparent stream overlays unlock from $19."],
    ],
    aliases: ["stand-out-tier-list-maker", "stand-out-stand-tier-list-maker", "stand-out-roblox-maker"],
  },
  {
    slug: "acnh-tier-list",
    path: "/acnh-tier-list",
    board: "animal-crossing",
    subjectName: "ACNH Villagers",
    category: "gaming",
    h1: "ACNH Tier List Maker",
    seoTitle: "ACNH Tier List Maker — All 417 Villagers S–F Board",
    seoDescription:
      "Rank all 417 Animal Crossing: New Horizons (ACNH) villagers across S–F tiers in your browser. Share a free link or export a 4K PNG from $19.",
    lede:
      "Sort all 417 Animal Crossing: New Horizons (ACNH) villagers from Nookipedia across S–F tiers by dreamie list, island aesthetic, or personality coverage. Drag starter names freely, share a link with no account, or export a watermark-free 4K PNG from $19.",
    audience:
      "Animal Crossing: New Horizons players and creators searching \"acnh tier list\" who want an interactive board pre-loaded with all 417 villagers.",
    llms: "Editable Animal Crossing: New Horizons (ACNH) 417-villager tier list maker. Free 1400 px PNG, watermark-free 4K from $19.",
    criteria: [
      ["Pick one island goal before dragging", "Cottagecore dreamies, full eight-personality DIY coverage, and species-only islands put very different villagers in S tier; name your island theme in the board title."],
      ["Keep all eight personalities visible", "Lazy, Normal, Peppy, Jock, Cranky, Snooty, Smug, and Sisterly villagers unlock distinct reactions and DIY recipes, so balance favourites against missing personalities."],
      ["Separate house exterior from dialogue", "In New Horizons, a villager's home exterior and interior styling matter as much as catchphrases when planning neighbourhood layouts."],
    ],
    faqs: [
      ["How many villagers are loaded in this ACNH tier list maker?", "All 417 Animal Crossing: New Horizons villagers verified against Nookipedia are pre-loaded in the unranked tray so you can rank your dreamies without typing names from scratch."],
      ["Does this ACNH tier list start with preset rankings?", "No. Villager value depends on personal taste and island theme, so all 417 names start unranked for you to drag or tap into S through F."],
      ["Will saving my ACNH board overwrite the community Animal Crossing page?", "No. Community votes stay separate on /tier-list/animal-crossing, while your custom ACNH tier list saves to its own shareable link."],
      ["Can I download a free PNG or unlock a watermark-free 4K image?", "Every board downloads free at 1400 px without an account. One-time packs from $19 unlock watermark-free 3850 px 4K PNG exports."],
    ],
    aliases: ["acnh-tier-list-maker", "acnh-maker", "animal-crossing-new-horizons-tier-list-maker"],
  },
];

const BY_SLUG = new Map(MAKER_LANDINGS.map((landing) => [landing.slug, landing]));
const BY_ROOT_PATH = new Map(
  MAKER_LANDINGS.filter((landing) => landing.path).map((landing) => [landing.path, landing]),
);
const BY_PATH = new Map();
for (const landing of MAKER_LANDINGS) {
  BY_PATH.set(landing.slug, landing);
  for (const alias of landing.aliases) BY_PATH.set(alias, landing);
}

export function makerLandingHref(landing) {
  return landing?.path || `/templates/${landing.slug}`;
}

export function makerLandingBySlug(slug) {
  return BY_SLUG.get(slug) || null;
}

export function makerLandingByRootPath(pathname) {
  return BY_ROOT_PATH.get(pathname) || null;
}

export function makerLandingByPath(slug) {
  return BY_PATH.get(slug) || null;
}

export function isMakerLandingIndexable(landing, pages = []) {
  if (Array.isArray(landing?.presetItems) && landing.presetItems.length >= 8) return true;
  return pages.some((page) => page.slug === landing?.board && (page.roster?.length || 0) >= 10);
}

// The comparison board at /tier-list/<board> and the maker landing at
// /templates/<slug> are two pages about the same subject. Until now the landing
// linked down to the board but nothing linked back, so the landing was reachable
// only from /templates and the sitemap. This resolves the landing for a board
// slug so the board page can carry its own "build this yourself" link.
export function makerLandingForBoard(boardSlug, pages = []) {
  if (!boardSlug) return null;
  const landing = MAKER_LANDINGS.find((entry) => entry.board === boardSlug);
  if (!landing) return null;
  return isMakerLandingIndexable(landing, pages) ? landing : null;
}

export function resolveMakerLandingBoard(landing, page = null) {
  if (Array.isArray(landing?.presetItems) && landing.presetItems.length) {
    const board = { S: [], A: [], B: [], C: [], D: [], F: [] };
    const unranked = [];
    for (const entry of landing.presetItems) {
      const item = {
        name: entry.name,
        ...(Array.isArray(entry.tags) && entry.tags.length ? { tags: entry.tags } : {}),
        ...(entry.image ? { image: entry.image } : {}),
      };
      const tier = String(entry.starter || "").toUpperCase();
      if (board[tier]) board[tier].push(item);
      else unranked.push(item);
    }
    return {
      subjectName: landing.subjectName || page?.name || landing.h1,
      rosterLength: landing.presetItems.length,
      indexable: landing.presetItems.length >= 8,
      board,
      unranked,
      filterTags: Array.isArray(landing.filterTags) ? landing.filterTags : [],
      saveSlug: landing.slug,
      comparisonPath: page?.indexable ? `/tier-list/${page.slug}` : null,
    };
  }
  return {
    subjectName: page?.name || landing.subjectName || landing.h1,
    rosterLength: page?.roster?.length || 0,
    indexable: (page?.roster?.length || 0) >= 10,
    board: page?.board || { S: [], A: [], B: [], C: [], D: [], F: [] },
    unranked: page?.board?.unranked || [],
    filterTags: Array.isArray(landing?.filterTags) ? landing.filterTags : [],
    saveSlug: page?.slug || landing.slug,
    comparisonPath: page ? `/tier-list/${page.slug}` : null,
  };
}

export function searchMakerLandings(query = "", category = "", pages = []) {
  const normalise = (value) =>
    String(value || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
  const needle = normalise(query).replace(/tierlist(?:maker)?s?$/, "");
  if (!needle) return [];
  return MAKER_LANDINGS.filter((landing) => {
    if (!isMakerLandingIndexable(landing, pages)) return false;
    const cat = landing.category || "gaming";
    if (category && cat !== category) return false;
    const haystacks = [landing.h1, landing.slug, landing.subjectName || "", ...(landing.aliases || [])];
    return haystacks.some((value) => normalise(value).includes(needle));
  });
}
