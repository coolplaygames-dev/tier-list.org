// Rosters for the 2026-11-01 content pass, published 2026-11-01.
// Every name comes from the source the page cites; nothing the source ranked is
// re-published as this site's ranking. Five rosters read off their cited source
// on 2026-11-01. Two of them are far larger than the boards built so far, which
// is why `MAX_ITEMS` in src/lib/list-data.js moved to 1200 in the same pass: a
// saved board used to be cut off at 240 items, and 706 heroes would have lost
// two thirds of the pool on the first save.

export const EXPANSION20_KEYWORDS = [
  {
    slug: "fire-emblem",
    name: "Fire Emblem",
    term: "tier list fire emblem",
    category: "gaming",
    score: 15,
    contentUpdatedAt: "2026-11-01",
    seoTitle: "Fire Emblem Tier List — All 15 Main-Series Games",
    seoDescription:
      "All 15 main-series Fire Emblem games on one board, from the 1990 Famicom original " +
      "to Fortune's Weave. Rank them yourself, export a PNG, share a link.",
    about:
      "Fire Emblem is Nintendo's tactical role-playing series, and this board carries its " +
      "fifteen main-series games, from Shadow Dragon and the Blade of Light on the Famicom " +
      "in 1990 to Fortune's Weave. The names come from Wikipedia's list of Fire Emblem video " +
      "games, which records release order and platform rather than any ranking. Remakes and " +
      "spin-offs are left off so each entry is a different game and a ranking compares like " +
      "with like.",
    angle:
      "Arguments about this series are usually about story, not systems, so fix one criterion " +
      "before you start: map design, cast, or how well a game teaches a newcomer. Ranking " +
      "fifteen titles on all three at once produces a board nobody can defend.",
    aliases: [
      "tier list fire emblem",
      "fire emblem tier list",
      "fire emblem games tier list",
      "fire emblem series tier list",
      "fire emblem game ranking",
      "best fire emblem game",
    ],
    roster: [
      "Fire Emblem: Shadow Dragon and the Blade of Light", "Fire Emblem Gaiden", "Fire Emblem: Mystery of the Emblem", "Fire Emblem: Genealogy of the Holy War", "Fire Emblem: Thracia 776", "Fire Emblem: The Binding Blade", "Fire Emblem: The Blazing Blade", "Fire Emblem: The Sacred Stones",
      "Fire Emblem: Path of Radiance", "Fire Emblem: Radiant Dawn", "Fire Emblem Awakening", "Fire Emblem Fates", "Fire Emblem: Three Houses", "Fire Emblem Engage", "Fire Emblem: Fortune's Weave",
    ],
    sources: [
      {
        label:
          "Wikipedia: List of Fire Emblem video games, main-series table with release date " +
          "and platform (release order only, no ranking)",
        url: "https://en.wikipedia.org/wiki/List_of_Fire_Emblem_video_games",
        checkedAt: "2026-11-01",
      },
    ],
    faqs: [
      [
        "Does this board rank the games?",
        "No. The roster is the fifteen main-series titles in release order, taken from the " +
        "Wikipedia table, and every tier is filled in by whoever opens the maker. Nothing " +
        "here claims a community consensus, and the vote on this page is separate again.",
      ],
      [
        "Why are the remakes and spin-offs missing?",
        "Shadow Dragon, New Mystery of the Emblem and Echoes remade earlier games, and the " +
        "Warriors titles are action spin-offs. Leaving them out keeps one entry per mainline " +
        "game, so a tier row compares games rather than a game against its own remake.",
      ],
      [
        "Which order should a newcomer play in?",
        "That depends on what you want from it. Three Houses and Awakening are the usual " +
        "story-first starting points, The Blazing Blade teaches the basics gently, and " +
        "Radiant Dawn is written as a sequel to Path of Radiance rather than a fresh start.",
      ],
      [
        "Where does Fortune's Weave fit?",
        "It is the newest main-series entry on the Wikipedia table, listed for the Switch 2. " +
        "It sits on the board beside the rest with no tier of its own, which is the honest " +
        "position while the game is newer than most readers' experience with it.",
      ],
    ],
  },
  {
    slug: "fire-emblem-heroes",
    name: "Fire Emblem Heroes",
    term: "tier list fire emblem heroes",
    category: "gaming",
    score: 10,
    contentUpdatedAt: "2026-11-01",
    seoTitle: "Fire Emblem Heroes Tier List — All 706 Heroes",
    seoDescription:
      "Every character in Fire Emblem Heroes, 706 of them, on one unranked board you fill " +
      "in yourself. Free maker, PNG export, shareable link, no account needed.",
    about:
      "Fire Emblem Heroes is Nintendo's mobile tactical RPG, and its cast is drawn from every " +
      "game in the series. The 706 names here are the characters in the game's own wiki unit " +
      "table, which holds 1,469 unit pages; collapsing alternate versions of the same " +
      "character leaves 706. Only names are taken from that table, and the table lists who " +
      "exists rather than who is strong, so no tier is pre-filled.",
    angle:
      "Heroes turns over with every banner, so a ranking written today is stale in six weeks. " +
      "Build the board around the roles you are short of, such as a red nuke, a healer or a " +
      "dancer, and re-sort it after each banner instead of trusting last season's order.",
    aliases: [
      "tier list fire emblem heroes",
      "fire emblem heroes tier list",
      "feh tier list",
      "fe heroes tier list",
      "fire emblem heroes characters",
      "fire emblem heroes best heroes",
      "fire emblem heroes ranking",
    ],
    roster: [
      "Abel", "Aelfric", "Alcryst", "Alear", "Alfaðör", "Alfonse", "Alfred", "Alm",
      "Altena", "Altina", "Amelia", "Anankos", "Anna", "Annand", "Annette", "Arden",
      "Ares", "Arete", "Arion", "Arlen", "Arthur", "Artur", "Arval", "Arvis",
      "Asbel", "Ash", "Ashe", "Ashera", "Ashnard", "Askr", "Astram", "Astrid",
      "Athena", "Athos", "Atlas", "August", "Aversa", "Ayra", "Azama", "Azelle",
      "Azura", "Baldr", "Balthus", "Bantu", "Barst", "Bartre", "Basilio", "Bastian",
      "Benny", "Berkut", "Bernadetta", "Bertram", "Beruka", "Black Knight", "Boey", "Bors",
      "Boucheron", "Boyd", "Brady", "Bramimond", "Brigand Boss", "Brigid", "Brunnya", "Bruno",
      "Byleth", "Caeda", "Caeldori", "Caellach", "Cai", "Cain", "Caineghis", "Camilla",
      "Camus", "Canas", "Candace", "Canis", "Caspar", "Castor", "Cath", "Catherine",
      "Catria", "Cecilia", "Ced", "Celica", "Cervantes", "Chad", "Charlotte", "Cherche",
      "Chloé", "Chrom", "Chulainn", "Citrinne", "Clair", "Clanne", "Clarine", "Clarisse",
      "Claud", "Claude", "Clive", "Colm", "Conrad", "Constance", "Cordelia", "Cormag",
      "Cornelia", "Corrin", "Cynthia", "Cyril", "Céline", "Dagdar", "Dagr", "Darros",
      "Death Knight", "Dedue", "Deen", "Deirdre", "Delthea", "Dew", "Dheginsea", "Diamant",
      "Dieck", "Dietrich", "Dimitri", "Donnel", "Dorcas", "Dorothea", "Dorothy", "Dozla",
      "Draug", "Duessel", "Duma", "Dwyer", "Díthorba", "Echidna", "Edain", "Edelgard",
      "Edward", "Effie", "Eikþyrnir", "Eir", "Eirika", "Eitr", "Eitri", "Eldigan",
      "Eleonora", "Elffin", "Elice", "Elimine", "Elincia", "Elise", "Eliwood", "Elm",
      "Embla", "Emmeryn", "Ena", "Ephraim", "Eremiya", "Erinys", "Erk", "Eshmel",
      "Est", "Ethlyn", "Etie", "Ewan", "Excellus", "Eyvel", "Fae", "Fargus",
      "Farina", "Faye", "Febail", "Fee", "Felicia", "Felix", "Ferdinand", "Fernand",
      "Finn", "Fiora", "Fir", "Fjorm", "Flame Emperor", "Flavia", "Flayn", "Flora",
      "Florina", "Fogado", "Fomortiis", "Forde", "Forrest", "Forsyth", "Framme", "Franz",
      "Frederick", "Freyja", "Freyr", "Fuga", "Fáfnir", "Gaius", "Galle", "Galzus",
      "Ganglöt", "Gangrel", "Garcia", "Garon", "Gatekeeper", "Gatrie", "Geese", "Genny",
      "Geoffrey", "Gerik", "Gerome", "Gharnef", "Gilliam", "Ginnungagap", "Glen", "Goldmary",
      "Gonzalez", "Gordin", "Gotoh", "Gray", "Green Bat", "Green Bow", "Green Cavalier", "Green Flier",
      "Green Fáfnir", "Green Mage", "Green Manakete", "Green Thief", "Gregor", "Greil", "Grima", "Griss",
      "Gromell", "Gróa", "Guinivere", "Gullveig", "Gunnthrá", "Gunter", "Gustav", "Guy",
      "Gwendolyn", "Haar", "Haitaka", "Hana", "Hans", "Hapi", "Hardin", "Harken",
      "Hawkeye", "Hayato", "Heath", "Heather", "Hector", "Heimdallr", "Heiðr", "Heiðrún",
      "Hel", "Helbindi", "Henriette", "Henry", "Hestia", "Hilda", "Hinata", "Hinoka",
      "Holst", "Homer", "Hortensia", "Hræsvelgr", "Hríd", "Hubert", "Hugh", "Höðr",
      "Iago", "Idunn", "Ignatz", "Igrene", "Ike", "Ilyana", "Ingrid", "Inigo",
      "Innes", "Isadora", "Ishtar", "Itsuki", "Ivy", "Jade", "Jaffar", "Jagen",
      "Jakob", "Jamke", "Janaff", "Jarod", "Jedah", "Jeorge", "Jeralt", "Jesse",
      "Jill", "Jorge", "Joshua", "Julia", "Julian", "Julius", "Juno", "Jörmungandr",
      "Kaden", "Kagero", "Kagetsu", "Kamui", "Kana", "Karel", "Karin", "Karla",
      "Katarina", "Kaze", "Keaton", "Kellam", "Kempf", "Kent", "Kiragi", "Kiran",
      "Kiria", "Kjelle", "Klein", "Kliff", "Knoll", "Kris", "Kronya", "Kurt",
      "Kurthnaga", "Kvasir", "Kyle", "Kyza", "L'Arachel", "Lachesis", "Laegjarn", "Laevatein",
      "Lamia", "Lana", "Lance Cavalier", "Lance Dragon", "Lance Fighter", "Lance Flier", "Lance Knight", "Lapis",
      "Lara", "Larcei", "Larum", "Laslow", "Laurent", "Leanne", "Leda", "Legault",
      "Legion", "Leif", "Leila", "Lena", "Lene", "Leo", "Leon", "Leonardo",
      "Leonie", "Lethe", "Letizia", "Lewyn", "Lex", "Libra", "Lifis", "Lilina",
      "Lilith", "Limstella", "Linde", "Linhardt", "Linoan", "Linus", "Lissa", "Lloyd",
      "Loki", "Lon'qu", "Lorenz", "Louis", "Louise", "Lowen", "Lucia", "Lucina",
      "Lucius", "Ludveck", "Lugh", "Lukas", "Luke", "Lumera", "Lute", "Luthier",
      "Lyn", "Lyon", "Lyre", "Lysithea", "Læraðr", "Líf", "Machyua", "Mae",
      "Malice", "Mamori", "Manuela", "Marcia", "Marcus", "Mareeta", "Maria", "Marianne",
      "Maribelle", "Marisa", "Mark", "Marla", "Marni", "Marth", "Mathilda", "Matthew",
      "Matthis", "Mauvier", "Medeus", "Melady", "Melíai", "Mercedes", "Merlinus", "Merric",
      "Merrin", "Metodey", "Mia", "Micaiah", "Michalis", "Midir", "Midori", "Miklan",
      "Mikoto", "Mila", "Minerva", "Mirabilis", "Miranda", "Miriel", "Mist", "Monica",
      "Mordecai", "Morgan", "Morva", "Mozu", "Muarim", "Murdock", "Mustafa", "Mycen",
      "Myrrh", "Múspell", "Naesala", "Naga", "Nagi", "Nah", "Nailah", "Nanna",
      "Naoise", "Narcian", "Natasha", "Navarre", "Neimi", "Nel", "Nemesis", "Nephenee",
      "Nergal", "Nerþuz", "Nifl", "Niime", "Niles", "Nils", "Nina", "Ninian",
      "Nino", "Niðavellir", "Noah", "Noire", "Nomah", "Norne", "Nowi", "Nuibaba",
      "Nyna", "Nyx", "Níðhöggr", "Nótt", "Oboro", "Odin", "Ogier", "Ogma",
      "Oliver", "Olivia", "Olwen", "Ophelia", "Orochi", "Orson", "Oscar", "Osian",
      "Oswin", "Owain", "Palla", "Pandreo", "Panette", "Panne", "Patty", "Pelleas",
      "Pent", "Peony", "Perceval", "Peri", "Perne", "Petra", "Petrine", "Phila",
      "Phina", "Plumeria", "Priam", "Priscilla", "Python", "Quan", "Rafal", "Rafiel",
      "Raigh", "Ranulf", "Raphael", "Ratatoskr", "Rath", "Raven", "Rebecca", "Red Bat",
      "Red Bow", "Red Cavalier", "Red Flier", "Red Fáfnir", "Red Mage", "Red Manakete", "Red Thief", "Reginn",
      "Reina", "Reinhardt", "Rennac", "Reyson", "Rhajat", "Rhea", "Rhys", "Rickard",
      "Ricken", "Riev", "Rinea", "Rinkah", "Robin", "Roderick", "Rodrigue", "Rolf",
      "Ronan", "Rosado", "Roshea", "Ross", "Roy", "Rudolf", "Rune", "Rutger",
      "Ryoma", "Saber", "Safy", "Saias", "Sain", "Saizo", "Sakura", "Saleh",
      "Salem", "Sanaki", "Sara", "Saul", "Say'ri", "Scarlet", "Scáthach", "Seadall",
      "Sedgar", "Seiros", "Seiðr", "Selena", "Seliph", "Selkie", "Sephiran", "Serra",
      "Seteth", "Seth", "Setsuna", "Severa", "Shamir", "Shanna", "Shannan", "Sharena",
      "Shea", "Sheena", "Shez", "Shigure", "Shinon", "Shiro", "Shura", "Siegbert",
      "Sigrun", "Sigurd", "Silas", "Silque", "Silvia", "Sirius", "Skrimir", "Soleil",
      "Solon", "Sombron", "Sonia", "Sonya", "Sophia", "Soren", "Sothe", "Sothis",
      "Stahl", "Steam Axe", "Steam Lance", "Steam Sword", "Stefan", "Subaki", "Sue", "Sully",
      "Sumia", "Surtr", "Sword Cavalier", "Sword Dragon", "Sword Fighter", "Sword Flier", "Sword Knight", "Sylvain",
      "Syrene", "Tailtiu", "Takumi", "Tana", "Tanith", "Tanya", "Tatiana", "Tethys",
      "Tharja", "Thea", "Theodora", "Thief", "Thrasir", "Thórr", "Tibarn", "Tiki",
      "Timerra", "Tina", "Tine", "Titania", "Tobin", "Tormod", "Travant", "Triandra",
      "Troubadour", "Tsubasa", "Ullr", "Ursula", "Uther", "Vaida", "Vaike", "Valbar",
      "Validar", "Valter", "Vanessa", "Vanitas", "Veld", "Velouria", "Veronica", "Veyle",
      "Vigarde", "Vika", "Virion", "Volke", "Vyland", "Váli", "Walhart", "Wallace",
      "Wil", "Wolf", "Wolt", "Wrys", "Xander", "Xane", "Yarne", "Yen'fay",
      "Ylgr", "Ymir", "Yukimura", "Yuliya", "Yunaka", "Yune", "Yuri", "Zeiss",
      "Zeke", "Zelestia", "Zelgius", "Zelkov", "Zelot", "Zephia", "Zephiel", "Zihark",
      "Ótr", "Þjazi",
    ],
    sources: [
      {
        label:
          "Fire Emblem Heroes Wiki (Fandom): Units cargo table, one row per unit page with " +
          "character name and title (character list only, no ranking)",
        url: "https://feheroes.fandom.com/wiki/Special:CargoTables/Units",
        checkedAt: "2026-11-01",
      },
    ],
    faqs: [
      [
        "Is this a current meta tier list?",
        "No. The roster is the full character list from the wiki's unit table with no " +
        "strength data attached, so nothing arrives pre-ranked. What fills the tiers is your " +
        "own board, and the community vote on this page is tracked separately from it.",
      ],
      [
        "Why 706 characters and not 1,469 units?",
        "The wiki keeps one page per unit, and most characters have several: a base version, " +
        "a brave version, a summer version and so on. This board keeps one entry per " +
        "character so you rank characters rather than outfits. To rank individual units, add " +
        "them by name in the maker.",
      ],
      [
        "Do newer heroes always beat older ones?",
        "Power creep is real but uneven. A launch-era dancer still does something a 2026 sword " +
        "cannot, and support roles age better than damage roles. That is why the board is " +
        "built around the role you are missing instead of a single overall order.",
      ],
      [
        "Can I save a board with all 706 heroes on it?",
        "Yes. The maker loads the whole roster and a saved board keeps every item in the pool, " +
        "including the ones you have not placed yet. Share links and PNG exports work without " +
        "an account.",
      ],
    ],
  },
  {
    slug: "animal-crossing",
    name: "Animal Crossing",
    term: "tier list animal crossing",
    category: "gaming",
    score: 8,
    contentUpdatedAt: "2026-11-01",
    seoTitle: "Animal Crossing Tier List — All 417 Villagers",
    seoDescription:
      "All 417 New Horizons villagers from Nookipedia on one board you rank yourself. " +
      "Free maker, PNG export, shareable link, no account required.",
    about:
      "Animal Crossing villagers are the animals who move onto your island, and New Horizons " +
      "has 417 of them. Every name on this board comes from Nookipedia's list of villagers, " +
      "filtered to the New Horizons column. Nookipedia records species, personality and which " +
      "games each villager appears in; it publishes no ranking, and neither does this page.",
    angle:
      "Villager value is decided by taste and by island rules, not by stats, so sort on the " +
      "criterion you actually care about: species variety, personality coverage, or the look " +
      "of the island you are building. A board copied from someone else's favourites will not " +
      "survive a single hunt.",
    aliases: [
      "tier list animal crossing",
      "animal crossing tier list",
      "animal crossing villagers tier list",
      "animal crossing new horizons villagers",
      "acnh villager tier list",
      "animal crossing villager tier list",
      "acnh villagers tier list",
      "best animal crossing villagers",
    ],
    roster: [
      "Ace", "Admiral", "Agent S", "Agnes", "Al", "Alfonso", "Alice", "Alli",
      "Amelia", "Anabelle", "Anchovy", "Angus", "Anicotti", "Ankha", "Annalisa", "Annalise",
      "Antonio", "Apollo", "Apple", "Astrid", "Audie", "Aurora", "Ava", "Avery",
      "Axel", "Azalea", "Baabara", "Bam", "Bangle", "Barold", "Bea", "Beardo",
      "Beau", "Becky", "Bella", "Benedict", "Benjamin", "Bertha", "Bettina", "Bianca",
      "Biff", "Big Top", "Bill", "Billy", "Biskit", "Bitty", "Blaire", "Blanche",
      "Bluebear", "Bob", "Bonbon", "Bones", "Boomer", "Boone", "Boots", "Boris",
      "Boyd", "Bree", "Broccolo", "Broffina", "Bruce", "Bubbles", "Buck", "Bud",
      "Bunnie", "Butch", "Buzz", "Cally", "Camofrog", "Canberra", "Candi", "Carmen",
      "Caroline", "Carrie", "Cashmere", "Cece", "Celia", "Cephalobot", "Cesar", "Chabwick",
      "Chadder", "Chai", "Charlise", "Chelsea", "Cheri", "Cherry", "Chester", "Chevre",
      "Chief", "Chops", "Chow", "Chrissy", "Claude", "Claudia", "Clay", "Cleo",
      "Clyde", "Coach", "Cobb", "Coco", "Cole", "Colton", "Cookie", "Cousteau",
      "Cranston", "Croque", "Cube", "Curlos", "Curly", "Curt", "Cyd", "Cyrano",
      "Daisy", "Deena", "Deirdre", "Del", "Deli", "Derwin", "Diana", "Diva",
      "Dizzy", "Dobie", "Doc", "Dom", "Dora", "Dotty", "Drago", "Drake",
      "Drift", "Ed", "Egbert", "Elise", "Ellie", "Elmer", "Eloise", "Elvis",
      "Erik", "Eugene", "Eunice", "Faith", "Fang", "Fauna", "Felicity", "Filbert",
      "Flip", "Flo", "Flora", "Flurry", "Francine", "Frank", "Freckles", "Frett",
      "Freya", "Friga", "Frita", "Frobert", "Fuchsia", "Gabi", "Gala", "Gaston",
      "Gayle", "Genji", "Gigi", "Gladys", "Gloria", "Goldie", "Gonzo", "Goose",
      "Graham", "Greta", "Grizzly", "Groucho", "Gruff", "Gwen", "Hamlet", "Hamphrey",
      "Hans", "Harry", "Hazel", "Henry", "Hippeux", "Hopkins", "Hopper", "Hornsby",
      "Huck", "Hugh", "Iggly", "Ike", "Ione", "Jacob", "Jacques", "Jambette",
      "Jay", "Jeremiah", "Jitters", "Joey", "Judy", "Julia", "Julian", "June",
      "Kabuki", "Katt", "Keaton", "Ken", "Ketchup", "Kevin", "Kid Cat", "Kidd",
      "Kiki", "Kitt", "Kitty", "Klaus", "Knox", "Kody", "Kyle", "Leonardo",
      "Leopold", "Lily", "Limberg", "Lionel", "Lobo", "Lolly", "Lopez", "Louie",
      "Lucha", "Lucky", "Lucy", "Lyman", "Mac", "Maddie", "Maelle", "Maggie",
      "Mallary", "Maple", "Marcel", "Marcie", "Margie", "Marina", "Marlo", "Marshal",
      "Marty", "Mathilda", "Megan", "Melba", "Merengue", "Merry", "Midge", "Mineru",
      "Mint", "Mira", "Miranda", "Mitzi", "Moe", "Molly", "Monique", "Monty",
      "Moose", "Mott", "Muffy", "Murphy", "Nan", "Nana", "Naomi", "Nate",
      "Nibbles", "Norma", "O'Hare", "Octavian", "Olaf", "Olive", "Olivia", "Opal",
      "Ozzie", "Pancetti", "Pango", "Paolo", "Papi", "Pashmina", "Pate", "Patty",
      "Paula", "Peaches", "Peanut", "Pecan", "Peck", "Peewee", "Peggy", "Pekoe",
      "Penelope", "Petri", "Phil", "Phoebe", "Pierce", "Pietro", "Pinky", "Piper",
      "Pippy", "Plucky", "Pompom", "Poncho", "Poppy", "Portia", "Prince", "Puck",
      "Puddles", "Pudge", "Punchy", "Purrl", "Queenie", "Quillson", "Quinn", "Raddle",
      "Rasher", "Raymond", "Reneigh", "Renée", "Rex", "Rhonda", "Ribbot", "Ricky",
      "Rilla", "Rio", "Rizzo", "Roald", "Robin", "Rocco", "Rocket", "Rod",
      "Rodeo", "Rodney", "Rolf", "Rooney", "Rory", "Roscoe", "Rosie", "Roswell",
      "Rowan", "Ruby", "Rudy", "Sally", "Samson", "Sandy", "Sasha", "Savannah",
      "Scoot", "Shari", "Sheldon", "Shep", "Sherb", "Shino", "Simon", "Skye",
      "Sly", "Snake", "Snooty (villager)", "Soleil", "Sparro", "Spike", "Spork", "Sprinkle",
      "Sprocket", "Static", "Stella", "Sterling", "Stinky", "Stitches", "Stu", "Sydney",
      "Sylvana", "Sylvia", "T-Bone", "Tabby", "Tad", "Tammi", "Tammy", "Tangy",
      "Tank", "Tasha", "Teddy", "Tex", "Tia", "Tiansheng", "Tiffany", "Timbra",
      "Tipper", "Toby", "Tom", "Truffles", "Tucker", "Tulin", "Tutu", "Twiggy",
      "Tybalt", "Ursala", "Velma", "Vesta", "Vic", "Viché", "Victoria", "Violet",
      "Vivian", "Vladimir", "Wade", "Walker", "Walt", "Wart Jr.", "Weber", "Wendy",
      "Whitney", "Willow", "Winnie", "Wolfgang", "Yuka", "Zell", "Zoe", "Zucker",
      "Étoile",
    ],
    sources: [
      {
        label:
          "Nookipedia: List of villagers, appearance-by-game table with species, gender and " +
          "personality (database only, no ranking)",
        url: "https://nookipedia.com/wiki/List_of_villagers",
        checkedAt: "2026-11-01",
      },
    ],
    faqs: [
      [
        "Are these all the New Horizons villagers?",
        "Yes, all 417 that Nookipedia records for the New Horizons column. Special characters " +
        "such as Tom Nook and Isabelle are not villagers, so they are not on this board even " +
        "though they appear on the island.",
      ],
      [
        "Does personality matter for ranking?",
        "It matters for what you can get from the island. Each villager has one of eight " +
        "personalities, and some reactions and recipes only come from a particular one, so a " +
        "board that covers every personality is a practical choice and not just a pretty one.",
      ],
      [
        "Why does the board start unranked?",
        "Because popularity is an opinion you cannot look up. This site publishes no invented " +
        "order, so you drag villagers into tiers and the share link carries your ranking, " +
        "while the community vote on the page shows what other readers chose.",
      ],
    ],
  },
  {
    slug: "idle-heroes",
    name: "Idle Heroes",
    term: "tier list idle heroes",
    category: "gaming",
    score: 9,
    contentUpdatedAt: "2026-11-01",
    seoTitle: "Idle Heroes Tier List — All 108 Heroes, Sorted by You",
    seoDescription:
      "The 108 Idle Heroes characters TouchTapPlay lists, on one unranked board you fill in " +
      "yourself. Free maker, PNG export, shareable link, no account needed.",
    about:
      "Idle Heroes is a mobile idle RPG built around collecting heroes and fitting five of " +
      "them into one team. The 108 names on this board come from TouchTapPlay's character " +
      "list, which prints names and titles without a tier order. The board keeps the names " +
      "only, so every tier starts empty and the order is yours.",
    angle:
      "An idle team is a composition problem before it is a power problem: five slots have to " +
      "cover damage, control and sustain at once. Rank heroes for the slot you are short of, " +
      "and re-sort after a balance patch instead of trusting a list written before it.",
    aliases: [
      "tier list idle heroes",
      "idle heroes tier list",
      "idle heroes characters",
      "idle heroes best heroes",
      "idle heroes hero ranking",
      "idle heroes tier",
    ],
    roster: [
      "Eloise", "Horus", "Ithaqua", "Jahra", "Baade", "Blood Blade", "Kharma", "Tix",
      "Walter", "Aidan", "Gustin", "Kamath", "Lutz", "Corpsedemon", "Onkirimaru", "Annabelle",
      "Azrael", "Dominator", "Field", "Fiona", "Holmes Young", "Penny", "Sherlock", "Xia",
      "Emily", "Flame Strike", "Inosuke", "Sigmund", "Valentino", "Ormus", "UniMax3000", "Iceblink",
      "OD-01", "Miki", "Mirage", "Saja", "Bleecker", "Honor Guard", "King Barton", "Kroos",
      "Skerei", "Cthugha", "Delacium", "Karim", "Nakia", "Queen", "Ignis", "Waldeck",
      "Barea", "Dantalian", "Morax", "Margaret", "Natasha", "Fat Mu", "Gusta", "Lord Balrog",
      "Garuda", "Rogan", "Valkyrie", "Demon Hunter", "Heart Watcher", "Vesa", "Elyvia", "Flora",
      "Freya", "Groo", "Oberon", "Rosa", "Starlight", "Malassa", "Xiahou", "Dragon Slayer",
      "Gloria", "Eddga", "Faceless", "Drake", "Amen-Ra", "Amuvor", "Aspen", "Carrie",
      "Das Moge", "Mihm", "Phorcys", "Dark Arthindol", "Mockman", "Sleepless", "Aida", "Belrain",
      "Asmodel", "Russell", "Eos", "Michelle", "Tara", "Faith Blade", "Andrea", "Gerke",
      "Tussilago", "Lord of Fear – Aspen", "Scarlet Queen – Halora", "Star Swordsman – Mockman", "Mystic Fairy – Freya", "Sword Flash – Xia", "Fairy Queen – Vesa", "The Sun Devourer – Eos",
      "Asmodel the Dauntless", "Star Wing – Jahra", "Lord of Death – Azrael", "Star Alchemist – Holmes Young",
    ],
    sources: [
      {
        label:
          "TouchTapPlay: Idle Heroes tier list and character list, 108 named heroes with " +
          "faction and title (names used, ranking not republished)",
        url: "https://www.touchtapplay.com/idle-heroes-characters-tier-list/",
        checkedAt: "2026-11-01",
      },
    ],
    faqs: [
      [
        "Is this a real tier list?",
        "The roster is real and cited; the tiers are not. No order is published here because " +
        "the game patches values often and a stale ranking is worse than none. The maker is " +
        "the point of the page: you set the order and share it.",
      ],
      [
        "Why are some names two parts, like Star Wing – Jahra?",
        "Those are the titles the source prints in front of a hero's name. Both parts are kept " +
        "so the name stays findable, and you can rename any chip in the maker before you " +
        "share or export the board.",
      ],
      [
        "How many heroes are there?",
        "The cited list carries 108 heroes. That is the number on this board, and the page " +
        "says so rather than padding it. If a patch adds heroes, add them in the maker and " +
        "your board stays yours.",
      ],
    ],
  },
  {
    slug: "shindo-life",
    name: "Shindo Life",
    term: "tier list shindo life",
    category: "gaming",
    score: 11,
    contentUpdatedAt: "2026-11-01",
    seoTitle: "Shindo Life Tier List — 164 Bloodlines to Sort",
    seoDescription:
      "All 164 bloodlines Pocket Gamer names for Shindo Life, on one unranked board you fill " +
      "in yourself. Free maker, PNG export, shareable link, no account needed.",
    about:
      "Shindo Life is a Roblox game where you roll bloodlines, and the bloodline is the " +
      "ability set that decides a build. The 164 names on this board are the bloodlines " +
      "Pocket Gamer's tier list prints, grouped there as Clan, Elemental and Eye entries. " +
      "Only the names and that grouping are taken; the source's ranking is not republished, " +
      "so every tier here starts empty.",
    angle:
      "A bloodline is worth what its cooldowns let you do in a fight, and that changes with " +
      "every update. Rank for the mode you actually play, PvP or boss running, and re-check " +
      "the board after a patch rather than carrying last season's order into a new build.",
    aliases: [
      "tier list shindo life",
      "shindo life tier list",
      "shindo life bloodlines",
      "shindo life best bloodline",
      "shindo life bloodline ranking",
      "shindo life bloodline tier list",
    ],
    roster: [
      "Six-Paths-Narumaki", "Ashura Shizen", "Strange", "Fate", "SnakeMan", "SnakeMan-Platinum", "Ragnar", "Shiver-Ragnar",
      "Inferno", "Surge", "Shindai-Akuma", "Doku-Tengoku", "Doku-Scorpion", "Bankai-Akuma", "Deva-Rengoku", "Gura-Rengoku",
      "Deva-Sengoku", "Shindai-Rengoku", "Shindai-Rengoku-Yang", "Shindai-Ramen", "Bruce-Kenichi", "Vengeance", "Sun-Knight", "Vanhelsing",
      "Borumaki", "Borumaki-Gold", "Eastwood-Korashi", "Raion-Gaiden", "Sengoku-Gaiden", "Renshiki-Ruby", "Renshiki-Gold", "Renshiki",
      "Gold-Jokei", "Dark-Jokei", "Light-Jokei", "Raion-Akuma", "Raion-Rengoku", "Raion-Sengoku", "Raion-Azure", "Riser-Akuma",
      "Satori-Akuma", "Akuma", "Shiver Akuma", "Ashura-Ruby", "Indra-Akuma", "Indra-Akuma-Purple", "Powder", "Aizden",
      "Aizden-Inverse", "Minakaze", "Minakaze-Ruby", "Kamaki-Akuma", "Kamaki-Inferno", "Kagoku", "Kagoku-Platinum", "Ryuji-Kenichi",
      "Shiro-Glacier", "Zero-Glacier", "Narumaki", "Narumaki-Ruby", "Yang-Narumaki", "Jinshiki", "Dio-Senko", "Dio-Senko-Rose",
      "Dio-Azure", "Rune-Koncho", "Scorch", "Sand", "Rengoku", "Obi-Ren-Kengoku", "Forged-Rengoku", "Forged-Sengoku",
      "Minakaze-Azure", "Mecha-Spirit", "Jayramaki", "Jayramaki-Azure", "Odin-Saberu", "Rykan-Shizen", "Shizen", "Azim-Senko",
      "Kenichi", "Pika-Senko", "Fume", "Getsuga", "Getsuga-Black", "Tetsuo-Kaijin", "Head-Less", "Ray-Kerada",
      "Ray-Kerada-Yang", "Alphirama-Shizen", "Doom-Shado", "Octo-Ink", "Senko", "Koncho", "Dangan", "Kaijin",
      "Nectar", "Saberu", "Blood", "Web", "Ashen-Storm", "Emerald", "Atomic", "Frost",
      "Explosion", "Sengoku", "Sengoku-Inferno", "Tengoku", "Tengoku-Platinum", "Xeno-Dokei", "Xeno-Azure", "Sarachia-Akuma",
      "Sarachia-Gold", "Kamaki", "Kamaki-Amethyst", "Ghost-Korashi", "Inferno-Korashi", "Eternal", "Hair", "Cobra",
      "Kabu-Cobra", "Glacier", "Giovanni-Shizen", "Jotaro-Shizen", "Wanziame", "Kokotsu", "Apollo-Sand", "Fizz",
      "Apol-Sand", "Typhoon", "Smoke", "Paper", "Black Shock", "Ink", "Sound", "Tsunami",
      "Clay", "Storm", "Crystal", "Bankai-Inferno", "Riser-Inferno", "Satori-Rengoku", "Satori-Gold", "Jokei",
      "Arahaki-Jokei", "Dokei", "Kerada", "Azarashi", "Okami", "Seishin", "Minakami", "Shado",
      "Menza", "Vine", "Bolt", "Bubble", "Variety-Mud", "Ice", "Gold-Sand", "Lava",
      "Steam", "Mud", "Nature", "Boil",
    ],
    sources: [
      {
        label:
          "Pocket Gamer: Shindo Life bloodline tier list, 164 bloodlines across Clan, " +
          "Elemental and Eye tables (names used, ranking not republished)",
        url: "https://www.pocketgamer.com/roblox/shindo-life-tier-list/",
        checkedAt: "2026-11-01",
      },
    ],
    faqs: [
      [
        "Does this board copy Pocket Gamer's ranking?",
        "No. Only the bloodline names are taken from that page. Its tier order is their " +
        "editorial call and it moves with balance updates, so this board starts empty and the " +
        "ranking you see is whatever you drag in yourself.",
      ],
      [
        "What separates Clan, Elemental and Eye bloodlines?",
        "They are the three kinds of bloodline the game rolls, and the cited table groups its " +
        "entries that way. This board keeps all 164 together because a tier list answers " +
        "which one you would rather run, not which category it belongs to.",
      ],
      [
        "How do I build my own Shindo Life tier list?",
        "Tap a bloodline, tap a tier, and keep going; dragging works on desktop. The board " +
        "saves under a share link and exports as a PNG without an account, and the community " +
        "vote on this page stays separate from your own order.",
      ],
    ],
  },
];
