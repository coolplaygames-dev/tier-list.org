// Factual names only, checked against the developer/publisher sources below.
// No game code, sprites or upstream descriptive prose is reproduced.
export const SURVIVOR_REGIONS = [
  {"slug": "kanto", "name": "Kanto", "generation": 1, "roster": ["Bulbasaur", "Ivysaur", "Venusaur", "Charmander", "Charmeleon", "Charizard", "Squirtle", "Wartortle", "Blastoise", "Caterpie", "Metapod", "Butterfree", "Weedle", "Kakuna", "Beedrill", "Pidgey", "Pidgeotto", "Pidgeot", "Rattata", "Raticate", "Spearow", "Fearow", "Ekans", "Arbok", "Pikachu", "Raichu", "Sandshrew", "Sandslash", "Nidoran (female)", "Nidorina", "Nidoqueen", "Nidoran (male)", "Nidorino", "Nidoking", "Clefairy", "Clefable", "Vulpix", "Ninetales", "Jigglypuff", "Wigglytuff", "Zubat", "Golbat", "Oddish", "Gloom", "Vileplume", "Paras", "Parasect", "Venonat", "Venomoth", "Diglett", "Dugtrio", "Meowth", "Persian", "Psyduck", "Golduck", "Mankey", "Primeape", "Growlithe", "Arcanine", "Poliwag", "Poliwhirl", "Poliwrath", "Abra", "Kadabra", "Alakazam", "Machop", "Machoke", "Machamp", "Bellsprout", "Weepinbell", "Victreebel", "Tentacool", "Tentacruel", "Geodude", "Graveler", "Golem", "Ponyta", "Rapidash", "Slowpoke", "Slowbro", "Magnemite", "Magneton", "Farfetch’d", "Doduo", "Dodrio", "Seel", "Dewgong", "Grimer", "Muk", "Shellder", "Cloyster", "Gastly", "Haunter", "Gengar", "Onix", "Drowzee", "Hypno", "Krabby", "Kingler", "Voltorb", "Electrode", "Exeggcute", "Exeggutor", "Cubone", "Marowak", "Hitmonlee", "Hitmonchan", "Lickitung", "Koffing", "Weezing", "Rhyhorn", "Rhydon", "Chansey", "Tangela", "Kangaskhan", "Horsea", "Seadra", "Goldeen", "Seaking", "Staryu", "Starmie", "Mr. Mime", "Scyther", "Jynx", "Electabuzz", "Magmar", "Pinsir", "Tauros", "Magikarp", "Gyarados", "Lapras", "Ditto", "Eevee", "Vaporeon", "Jolteon", "Flareon", "Porygon", "Omanyte", "Omastar", "Kabuto", "Kabutops", "Aerodactyl", "Snorlax", "Articuno", "Zapdos", "Moltres", "Dratini", "Dragonair", "Dragonite", "Mewtwo", "Mew"]},
  {"slug": "johto", "name": "Johto", "generation": 2, "roster": ["Chikorita", "Bayleef", "Meganium", "Cyndaquil", "Quilava", "Typhlosion", "Totodile", "Croconaw", "Feraligatr", "Sentret", "Furret", "Hoothoot", "Noctowl", "Ledyba", "Ledian", "Spinarak", "Ariados", "Crobat", "Chinchou", "Lanturn", "Pichu", "Cleffa", "Igglybuff", "Togepi", "Togetic", "Natu", "Xatu", "Mareep", "Flaaffy", "Ampharos", "Bellossom", "Marill", "Azumarill", "Sudowoodo", "Politoed", "Hoppip", "Skiploom", "Jumpluff", "Aipom", "Sunkern", "Sunflora", "Yanma", "Wooper", "Quagsire", "Espeon", "Umbreon", "Murkrow", "Slowking", "Misdreavus", "Unown", "Wobbuffet", "Girafarig", "Pineco", "Forretress", "Dunsparce", "Gligar", "Steelix", "Snubbull", "Granbull", "Qwilfish", "Scizor", "Shuckle", "Heracross", "Sneasel", "Teddiursa", "Ursaring", "Slugma", "Magcargo", "Swinub", "Piloswine", "Corsola", "Remoraid", "Octillery", "Delibird", "Mantine", "Skarmory", "Houndour", "Houndoom", "Kingdra", "Phanpy", "Donphan", "Porygon2", "Stantler", "Smeargle", "Tyrogue", "Hitmontop", "Smoochum", "Elekid", "Magby", "Miltank", "Blissey", "Raikou", "Entei", "Suicune", "Larvitar", "Pupitar", "Tyranitar", "Lugia", "Ho-Oh", "Celebi"]},
  {"slug": "hoenn", "name": "Hoenn", "generation": 3, "roster": ["Treecko", "Grovyle", "Sceptile", "Torchic", "Combusken", "Blaziken", "Mudkip", "Marshtomp", "Swampert", "Poochyena", "Mightyena", "Zigzagoon", "Linoone", "Wurmple", "Silcoon", "Beautifly", "Cascoon", "Dustox", "Lotad", "Lombre", "Ludicolo", "Seedot", "Nuzleaf", "Shiftry", "Taillow", "Swellow", "Wingull", "Pelipper", "Ralts", "Kirlia", "Gardevoir", "Surskit", "Masquerain", "Shroomish", "Breloom", "Slakoth", "Vigoroth", "Slaking", "Nincada", "Ninjask", "Shedinja", "Whismur", "Loudred", "Exploud", "Makuhita", "Hariyama", "Azurill", "Nosepass", "Skitty", "Delcatty", "Sableye", "Mawile", "Aron", "Lairon", "Aggron", "Meditite", "Medicham", "Electrike", "Manectric", "Plusle", "Minun", "Volbeat", "Illumise", "Roselia", "Gulpin", "Swalot", "Carvanha", "Sharpedo", "Wailmer", "Wailord", "Numel", "Camerupt", "Torkoal", "Spoink", "Grumpig", "Spinda", "Trapinch", "Vibrava", "Flygon", "Cacnea", "Cacturne", "Swablu", "Altaria", "Zangoose", "Seviper", "Lunatone", "Solrock", "Barboach", "Whiscash", "Corphish", "Crawdaunt", "Baltoy", "Claydol", "Lileep", "Cradily", "Anorith", "Armaldo", "Feebas", "Milotic", "Castform", "Kecleon", "Shuppet", "Banette", "Duskull", "Dusclops", "Tropius", "Chimecho", "Absol", "Wynaut", "Snorunt", "Glalie", "Spheal", "Sealeo", "Walrein", "Clamperl", "Huntail", "Gorebyss", "Relicanth", "Luvdisc", "Bagon", "Shelgon", "Salamence", "Beldum", "Metang", "Metagross", "Regirock", "Regice", "Registeel", "Latias", "Latios", "Kyogre", "Groudon", "Rayquaza", "Jirachi", "Deoxys"]},
  {"slug": "sinnoh", "name": "Sinnoh", "generation": 4, "roster": ["Turtwig", "Grotle", "Torterra", "Chimchar", "Monferno", "Infernape", "Piplup", "Prinplup", "Empoleon", "Starly", "Staravia", "Staraptor", "Bidoof", "Bibarel", "Kricketot", "Kricketune", "Shinx", "Luxio", "Luxray", "Budew", "Roserade", "Cranidos", "Rampardos", "Shieldon", "Bastiodon", "Burmy", "Wormadam", "Mothim", "Combee", "Vespiquen", "Pachirisu", "Buizel", "Floatzel", "Cherubi", "Cherrim", "Shellos", "Gastrodon", "Ambipom", "Drifloon", "Drifblim", "Buneary", "Lopunny", "Mismagius", "Honchkrow", "Glameow", "Purugly", "Chingling", "Stunky", "Skuntank", "Bronzor", "Bronzong", "Bonsly", "Mime Jr.", "Happiny", "Chatot", "Spiritomb", "Gible", "Gabite", "Garchomp", "Munchlax", "Riolu", "Lucario", "Hippopotas", "Hippowdon", "Skorupi", "Drapion", "Croagunk", "Toxicroak", "Carnivine", "Finneon", "Lumineon", "Mantyke", "Snover", "Abomasnow", "Weavile", "Magnezone", "Lickilicky", "Rhyperior", "Tangrowth", "Electivire", "Magmortar", "Togekiss", "Yanmega", "Leafeon", "Glaceon", "Gliscor", "Mamoswine", "Porygon-Z", "Gallade", "Probopass", "Dusknoir", "Froslass", "Rotom", "Uxie", "Mesprit", "Azelf", "Dialga", "Palkia", "Heatran", "Regigigas", "Giratina", "Cresselia", "Phione", "Manaphy", "Darkrai", "Shaymin", "Arceus"]},
  {"slug": "unova", "name": "Unova", "generation": 5, "roster": ["Victini", "Snivy", "Servine", "Serperior", "Tepig", "Pignite", "Emboar", "Oshawott", "Dewott", "Samurott", "Patrat", "Watchog", "Lillipup", "Herdier", "Stoutland", "Purrloin", "Liepard", "Pansage", "Simisage", "Pansear", "Panpour", "Munna", "Musharna", "Pidove", "Unfezant", "Roggenrola", "Boldore", "Gigalith", "Woobat", "Swoobat", "Drilbur", "Excadrill", "Audino", "Timburr", "Gurdurr", "Conkeldurr", "Tympole", "Palpitoad", "Seismitoad", "Sawk", "Sewaddle", "Swadloon", "Leavanny", "Venipede", "Whirlipede", "Scolipede", "Cottonee", "Whimsicott", "Petilil", "Lilligant", "Basculin", "Sandile", "Krokorok", "Krookodile", "Darumaka", "Darmanitan", "Maractus", "Dwebble", "Scraggy", "Scrafty", "Sigilyph", "Yamask", "Cofagrigus", "Archen", "Archeops", "Trubbish", "Garbodor", "Zorua", "Zoroark", "Minccino", "Cinccino", "Gothita", "Gothorita", "Gothitelle", "Solosis", "Duosion", "Reuniclus", "Ducklett", "Swanna", "Vanillite", "Vanillish", "Vanilluxe", "Deerling", "Sawsbuck", "Emolga", "Karrablast", "Escavalier", "Foongus", "Alomomola", "Joltik", "Galvantula", "Ferroseed", "Ferrothorn", "Klink", "Klang", "Klinklang", "Tynamo", "Eelektrik", "Eelektross", "Elgyem", "Beheeyem", "Litwick", "Lampent", "Chandelure", "Axew", "Fraxure", "Haxorus", "Cubchoo", "Beartic", "Cryogonal", "Accelgor", "Mienfoo", "Mienshao", "Druddigon", "Golett", "Golurk", "Pawniard", "Bisharp", "Rufflet", "Braviary", "Vullaby", "Mandibuzz", "Heatmor", "Durant", "Deino", "Zweilous", "Hydreigon", "Larvesta", "Volcarona", "Cobalion", "Terrakion", "Virizion", "Tornadus", "Thundurus", "Reshiram", "Zekrom", "Landorus", "Kyurem", "Keldeo", "Meloetta", "Genesect"]},
  {"slug": "kalos", "name": "Kalos", "generation": 6, "roster": ["Chespin", "Quilladin", "Chesnaught", "Fennekin", "Braixen", "Delphox", "Froakie", "Frogadier", "Greninja", "Bunnelby", "Diggersby", "Fletchling", "Fletchinder", "Talonflame", "Scatterbug", "Spewpa", "Vivillon", "Litleo", "Flabébé", "Floette", "Florges", "Skiddo", "Gogoat", "Pancham", "Pangoro", "Furfrou", "Espurr", "Meowstic", "Honedge", "Doublade", "Aegislash", "Spritzee", "Swirlix", "Slurpuff", "Inkay", "Malamar", "Binacle", "Barbaracle", "Skrelp", "Dragalge", "Clauncher", "Clawitzer", "Helioptile", "Heliolisk", "Tyrunt", "Tyrantrum", "Amaura", "Aurorus", "Sylveon", "Hawlucha", "Dedenne", "Carbink", "Goomy", "Sliggoo", "Goodra", "Klefki", "Phantump", "Trevenant", "Pumpkaboo", "Gourgeist", "Bergmite", "Avalugg", "Noibat", "Noivern", "Xerneas", "Yveltal", "Zygarde", "Diancie", "Hoopa", "Volcanion"]},
  {"slug": "alola", "name": "Alola", "generation": 7, "roster": ["Rowlet", "Dartrix", "Decidueye", "Litten", "Torracat", "Incineroar", "Popplio", "Brionne", "Primarina", "Pikipek", "Yungoos", "Grubbin", "Charjabug", "Vikavolt", "Crabrawler", "Crabominable", "Oricorio", "Cutiefly", "Ribombee", "Rockruff", "Lycanroc", "Wishiwashi", "Mareanie", "Toxapex", "Mudbray", "Mudsdale", "Dewpider", "Araquanid", "Fomantis", "Lurantis", "Morelull", "Salandit", "Salazzle", "Stufful", "Bewear", "Bounsweet", "Steenee", "Tsareena", "Comfey", "Passimian", "Wimpod", "Golisopod", "Sandygast", "Palossand", "Pyukumuku", "Type: Null", "Silvally", "Minior", "Komala", "Turtonator", "Togedemaru", "Mimikyu", "Bruxish", "Drampa", "Dhelmise", "Jangmo-o", "Hakamo-o", "Kommo-o", "Tapu Koko", "Tapu Lele", "Tapu Bulu", "Tapu Fini", "Cosmog", "Cosmoem", "Solgaleo", "Lunala", "Nihilego", "Buzzwole", "Pheromosa", "Xurkitree", "Celesteela", "Kartana", "Guzzlord", "Necrozma", "Magearna", "Marshadow", "Poipole", "Naganadel", "Stakataka", "Blacephalon", "Zeraora", "Meltan", "Melmetal"]},
  {"slug": "galar", "name": "Galar", "generation": 8, "roster": ["Grookey", "Thwackey", "Rillaboom", "Scorbunny", "Raboot", "Cinderace", "Sobble", "Drizzile", "Inteleon", "Skwovet", "Greedent", "Rookidee", "Corvisquire", "Corviknight", "Blipbug", "Dottler", "Orbeetle", "Nickit", "Thievul", "Gossifleur", "Eldegoss", "Wooloo", "Dubwool", "Chewtle", "Drednaw", "Yamper", "Boltund", "Applin", "Flapple", "Appletun", "Silicobra", "Sandaconda", "Cramorant", "Arrokuda", "Barraskewda", "Toxel", "Toxtricity", "Sizzlipede", "Centiskorch", "Clobbopus", "Grapploct", "Sinistea", "Polteageist", "Hatenna", "Hattrem", "Hatterene", "Impidimp", "Morgrem", "Grimmsnarl", "Obstagoon", "Perrserker", "Cursola", "Runerigus", "Milcery", "Alcremie", "Pincurchin", "Snom", "Frosmoth", "Stonjourner", "Eiscue", "Indeedee", "Morpeko", "Dracozolt", "Arctozolt", "Dracovish", "Arctovish", "Duraludon", "Dreepy", "Drakloak", "Dragapult", "Zacian", "Zamazenta", "Eternatus", "Kubfu", "Urshifu", "Regieleki", "Regidrago", "Glastrier", "Spectrier", "Calyrex", "Wyrdeer", "Kleavor", "Ursaluna", "Basculegion", "Sneasler", "Overqwil", "Enamorus"]},
  {"slug": "paldea", "name": "Paldea", "generation": 9, "roster": ["Sprigatito", "Floragato", "Meowscarada", "Fuecoco", "Crocalor", "Skeledirge", "Quaxly", "Quaxwell", "Quaquaval", "Lechonk", "Oinkologne", "Tarountula", "Spidops", "Nymble", "Lokix", "Pawmi", "Pawmo", "Pawmot", "Tandemaus", "Maushold", "Fidough", "Dachsbun", "Smoliv", "Arboliva", "Nacli", "Naclstack", "Garganacl", "Charcadet", "Armarouge", "Ceruledge", "Tadbulb", "Bellibolt", "Wattrel", "Kilowattrel", "Bramblin", "Capsakid", "Scovillain", "Rellor", "Flittle", "Tinkatink", "Tinkatuff", "Tinkaton", "Wiglett", "Wugtrio", "Finizen", "Palafin", "Varoom", "Revavroom", "Cyclizar", "Orthworm", "Glimmet", "Glimmora", "Greavard", "Houndstone", "Cetoddle", "Cetitan", "Veluza", "Dondozo", "Tatsugiri", "Annihilape", "Clodsire", "Farigiraf", "Dudunsparce", "Kingambit", "Great Tusk", "Scream Tail", "Flutter Mane", "Slither Wing", "Sandy Shocks", "Iron Bundle", "Iron Hands", "Iron Moth", "Iron Thorns", "Frigibax", "Arctibax", "Baxcalibur", "Gholdengo", "Chi-Yu", "Roaring Moon", "Iron Valiant", "Koraidon", "Walking Wake", "Iron Leaves", "Dipplin", "Poltchageist", "Sinistcha", "Munkidori", "Fezandipiti", "Ogerpon", "Archaludon", "Hydrapple", "Terapagos"]}
];

const survivorSources = [
  { label: "PokeSurvivor developer: searchable game Pokédex", url: "https://pokesurvivor.com/en/pokedex/", checkedAt: "2026-10-29" },
  { label: "PokeSurvivor developer: fixed roster revision d667c21", url: "https://github.com/JPTER78/pokesurvivor/blob/d667c216ddc99ee7bbb16a0ca0528f25461f037e/js/data/pokedex.js", checkedAt: "2026-10-29" },
  { label: "PokeAPI: English species-name reference (names only)", url: "https://github.com/PokeAPI/pokeapi/blob/2bf639e5572812a67d2b94903fdcb9d095f5aeb2/data/v2/csv/pokemon_species_names.csv", checkedAt: "2026-10-29" },
];

export const EXPANSION13_KEYWORDS = [
  ...SURVIVOR_REGIONS.map(({ slug, name, generation, roster }) => ({
    slug: `pokemon-survivor-${slug}`,
    name: `PokéSurvivor ${name}`,
    term: `pokemon survivor ${slug} tier list`,
    category: "gaming",
    collection: "pokemon-survivor",
    score: 0,
    contentUpdatedAt: "2026-10-29",
    seoTitle: `PokeSurvivor ${name} Tier List — ${roster.length} Pokémon & Maker`,
    seoDescription: `Rank ${roster.length} verified ${name} Pokémon in PokeSurvivor. Build your own unranked board, edit it on mobile and export a free PNG. Part of the 966-Pokémon collection.`,
    about: `This PokeSurvivor ${name} tier-list template contains the ${roster.length} entries assigned to generation ${generation} in the fan game's verified Pokédex snapshot. Together, the nine regional boards cover 966 distinct national Pokédex IDs in revision d667c21. They describe this game version, not every Pokémon in the franchise.`
      + (generation === 8 ? " The game groups Hisui-era species with generation eight; this board follows that grouping." : ""),
    angle: "Compare Pokémon at the same evolution stage and under the same run conditions. Choose one criterion, such as survivability, starting move compatibility or personal favourites, then rank only the entries you have used. Unranked entries are not weak entries. This source establishes a roster, not tested win rates or a universal S tier.",
    aliases: [`poke survivor ${slug} tier list`, `pokesurvivor ${slug} tier list`],
    roster,
    sources: survivorSources,
    faqs: [
      [`Does this contain every ${name} Pokémon in PokeSurvivor?`,
        `It contains all ${roster.length} entries assigned to the game's generation-${generation} group in the cited revision. Later game updates can change that scope.`
        + (generation === 8 ? " The generation-eight group also includes Hisui-era species." : " The developer's game roster is the reference, rather than the full franchise Pokédex.")],
      ["Where are the other regions and starting partners?", "Use the related-roster selector on this page to open any of the nine regions, the 29 starting partners or the 103 base moves. Each board has a separate scope so a long collection remains practical to edit."],
      ["Are shiny and Mega forms separate entries?", "No. Each national Pokédex ID appears once across the nine boards. Cosmetic, regional, Mega and temporary battle forms are not duplicated as separate entries. Add a clearly named variant yourself if it matters to your comparison."],
      ["Can I edit and share this list on my phone?", "Yes. Tap an item and then a row, or drag it into a tier. Export a free PNG when you are ready. Only the entries you choose to rank need to appear in your finished comparison."],
      ["Is this an official Pokémon game or an official strength ranking?", "No. PokeSurvivor is a fan project by JPTER78. This independent tool lists verified names and lets you make your own ranking; it is not endorsed by Pokémon's rights holders."],
    ],
  })),
  {
    "slug": "chaos-zero-nightmare",
    "name": "Chaos Zero Nightmare",
    "term": "chaos zero nightmare tier list",
    "category": "gaming",
    "score": 0,
    "contentUpdatedAt": "2026-10-29",
    "seoTitle": "Chaos Zero Nightmare Tier List — 20 Combatants & Free Maker",
    "seoDescription": "Make a Chaos Zero Nightmare tier list with 20 officially profiled combatants. Compare your team, edit the roster and export a free PNG. No preset meta ranks.",
    "about": "Create your own Chaos Zero Nightmare tier list with 20 combatants verified against Smilegate's official English character data. This is a selected roster, not the complete character collection. Every combatant starts unranked so you can compare the teams and encounters you have actually played.",
    "angle": "Choose one encounter and a comparable level of investment before ranking combatants. Separate personal favourites from performance, and explain whether you value damage, survival, card draw or team synergy. Check recruitment availability in the game before spending currency.",
    "aliases": [
      "czn tier list",
      "chaos zero nightmare combatants tier list"
    ],
    "roster": [
      "Rossweisse",
      "Arabella",
      "Heidemarie",
      "Narja",
      "Sereniel",
      "Chizuru",
      "Yuki",
      "Renoa",
      "Mika",
      "Haru",
      "Owen",
      "Maribell",
      "Beryl",
      "Luke",
      "Lucas",
      "Cassius",
      "Khalipe",
      "Hugo",
      "Magna",
      "Veronica"
    ],
    "sources": [
      {
        "label": "Smilegate/STOVE: official character configuration",
        "url": "https://static-pubcomm.onstove.com/live/czn/dataization/czn_homepage_brand_characterConfig.json",
        "checkedAt": "2026-10-29"
      },
      {
        "label": "Smilegate/STOVE: official English character names",
        "url": "https://static-pubcomm.onstove.com/live/czn/multilingual/czn_homepage_brand_character.json",
        "checkedAt": "2026-10-29"
      }
    ],
    "faqs": [
      [
        "Is this a complete Chaos Zero Nightmare character list?",
        "No. This template contains 20 combatants verified from the official website's character profiles. It is a selected starting roster, and the editor lets you add another character after checking its identity."
      ],
      [
        "Who is the best CZN combatant?",
        "This page has not independently benchmarked a current meta. Decide which encounter and team you are comparing, keep investment consistent, and use the editable rows to record your own results."
      ],
      [
        "Does this board include Partners?",
        "No. The source distinguishes Combatants from Partners; this board uses Combatants only. A support Partner should not be ranked as if it were a playable Combatant."
      ],
      [
        "Can I make and share a CZN tier list for free?",
        "Yes. Move the named combatants into tiers and export a free PNG or save a public board link. An account is optional for keeping saved boards in your library."
      ]
    ]
  },
  {
    "slug": "stella-sora",
    "name": "Stella Sora",
    "term": "stella sora tier list",
    "category": "gaming",
    "score": 0,
    "contentUpdatedAt": "2026-10-29",
    "seoTitle": "Stella Sora Tier List — 29 Featured Trekkers & Free Maker",
    "seoDescription": "Build a Stella Sora tier list with 29 officially featured Trekkers. Rank your favourites, compare team roles and export a free PNG from the editable board.",
    "about": "Make a Stella Sora tier list with 29 Trekkers featured on Yostar's official English website. This is a selected character template rather than a complete in-game roster. Distinct forms such as Noya and Firstlight Noya have separate entries, and all rows begin unranked.",
    "angle": "Choose a clear purpose for your ranking: a team for one activity, ease of control, or personal favourites. Compare similar investment and explain how a Trekker fits the rest of the team. Use current in-game details to confirm skills and recruitment availability; a website profile is not evidence of a universal best pick.",
    "aliases": [
      "stella sora trekkers tier list"
    ],
    "roster": [
      "Firstlight Noya",
      "Allie",
      "Eleanor",
      "Karin",
      "Suntide Willow",
      "Chaton",
      "Sparkla",
      "Firefly",
      "Otoha",
      "Donna",
      "Wraith",
      "Coronis",
      "Firenze",
      "Snowish Laru",
      "Nazuka",
      "Fuyuka",
      "Shia",
      "Chitose",
      "Amber",
      "Noya",
      "Iris",
      "Chixia",
      "Nanoha",
      "Ann",
      "Freesia",
      "Gerie",
      "Nazuna",
      "Minova",
      "Mistique"
    ],
    "sources": [
      {
        "label": "Yostar: official Stella Sora character profiles",
        "url": "https://www.stellasora.global/",
        "checkedAt": "2026-10-29"
      },
      {
        "label": "Yostar: Firstlight Noya recruitment announcement",
        "url": "https://stellasora.global/news/4926",
        "checkedAt": "2026-10-29"
      }
    ],
    "faqs": [
      [
        "Does this Stella Sora tier list include every Trekker?",
        "No. It starts with 29 names featured on the official English website. The live game may include additional Trekkers. Add a verified missing name in the editor instead of treating this selection as the complete roster."
      ],
      [
        "Are Noya and Firstlight Noya the same entry?",
        "They are separate named entries in the official profiles and remain separate in this template. Likewise, Snowish Laru and Suntide Willow keep their full form names so different versions are not silently merged."
      ],
      [
        "Which Stella Sora Trekker belongs in S tier?",
        "This editor does not publish a tested meta ranking. Pick one activity, keep investment comparable, and rank Trekkers according to your own results and team needs."
      ],
      [
        "Can I use this Stella Sora tier list maker on mobile?",
        "Yes. Tap a Trekker and then choose a tier, or use drag and drop where supported. Download a free PNG or share your saved board when it is ready."
      ]
    ]
  }
];
