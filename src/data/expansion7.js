// Boards for the high-demand terms that the 2026-10-26/27 exports showed
// uncovered. TFT, Sailor Piece and Universal Tower Defense rosters were checked
// against public tier lists on 2026-10-27; the rest are named rosters with an
// editorial starting tier. No item is invented to reach the ten-item gate.

export const EXPANSION7_KEYWORDS = [
  {
    slug: "tft",
    name: "Teamfight Tactics",
    term: "tft tier list",
    category: "gaming",
    score: 48,
    about:
      "Teamfight Tactics is Riot's auto battler: eight players buy champions, build traits and position a board. A champion's value depends on the patch, the items it can hold and the comp it enables.",
    angle:
      "This board uses the Set 18 / patch 18.5 high-elo champion tiers as a dated starting point, not a comp guide. A champion can be strong in one comp and mediocre in another, so the maker is the right place for your own line-up.",
    aliases: ["tier list tft", "teamfight tactics tier list", "tft champion tier list", "tft set 18 tier list"],
    roster: [
      ["Lux", "S"], ["Ivern", "S"], ["Alune", "S"], ["Elder Dragon", "S"],
      ["Taric", "S"], ["Gnar", "S"], ["Kennen", "S"], ["Maokai", "S"], ["Ashe", "S"],
      ["Draven", "A"], ["Ezreal", "A"], ["Kha'Zix", "A"], ["Soraka", "A"],
      ["Veigar", "A"], ["Amumu", "A"], ["Sentinel", "A"], ["Teemo", "A"],
      ["Zyra", "A"], ["Kayle", "A"], ["Brambleback", "A"], ["Azir", "A"],
      ["Pebbles", "A"], ["Murkwolf", "A"], ["Diana", "A"], ["Aphelios", "A"],
      ["Krug", "A"], ["Varus", "A"], ["Kog'Maw", "A"], ["Nidalee", "A"],
      ["Alistar", "B"], ["LeBlanc", "B"], ["Morgana", "B"], ["Ornn", "B"],
      ["Hecarim", "B"], ["Fiddlesticks", "B"], ["Rammus", "B"], ["Rengar", "B"],
      ["Lillia", "B"], ["Rek'Sai", "B"], ["Gromp", "B"], ["Ahri", "B"],
      ["Leona", "B"], ["Mama Beak", "B"], ["Cinderling", "B"], ["Sett", "B"],
      ["Master Yi", "B"], ["Malphite", "B"], ["Warwick", "B"],
    ],
    faqs: [
      ["Is this a comp tier list?", "No. It ranks champions by their average placement in high-elo Set 18 games. A comp tier list would rank the finished boards, which is a different page."],
      ["Which patch is this?", "Set 18, patch 18.5, as recorded on 2026-10-27. Riot changes the pool and balance regularly; the page date is the editorial pass, not a promise that the board is current forever."],
    ],
  },
  {
    slug: "sailor-piece",
    name: "Sailor Piece",
    term: "sailor piece tier list",
    category: "gaming",
    score: 40,
    about:
      "Sailor Piece is a Roblox RPG built around races, bloodlines, clans, fruits, swords and melee styles. A build is a combination, so a race that is strong on its own can still be the wrong pick for a sword-only loadout.",
    angle:
      "This board ranks races by survivability and damage across the main builds. It is not a clan or sword board; those are separate systems and would need their own ranking.",
    aliases: ["tier list sailor piece", "sailor piece race tier list", "sailor piece races tier list"],
    roster: [
      ["Reaper", "S"], ["Archangel", "S"], ["Wraith", "S"], ["Angel", "S"], ["Luckborn", "S"],
      ["Swordblessed", "A"], ["Galevorn", "A"], ["Warlord", "A"], ["Servant", "A"],
      ["Slime", "A"], ["Sunborn", "A"], ["Leviathan", "A"], ["Kitsune", "A"], ["Oni", "A"],
      ["Hollow", "B"], ["Shadowborn", "B"], ["Shinigami", "B"], ["Player", "B"],
      ["Limitless", "B"], ["Vessel", "B"],
      ["Vampire", "C"], ["Demon", "C"], ["Orc", "C"], ["Mink", "C"],
      ["Fishman", "D"], ["Skypea", "D"], ["Human", "F"],
    ],
    faqs: [
      ["Does this rank clans or swords?", "No. This is a race board. Clans, bloodlines, swords and fruits are separate systems, and mixing them into one row would make the comparison meaningless."],
      ["Why is Human last?", "Because the board rewards raw combat buffs. Human is the baseline race; it is playable, but it does not add the damage or health of the top options."],
    ],
  },
  {
    slug: "universal-tower-defense",
    name: "Universal Tower Defense",
    term: "universal tower defense tier list",
    category: "gaming",
    score: 38,
    about:
      "Universal Tower Defense is a Roblox tower defense where units differ in DPS, range, upgrade cost and utility. A unit that clears waves can still be a poor boss pick if it cannot slow or stun.",
    angle:
      "This board weighs sustained damage, crowd control and economy. A carry that needs a full support package sits below one that works in more than one mode.",
    aliases: ["tier list universal tower defense", "utd tier list", "universal tower defense units tier list"],
    roster: [
      ["Jinoo (Monarch)", "S"], ["Dragon Guy (Silverite)", "S"], ["Kriatu (Cheater)", "S"],
      ["Berserker (Enraged)", "S"], ["Spade (Donut)", "S"], ["Cyborg (Fearless)", "S"],
      ["Sasku (Chakra)", "S"],
      ["Lulu", "A"], ["Virtual Idol (Super Star)", "A"], ["Scarlet Maid (World)", "A"],
      ["Admiral (Magma)", "A"], ["Shanks (Conqueror)", "A"], ["Fastcart", "A"],
      ["Rogue Oni", "B"], ["Rule (ROOM)", "B"], ["Psycho (100%)", "B"], ["Footballer (EGO)", "B"],
    ],
    faqs: [
      ["Is this a raid or infinite-mode board?", "It weighs both, with a bias toward Infinite Mode because that is where unit ceilings matter most. A pure raid board would move several support units up."],
      ["Why is Fastcart A tier if it does no damage?", "Because economy funds every other unit. A team that cannot upgrade its carry loses before the carry matters."],
    ],
  },
  {
    slug: "wow-midnight",
    contentUpdatedAt: "2026-10-28",
    name: "WoW Midnight",
    term: "wow midnight tier list",
    category: "gaming",
    score: 36,
    about:
      "Midnight is a released World of Warcraft expansion. This editable board includes the 13 classes named in Blizzard's Midnight class overview. Each class contains specializations with different abilities and roles, so the class name alone cannot establish its damage performance.",
    angle:
      "The classes start unranked. Choose a criterion such as personal enjoyment, learning difficulty or the role you want to play, then arrange your own board. This page has no tested DPS order or Season 2 performance claims; those require specialization-level evidence for a stated patch and game mode.",
    aliases: [
      "tier list wow midnight", "midnight tier list", "wow midnight class tier list",
    ],
    roster: [
      "Death Knight", "Demon Hunter", "Druid", "Evoker", "Hunter", "Mage", "Monk",
      "Paladin", "Priest", "Rogue", "Shaman", "Warlock", "Warrior",
    ],
    sources: [
      { label: "Blizzard: Midnight class and specialization overview", url: "https://news.blizzard.com/en-us/article/24244472/power-up-with-new-apex-talents-in-midnight", checkedAt: "2026-10-28" },
      { label: "Blizzard: Midnight Art Blast confirms the expansion is live", url: "https://news.blizzard.com/en-us/article/24272607/check-out-the-world-of-warcraft-midnight-art-blast", checkedAt: "2026-10-28" },
    ],
    faqs: [
      ["What does this Midnight board include?", "It includes the 13 classes in Blizzard's Midnight overview, from Death Knight to Warrior. It is a retail World of Warcraft class template, and does not cover private-server rules or Classic balance."],
      ["Is this a Midnight DPS or Season 2 tier list?", "No. DPS comparisons need individual specializations, a named patch and a mode such as raid, Mythic+ or PvP. This class template does not claim to have tested those matchups, and its entries start unranked."],
      ["How should I rank the classes?", "Pick one criterion before sorting: how much you enjoy the playstyle, how easy it is for you to learn, or whether it offers the role you want. Write that scope in the title before exporting; a personal preference board should not be presented as measured damage data."],
    ],
  },
  {
    slug: "black-clover-m",
    name: "Black Clover M",
    term: "black clover m tier list",
    category: "gaming",
    score: 25,
    about:
      "Black Clover M is a turn-based mobile RPG based on Black Clover. Characters differ by element, role and the debuffs their skills apply; a high-damage attacker can still be the wrong pick for a boss that punishes single-target setups.",
    angle:
      "This board ranks characters by general PvE value and team fit. A character that only works with one support sits below one that can slot into several teams.",
    aliases: ["tier list black clover m", "black clover m characters tier list", "black clover m tier list 2026"],
    roster: [
      ["Julius Novachrono", "S"], ["Asta", "S"], ["Yuno", "S"], ["Noelle Silva", "S"],
      ["Yami Sukehiro", "A"], ["Mereoleona Vermillion", "A"], ["Fuegoleon Vermillion", "A"],
      ["Charlotte Roselei", "A"], ["Mars", "A"], ["Fana", "A"], ["Rhya", "A"],
      ["Licht", "A"], ["Patry", "A"], ["Charmy Pappitson", "A"],
      ["Vanessa Enoteca", "B"], ["Finral Roulacase", "B"],
    ],
    faqs: [
      ["Is this a PvP or PvE board?", "PvE, with a bias toward story and boss content. A PvP board would move several control characters up."],
      ["Why is Julius S tier?", "Because his kit covers damage and utility without needing a specific partner. A specialist can outdamage him in one fight but is harder to slot into a general team."],
    ],
  },
  {
    slug: "halloween-candy",
    name: "Halloween Candy",
    term: "halloween candy tier list",
    category: "food-drink",
    score: 25,
    about:
      "Halloween candy is a seasonal argument: chocolate, sour, chewy and the pieces everyone leaves at the bottom of the bowl. This board ranks the mainstream trick-or-treat lineup.",
    angle:
      "The ranking weighs broad appeal and how likely the piece is to be eaten rather than traded away. It is deliberately unserious; the maker is there for your own childhood-bowl ranking.",
    aliases: ["tier list halloween candy", "candy tier list", "halloween candy ranking"],
    roster: [
      ["Reese's Peanut Butter Cups", "S"], ["Snickers", "S"], ["Kit Kat", "S"], ["Twix", "S"],
      ["M&M's", "A"], ["Skittles", "A"], ["Starburst", "A"], ["Sour Patch Kids", "A"],
      ["Milky Way", "A"], ["Butterfinger", "A"],
      ["Twizzlers", "B"], ["Almond Joy", "B"], ["Smarties", "B"],
      ["Candy Corn", "C"],
    ],
    faqs: [
      ["Is this a serious food ranking?", "No. It is a seasonal opinion board. The criteria are broad appeal and whether the piece gets eaten, not nutritional value."],
      ["Why is Candy Corn so low?", "Because it is the most divisive piece in the bowl. The board rewards candy that most people finish; Candy Corn is a tradition more than a favourite."],
    ],
  },
  {
    slug: "battle-cats",
    name: "The Battle Cats",
    term: "battle cats tier list",
    category: "gaming",
    score: 22,
    contentUpdatedAt: "2026-11-05",
    // The roster is 27 names, but "All 27" read as a partial scrape next to the
    // game's ~300 cats and it was the whole snippet for a 69-impression query
    // at position 7.0 with zero clicks. Name the three families the board
    // actually covers instead, which is what it is and what the query asks for.
    seoTitle: "Battle Cats Tier List — Normal, Crazed & Story Cats Ranked",
    seoDescription:
      "The ten Normal Cats, their Crazed variants and the Story cats that carry " +
      "progression on one board you can re-tier yourself. Free PNG export, shareable link.",
    about:
      "The Battle Cats is a tower-defense game with a very large cat roster. Units differ by range, attack rate, cost and the role they fill against specific enemy types. The 27 names here are the ten Normal Cats and the eight obtainable Crazed Cats from the Battle Cats Wiki's own category pages on 2026-11-05, plus nine gacha and special units this board has an opinion on. The wiki checks the names; the tiers are this site's reading of cost, cooldown and role.",
    angle:
      "This board ranks the units that carry the early and mid-game, plus the special cats that stay useful in late content. A unit that needs a rare true form is not ranked as if everyone owns it. Units added from the wiki's category pages arrive untiered in the queue, because being in the game is not the same as being worth a slot.",
    aliases: ["tier list battle cats", "battle cats units tier list", "the battle cats tier list", "battle cat tier list"],
    roster: [
      ["Cat", "S"], ["Tank Cat", "S"], ["Axe Cat", "A"], ["Gross Cat", "A"],
      ["Cow Cat", "A"], ["Bird Cat", "A"], ["Fish Cat", "A"], ["Lizard Cat", "A"],
      ["Titan Cat", "S"], ["Bahamut", "S"], ["Valkyrie Cat", "A"], ["Ururun Cat", "A"],
      ["Mina", "A"], ["Li'l Cat", "B"], ["Manic Eraser", "S"], ["Can Can Cat", "A"],
      ["Drama Cats", "B"], ["Cyberpunk Cat", "A"],
      "Superfeline",
      "Crazed Cat", "Crazed Axe Cat", "Crazed Gross Cat", "Crazed Cow Cat",
      "Crazed Bird Cat", "Crazed Fish Cat", "Crazed Lizard Cat", "Crazed Titan Cat",
    ],
    sources: [
      {
        label:
          "Battle Cats Wiki: Category:Normal Cats, the ten basic cats including Superfeline " +
          "(names only, no ranking)",
        url: "https://battle-cats.fandom.com/wiki/Category:Normal_Cats",
        checkedAt: "2026-11-05",
      },
      {
        label:
          "Battle Cats Wiki: Category:Crazed Cats, the nine stage-locked Crazed variants " +
          "(names only, no ranking)",
        url: "https://battle-cats.fandom.com/wiki/Category:Crazed_Cats",
        checkedAt: "2026-11-05",
      },
    ],
    faqs: [
      ["Is this a late-game board?", "It is a general progression board. Late-game players have a much wider roster; the maker is the right place for a board restricted to what you own."],
      ["Why are the basic cats at the top?", "Because cost and cooldown decide whether you can hold a lane. A powerful unit you cannot afford during a rush is not a general answer."],
      ["Why is only one Crazed unit ranked?", "Because Manic Eraser is Crazed Tank Cat's true form, so that unit already appears once as the form late-game players actually field. The other eight Crazed cats are in the queue: they are cheap and easy to obtain, but none of them outclasses the true form you get from the same stage."],
      ["Are there really only 27 Battle Cats units?", "No, the game has hundreds across Rare, Super Rare and Uber Rare. The 27 are the complete Normal and Crazed sets plus the specials this board takes a position on. Anything else belongs on your own board in the maker rather than on a ranked list pretending to cover a gacha roster of that size."],
    ],
  },
  {
    slug: "dbd-killer",
    name: "Dead by Daylight Killers",
    term: "dbd killer tier list",
    category: "gaming",
    score: 22,
    about:
      "Dead by Daylight killers differ in chase pressure, map mobility and how much setup their power needs. A killer that dominates one map can be a poor pick on another.",
    angle:
      "This board ranks killers by consistency across maps and against coordinated survivors, not by a single highlight clip. A power that needs perfect setup sits below one that always contributes.",
    aliases: ["tier list dbd killer", "dead by daylight killer tier list", "dbd killers tier list"],
    roster: [
      ["The Nurse", "S"], ["The Blight", "S"], ["The Spirit", "S"], ["The Huntress", "S"],
      ["The Executioner", "A"], ["The Oni", "A"], ["The Doctor", "A"], ["The Hag", "A"],
      ["The Plague", "A"], ["The Deathslinger", "A"], ["The Trickster", "A"], ["The Nemesis", "A"],
      ["The Clown", "B"], ["The Legion", "B"], ["The Pig", "B"], ["The Wraith", "B"],
      ["The Hillbilly", "B"], ["The Cannibal", "B"], ["The Nightmare", "B"], ["The Shape", "B"],
      ["The Twins", "B"], ["Ghost Face", "B"], ["The Demogorgon", "B"], ["The Trapper", "C"],
    ],
    faqs: [
      ["Is this a survivor or killer board?", "Killer. Survivor perks and loops are a separate ranking."],
      ["Why is The Trapper last?", "Because his power needs survivors to walk into a trap. A coordinated team can deny most of the map, which makes him map-dependent."],
    ],
  },
  {
    slug: "palworld",
    name: "Palworld",
    term: "palworld tier list",
    category: "gaming",
    score: 20,
    about:
      "Palworld is a survival and creature-collection game. A Pal's value depends on its work suitability, combat partner skill and how early it appears in the world.",
    angle:
      "This board weighs base work and combat together. A Pal that is a great fighter but a poor worker sits below one that contributes to both, because a base needs both.",
    aliases: ["tier list palworld", "palworld pals tier list", "best pals tier list"],
    roster: [
      ["Anubis", "S"], ["Jetragon", "S"], ["Vanwyrm", "A"], ["Nitewing", "A"],
      ["Penking", "A"], ["Jolthog", "A"], ["Daedream", "A"], ["Depresso", "A"],
      ["Lifmunk", "A"], ["Foxparks", "A"], ["Tanzee", "B"], ["Sparkit", "B"],
      ["Fuack", "B"], ["Rooby", "B"], ["Lamball", "B"], ["Cattiva", "B"],
      ["Chikipi", "C"], ["Pengullet", "A"],
    ],
    faqs: [
      ["Is this a combat-only board?", "No. Base work is half the game, so a Pal that only fights is not automatically top tier."],
      ["Why is Anubis S tier?", "Because it is strong in combat and has a high handiwork suitability, which makes it useful in almost every base."],
    ],
  },
  {
    slug: "gpu",
    name: "Graphics Cards",
    term: "gpu tier list",
    category: "tech",
    score: 20,
    about:
      "A graphics card tier list is a price-and-performance argument. The fastest card is not automatically the best buy if it costs twice as much, needs a bigger power supply or is held back by its VRAM.",
    angle:
      "This board ranks current cards by value for a 1440p gaming build, not by raw benchmark order. A card with a bad price sits below a slower card that fits more budgets.",
    aliases: ["tier list gpu", "gpu tier list 2026", "graphics card tier list"],
    roster: [
      ["RTX 5090", "S"], ["RTX 5080", "S"], ["RTX 4090", "S"],
      ["RTX 5070 Ti", "A"], ["RTX 4080 Super", "A"], ["RTX 4070 Ti Super", "A"],
      ["RX 7900 XTX", "A"], ["RTX 5070", "A"],
      ["RTX 4070 Super", "B"], ["RX 7900 XT", "B"], ["RX 7800 XT", "B"],
      ["Arc B580", "B"], ["RX 7700 XT", "B"], ["Arc A770", "C"],
    ],
    faqs: [
      ["Is this a raw performance ranking?", "No. It weighs performance per dollar for a 1440p build. A halo card can be the fastest and still be a poor recommendation for most buyers."],
      ["Why is the RTX 5090 S tier if it is expensive?", "Because it is the top of the stack and the board reserves S for the cards that define the ceiling. Value-focused buyers should read the A and B rows."],
    ],
  },
];
