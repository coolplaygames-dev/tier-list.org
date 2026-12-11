// League of Legends role boards. The general LoL page answers "who is strong";
// these pages answer "who do I pick for this role", which is a different query
// and a different roster. Patch-dependent; the page date is the editorial pass.

export const EXPANSION5_KEYWORDS = [
  {
    slug: "lol-top",
    name: "LoL Top Lane",
    term: "lol top lane tier list",
    category: "gaming",
    score: 30,
    about:
      "Top lane is the long side lane: wave control, duelling and teleport timing decide whether you snowball or become a second jungler. A champion that wins lane but cannot side-lane is a narrow pick.",
    angle:
      "This board ranks top laners by lane consistency and side-lane value, not by a single matchup. A pick that needs a jungle camp to function sits below one that can hold a wave alone.",
    aliases: ["top lane tier list", "top tier list", "lol top tier list", "league top lane tier list"],
    roster: [
      ["Aatrox", "S"], ["Camille", "S"], ["Darius", "S"], ["Fiora", "S"],
      ["Garen", "A"], ["Gwen", "A"], ["Jax", "A"], ["K'Sante", "A"],
      ["Malphite", "A"], ["Mordekaiser", "A"], ["Nasus", "A"], ["Ornn", "A"],
      ["Renekton", "A"], ["Riven", "A"], ["Sett", "A"], ["Shen", "A"],
      ["Teemo", "B"], ["Trundle", "B"], ["Urgot", "B"], ["Yone", "A"],
    ],
    faqs: [
      ["Is this a pro-play tier list?", "No. It is a ranked solo-queue board. Pro play uses lane swaps and coordinated dives that change which champions are safe."],
      ["Why is Teemo only B tier?", "Because his lane pressure does not convert into side-lane priority or teamfighting. He is a counterpick, not a general blind pick."],
    ],
  },
  {
    slug: "lol-jungle",
    name: "LoL Jungle",
    term: "lol jungle tier list",
    category: "gaming",
    score: 32,
    about:
      "The jungler sets the pace: clear speed, gank timing and objective control. A champion that clears healthy but cannot gank is a farming pick; one that ganks but falls behind is a coin flip.",
    angle:
      "This board ranks junglers by clear consistency plus gank threat. Champions that need a lead to function sit below ones that can play from behind and still contest objectives.",
    aliases: ["jungle tier list", "jg tier list", "jgl tier list", "lol jungle tier list", "league jungle tier list"],
    roster: [
      ["Lee Sin", "S"], ["Vi", "S"], ["Viego", "S"], ["Sejuani", "S"],
      ["Amumu", "A"], ["Bel'Veth", "A"], ["Briar", "A"], ["Diana", "A"],
      ["Ekko", "A"], ["Elise", "A"], ["Evelynn", "A"], ["Graves", "A"],
      ["Hecarim", "A"], ["Ivern", "A"], ["Jarvan IV", "A"], ["Karthus", "A"],
      ["Kayn", "A"], ["Kha'Zix", "A"], ["Lillia", "A"], ["Master Yi", "B"],
      ["Nidalee", "B"], ["Nocturne", "A"], ["Nunu & Willump", "A"], ["Rengar", "A"],
      ["Shaco", "B"], ["Warwick", "A"], ["Wukong", "A"], ["Xin Zhao", "A"],
    ],
    faqs: [
      ["Why is Lee Sin S tier?", "Because his early pressure and mobility let him influence lanes without a full clear. A farming jungler can be stronger late but gives the enemy laners a quieter start."],
      ["Is Master Yi really B tier?", "In a coordinated game, yes. He needs a team that can stall and peel; in low-elo solo queue he can look much stronger."],
    ],
  },
  {
    slug: "lol-mid",
    name: "LoL Mid Lane",
    term: "lol mid lane tier list",
    category: "gaming",
    score: 28,
    about:
      "Mid lane is the shortest lane and the easiest to roam from. Wave clear, priority and side-lane threat matter as much as the one-on-one matchup.",
    angle:
      "This board ranks mid laners by push priority and roam value. A champion that only wins lane but cannot move first sits below one that controls the map.",
    aliases: ["mid lane tier list", "mid tier list", "lol mid tier list", "league mid lane tier list"],
    roster: [
      ["Ahri", "S"], ["Akali", "S"], ["Orianna", "S"], ["Sylas", "S"],
      ["Anivia", "A"], ["Aurelion Sol", "A"], ["Azir", "A"], ["Cassiopeia", "A"],
      ["Corki", "A"], ["Ekko", "A"], ["Fizz", "A"], ["Hwei", "A"],
      ["Katarina", "A"], ["LeBlanc", "A"], ["Lissandra", "A"], ["Lux", "A"],
      ["Malzahar", "A"], ["Qiyana", "A"], ["Ryze", "A"], ["Syndra", "A"],
      ["Taliyah", "A"], ["Talon", "A"], ["Twisted Fate", "A"], ["Veigar", "B"],
      ["Vex", "A"], ["Viktor", "A"], ["Vladimir", "A"], ["Xerath", "A"],
      ["Yasuo", "A"], ["Yone", "A"], ["Zed", "A"], ["Zoe", "A"],
    ],
    faqs: [
      ["Why are roaming mids ranked so high?", "Because mid priority decides who gets to the first dragon or grub fight. A lane-only champion can win lane and still lose the map."],
      ["Is Zed still good?", "He is a strong solo-queue pick when he gets ahead, but a mid board rewards reliable map pressure; an assassin that falls behind has fewer comeback tools."],
    ],
  },
  {
    slug: "lol-adc",
    name: "LoL ADC",
    term: "lol adc tier list",
    category: "gaming",
    score: 30,
    about:
      "The bot laner is the team's sustained damage, but only if the support and the front line buy enough time. A pick that needs a specific support is a draft commitment, not a free win.",
    angle:
      "This board ranks marksmen by lane safety and teamfight output. A pick that only works with an enchanter sits below one that can survive a dive and still deal damage.",
    aliases: ["adc tier list", "lol adc tier list", "bot lane tier list", "league adc tier list"],
    roster: [
      ["Jinx", "S"], ["Kai'Sa", "S"], ["Caitlyn", "S"], ["Ezreal", "S"],
      ["Aphelios", "A"], ["Ashe", "A"], ["Corki", "A"], ["Draven", "A"],
      ["Jhin", "A"], ["Kalista", "A"], ["Kog'Maw", "A"], ["Lucian", "A"],
      ["Miss Fortune", "A"], ["Nilah", "A"], ["Samira", "A"], ["Sivir", "A"],
      ["Smolder", "A"], ["Tristana", "A"], ["Twitch", "B"], ["Varus", "A"],
      ["Vayne", "A"], ["Xayah", "A"], ["Zeri", "A"],
    ],
    faqs: [
      ["Why is Jinx S tier?", "Because her range and reset passive let her take over a fight once the first kill happens. A marksman that cannot snowball a teamfight sits lower."],
      ["Is Draven a safe first pick?", "No. He needs an early lead to stay relevant, which makes him a strong counterpick and a risky blind pick."],
    ],
  },
  {
    slug: "lol-support",
    name: "LoL Support",
    term: "lol support tier list",
    category: "gaming",
    score: 32,
    about:
      "Support is the role that decides vision, engage and whether the bot laner gets to play the game. A support that only heals is a resource; one that creates a pick is a threat.",
    angle:
      "This board ranks supports by lane pressure plus pick/peel value. A champion that only works with one ADC sits below one that can roam and start fights on its own.",
    aliases: ["support tier list", "lol support tier list", "support tier list lol", "league support tier list"],
    roster: [
      ["Thresh", "S"], ["Nautilus", "S"], ["Rakan", "S"], ["Lulu", "S"],
      ["Alistar", "A"], ["Bard", "A"], ["Blitzcrank", "A"], ["Brand", "A"],
      ["Braum", "A"], ["Janna", "A"], ["Karma", "A"], ["Milio", "A"],
      ["Morgana", "A"], ["Nami", "A"], ["Pyke", "A"], ["Rell", "A"],
      ["Renata Glasc", "A"], ["Senna", "A"], ["Seraphine", "A"], ["Sona", "B"],
      ["Soraka", "A"], ["Taric", "B"], ["Yuumi", "B"], ["Zilean", "A"],
      ["Zyra", "A"],
    ],
    faqs: [
      ["Why is Thresh S tier?", "Because his kit can start a fight, peel for the carry and create vision pressure. A support that only does one of those is easier to draft around."],
      ["Is Yuumi really B tier?", "She is strong with the right duo and weak with a random ADC. The board rewards supports that can act without a specific partner."],
    ],
  },
  {
    slug: "lol-arena",
    name: "LoL Arena",
    term: "lol arena tier list",
    category: "gaming",
    score: 28,
    about:
      "Arena is League's 2v2v2v2 mode: augments, partner synergy and round economy replace the normal lane map. A champion that is strong on Summoner's Rift can be mediocre in a small arena.",
    angle:
      "This board ranks champions by how well they use Arena augments and pair with a random partner. A pick that needs a specific duo sits below one that works with most partners.",
    aliases: ["arena tier list", "lol arena tier list", "league arena tier list", "arena mode tier list"],
    roster: [
      ["Aatrox", "S"], ["Akali", "S"], ["Alistar", "S"], ["Brand", "S"],
      ["Ashe", "A"], ["Braum", "A"], ["Darius", "A"], ["Garen", "A"],
      ["Jax", "A"], ["Kai'Sa", "A"], ["Lee Sin", "A"], ["Leona", "A"],
      ["Lux", "A"], ["Malphite", "A"], ["Master Yi", "A"], ["Mordekaiser", "A"],
      ["Nautilus", "A"], ["Riven", "A"], ["Samira", "A"], ["Sett", "A"],
      ["Shen", "A"], ["Swain", "A"], ["Teemo", "A"], ["Thresh", "A"],
      ["Trundle", "A"], ["Vayne", "A"], ["Vi", "A"], ["Warwick", "A"],
      ["Yasuo", "A"], ["Yone", "A"], ["Zed", "A"],
    ],
    faqs: [
      ["Why are bruisers at the top?", "Because Arena fights are short and close-range. A bruiser can use a defensive augment and still threaten a kill; a long-range pick needs the right augment to survive a dive."],
      ["Does this include augments?", "No. The board ranks champions, not augment combinations. Augment choice changes a champion's ceiling and is a separate decision."],
    ],
  },
];
