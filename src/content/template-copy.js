// Per-category copy for the /templates/<category> pages.
//
// A template page answers a different question from its /tier-lists twin: not
// "what do we think" but "what do I get, and how do I fill it in". So each entry
// carries its own lede, a three-step method and a FAQ. Everything numeric is
// interpolated at render time from the live board data — never written here.

export const TEMPLATE_COPY = {
  gaming: {
    lede:
      "Gaming templates are the ones that go stale fastest. Every cover below is a real roster taken from the game's own champion or character list, so you start with the names in place instead of typing forty of them yourself.",
    steps: [
      [
        "Start from the patch you actually play",
        "Open the board for the game, not for the genre. The roster stays usable across patches, but the pre-filled tiers were set for one balance pass and the page says when that was — treat them as a first draft, not as a verdict.",
      ],
      [
        "Move the picks you disagree with",
        "The starter board and your own order are separate. Drag or tap a pick to another tier and only your copy changes; the shared starter board is never rewritten by a visitor.",
      ],
      [
        "Publish it where the argument already is",
        "Export the free 1400 px PNG for a Discord or a group chat, or copy the share link so people vote on the same board. A pick only gets a community tier after three votes, so one loud friend cannot move a tier row alone.",
      ],
    ],
    faqs: [
      [
        "Are these gaming tier list templates free to use?",
        "Yes. Every template opens in the maker without an account, and the 1400 px PNG export costs nothing; it carries a small credit line at the foot of the image. Optional one-time 4K packs (from $19, or $49 Creator Lifetime) draw a 3850 px file with a transparent background and no credit.",
      ],
      [
        "Do the templates change when a game gets patched?",
        "The roster and the starter tiers are checked as a unit and the board shows when it was last reviewed. A balance patch can rewrite the starter board; a board you saved yourself is not touched.",
      ],
      [
        "Can I make a template for a game that is not listed?",
        "Open a blank board and add the names yourself — the maker does not care where the list came from. A game only gets its own template page once a roster has been checked against the source, so new pages appear after review rather than being generated automatically.",
      ],
      [
        "Why do some picks sit in the queue with no tier?",
        "Queued picks are in the roster but have not been placed in the starter board yet — usually because the ranking is genuinely contested. They still load into the maker so you can place them instead of retyping the name.",
      ],
    ],
  },

  "anime-manga": {
    lede:
      "Anime templates are about the argument, not the data. Each board starts from a series' real character list so the names and spellings are right, then leaves the ordering — the part people actually care about — to you.",
    steps: [
      [
        "Decide the scope before the ranking",
        "A series board ranks characters inside one show. A genre board ranks the shows against each other. Most abandoned anime lists pick the wrong scope and run out of steam halfway through, so pick the question you want answered first.",
      ],
      [
        "Say whether you are ranking best or favourite",
        "The starter boards rank for impact on the story. If you are ranking favourites, the board is identical but the conversation is not — write it in the title so nobody argues past each other.",
      ],
      [
        "Keep shared boards spoiler-safe",
        "Rosters use the name a reader meets in the first arc. Placing somebody in S tier is itself a statement about how important they turn out to be, so check the labels before you send a board to someone still watching.",
      ],
    ],
    faqs: [
      [
        "Can I build a template for a series that is not on this page?",
        "Yes — start a blank board and add the characters yourself. Template pages are only created from rosters that have been checked against a series, so a new one appears here after review instead of being generated automatically.",
      ],
      [
        "Do the anime templates include manga-only characters?",
        "Only when the board is scoped to the manga. A board scoped to the anime keeps to characters who have actually appeared on screen, which is why the same series can have more than one roster.",
      ],
      [
        "How do I share an anime tier list without spoiling anything?",
        "Export the PNG or copy the share link, then read the labels once before posting. Nothing on the board marks a plot twist directly, but the tier a character sits in gives it away more often than people expect.",
      ],
      [
        "Does the maker work on a phone?",
        "Yes. Tap a name in the tray, then tap the tier you want it in. The same select-then-place gesture works on a desktop, so a board started on a phone can be finished on a laptop from the share link.",
      ],
    ],
  },

  "movies-tv": {
    lede:
      "A movie template is a conversation starter with a shape. These boards arrive with the franchise, the genre or the season already listed, so the evening goes on the ranking instead of on typing titles.",
    steps: [
      [
        "Rank one franchise, not all of cinema",
        "A board that mixes everything collapses into a list of the ten films everybody already agrees on. Scoping to one franchise or one decade is what makes the lower tiers interesting.",
      ],
      [
        "Fix what the tiers mean before you start",
        "Decide up front whether S means best-made or most rewatchable. The starter board ranks for how well the thing holds up, not for nostalgia — if you want the nostalgia cut, say so in the title.",
      ],
      [
        "Keep the middle tiers honest",
        "Most movie arguments happen in B and C, not at the top. If everything unranked ends up in B, the board stops saying anything; push the ones you would not rewatch into C and D and the list becomes readable.",
      ],
    ],
    faqs: [
      [
        "What is the difference between a movie tier list and a review score?",
        "A review score is one person's verdict on one film. A tier board is a comparison: it says how a set of films rank against each other, which is why a film can sit in C on a franchise board and still be worth watching.",
      ],
      [
        "Can I rank TV seasons with these templates?",
        "Yes. A season board works the same way as a film board — the roster is the seasons and the tiers are your ranking. Keep one board per show so the label stays readable in a shared image.",
      ],
      [
        "Can I use my own list of titles?",
        "Start a blank board and add them. Templates exist to save typing for the lists people argue about most; the maker accepts any names you give it.",
      ],
      [
        "How do I share the finished board?",
        "The free 1400 px PNG export needs no account. If you want it without the credit line, or at a size that survives being cropped for a thumbnail, optional one-time 4K packs start at $19 ($49 Creator Lifetime).",
      ],
    ],
  },

  music: {
    lede:
      "Music templates rank three different things that get confused constantly: artists against each other, albums inside one discography, and tracks inside one album. Pick the board that matches the question you actually want answered.",
    steps: [
      [
        "Artists, albums or tracks",
        "An artist board asks who matters more across a scene. An album board asks which record inside one discography holds up. A track board asks about one record in detail. They are not interchangeable, and a mixed board usually ends up ranking popularity.",
      ],
      [
        "Albums age differently from artists",
        "An artist's reputation can survive a weak decade; an album either holds up on its own or it does not. If you are ranking albums, resist giving the early records a bonus for being first.",
      ],
      [
        "Export for the group chat",
        "Music arguments happen in messages, where a link competes with everything else. A PNG renders inline in every chat app; the share link is better when you want people to vote on the same board rather than just look at yours.",
      ],
    ],
    faqs: [
      [
        "Can I rank artists instead of albums?",
        "Yes — both are supported. The board structure is identical; the only difference is what you put in the roster. Keep one board per question so a shared image is not ambiguous about what is being ranked.",
      ],
      [
        "How many items should a music board have?",
        "Between eight and twenty works best. Fewer than eight and the middle tiers are empty; more than twenty and the image gets too dense to read on a phone, which is where most of these boards are viewed.",
      ],
      [
        "Is there a free music tier list maker?",
        "Building, ranking, sharing and the 1400 px PNG export are free and need no account. Pro Export is an optional one-time unlock for a larger, credit-free file.",
      ],
      [
        "Do I need an account to save a board?",
        "No account is needed to build, export or share a board — the share link is the save. An account only matters if you want to keep several boards tied to one login.",
      ],
    ],
  },

  "food-drink": {
    lede:
      "Food templates are the easiest to start and the hardest to settle. Each board arrives with the chains, toppings or snacks already listed, so the only work left is the ranking — which is where the argument starts.",
    steps: [
      [
        "Rank what you can actually buy",
        "A food board that mixes a regional speciality with a national chain ranks availability as much as taste. Keep the roster to things the same person could buy in the same week and the ranking stays about flavour.",
      ],
      [
        "Treat price as a tier, not a footnote",
        "Decide whether value counts before you place anything. A cheap item that punches above its price and an expensive item that does not are the same argument seen from two sides, and the board cannot show both unless you say which one you are ranking.",
      ],
      [
        "Post the picture, not just the words",
        "Food boards get shared as images. The free PNG export renders the whole ladder in one file, which is what people actually repost; a link tends to get clicked by nobody.",
      ],
    ],
    faqs: [
      [
        "Can I make a food tier list with my own items?",
        "Yes. Open a blank board and add the dishes, chains or toppings yourself. Templates only exist for the lists that come up often enough to be worth pre-filling.",
      ],
      [
        "Should the board rank taste or value?",
        "Pick one and put it in the title. A board that silently mixes the two is why food arguments never converge — everybody is ranking a different question and assuming the other person is being unreasonable.",
      ],
      [
        "How do I keep a food board readable on a phone?",
        "Keep the roster under about twenty items and use short names. Long menu names wrap and push the ladder out of shape in the exported image, which is the version most people will see.",
      ],
      [
        "Is the food tier list maker free?",
        "Yes, including the 1400 px PNG export, which carries a small credit line. Optional one-time 4K packs (from $19, or $49 Creator Lifetime) remove the credit and give you a 3850 px file.",
      ],
    ],
  },

  sports: {
    lede:
      "Sports templates are cross-era arguments wearing a ladder. The board supplies the names; the page asks you to state the criteria first, because otherwise the tiers mean whatever the loudest person in the room wants them to mean.",
    steps: [
      [
        "State the era and the rules",
        "A board that spans generations has to choose: are you ranking how good they were against their own competition, or how they would fare today? Both are legitimate, but a board that never says which one it is cannot be argued with, only shouted at.",
      ],
      [
        "Separate peak from career",
        "Peak and longevity put different names on top, and most disagreements are really about which one the board is measuring. Write it into the title before you place anybody.",
      ],
      [
        "Let the votes settle the middle",
        "The top and the bottom of a sports board are rarely contested; the middle is. That is exactly what the community vote is for — three votes give a pick a community tier, and the editorial board stays visible beside it rather than being overwritten.",
      ],
    ],
    faqs: [
      [
        "How do I compare players from different eras?",
        "Say which question you are asking. Ranking against their own era rewards dominance; ranking as if they played today rewards transferable skills and durability. A board can only answer one of those at a time.",
      ],
      [
        "Can I make a team tier list instead of a player one?",
        "Yes. The roster is whatever you put in it, so teams, eras, kits or managers all work. Keep one board per question so the ladder is unambiguous.",
      ],
      [
        "Do community votes overwrite the editorial board?",
        "No. They are shown side by side. A pick only receives a community tier after three votes, and the dated starter board stays as it was published.",
      ],
      [
        "What does the free export include?",
        "The whole ladder as a 1400 px PNG with a small credit line, no account needed. The optional one-time Pro Export gives you 3850 px with no credit.",
      ],
    ],
  },

  tech: {
    lede:
      "Tech templates go stale faster than any other category. Every board is dated and every ranking states what it was measuring, so you can see whether an old list is out of date or simply answering a different question.",
    steps: [
      [
        "Pick the use case before the ranking",
        "A language that is excellent for a data pipeline can be the wrong choice for a marketing site. Without a stated use case, a tech board ranks popularity and calls it quality.",
      ],
      [
        "Separate the language from the job",
        "Frameworks churn faster than the languages under them. Ranking a framework and a language on the same board mixes two different lifespans, and the result is out of date within a release cycle.",
      ],
      [
        "Re-rank instead of arguing",
        "The point of an editable board is that you can answer with your own version. Copy the roster, change the tiers to match your constraints, and share that — it is a better argument than a comment.",
      ],
    ],
    faqs: [
      [
        "How current are the tech tier lists?",
        "Each board shows when it was last reviewed. Treat anything older than a couple of release cycles as a historical snapshot rather than advice, and re-rank it for your own constraints.",
      ],
      [
        "Can I rank hardware instead of software?",
        "Yes. The board does not care what the items are — laptops, keyboards, editors and languages all work the same way. Keep one board per product category so the tiers stay comparable.",
      ],
      [
        "Do I need an account to export a tech board?",
        "No. Building, sharing and the 1400 px PNG export are free without an account; Pro Export is an optional one-time unlock for a larger, credit-free file.",
      ],
      [
        "Can I embed a tier list in my own documentation?",
        "Yes — every board has an embed option, and the embed loads the board without pulling the rest of the site chrome around it.",
      ],
    ],
  },

  "tabletop-tcg": {
    lede:
      "Tabletop templates are table-dependent. A commander that wins a tournament pod can be miserable at a kitchen table, so each board states its assumption before it states its tiers.",
    steps: [
      [
        "Name the table you are ranking for",
        "Casual, optimised and tournament are three different games played with the same cards. A board that does not say which one it means will always look wrong to somebody — usually to whoever plays at a different table.",
      ],
      [
        "Separate the formats",
        "Draft, constructed and commander reward different cards, and a card that is dominant in one can be unplayable in another. One board per format keeps the ranking meaningful.",
      ],
      [
        "Check the banlist before you publish",
        "A rotated or banned card left in S tier makes the whole board look unmaintained. The starter boards are dated for exactly this reason: check the date, then check the current list.",
      ],
    ],
    faqs: [
      [
        "What makes a tabletop tier list different from a video game one?",
        "The result depends on who is sitting across from you. A video game patch is the same for everyone; a tabletop meta changes with the playgroup, which is why these boards state their assumption up front.",
      ],
      [
        "Can I build a board for a game that has no template yet?",
        "Yes — start blank and add the classes, commanders or cards yourself. A game only gets its own template page once a roster has been checked, so new ones appear after review rather than being guessed at.",
      ],
      [
        "Do the boards track bans and rotations?",
        "They are reviewed as a unit and dated, but they are not a rules source. Always check the official banlist for your format before you rely on any ranking, including this one.",
      ],
      [
        "Can I share a tabletop board with my playgroup?",
        "That is the main use. Export the free PNG for a group chat, or send the share link so everyone votes on the same board and the disagreement becomes visible instead of anecdotal.",
      ],
    ],
  },

  internet: {
    lede:
      "Meme templates are deliberately unserious. Each board is a snapshot of one editorial pass and the votes decide whether the internet agrees, which is the only authority a ranking of memes can honestly claim.",
    steps: [
      [
        "Rank staying power, not novelty",
        "A format that was everywhere for a week and a format people still use a year later are not the same achievement. Say which one you are ranking or the board will be out of date by next month.",
      ],
      [
        "Keep the roster short",
        "Meme boards work best around a dozen entries. Longer than that and the ladder becomes a list of everything, which is the same as ranking nothing.",
      ],
      [
        "Expect it to age badly",
        "That is the point. A dated meme board is a record of what a moment looked like; an undated one is just wrong.",
      ],
    ],
    faqs: [
      [
        "Why is this category sometimes missing from search results?",
        "A category page is only opened to search engines once it has enough boards to be worth landing on. Until then the page still works, it is just not offered as a result.",
      ],
      [
        "Can I add my own meme format?",
        "Yes. Start a blank board and add the entries yourself — the maker has no fixed vocabulary and no moderation queue in the way.",
      ],
      [
        "How are the community tiers decided?",
        "By votes. A pick receives a community tier once three votes agree, and it is shown beside the editorial board rather than replacing it.",
      ],
      [
        "Is the maker free?",
        "Yes, including the share link and the 1400 px PNG export. Pro Export is an optional one-time unlock for a larger file without the credit line.",
      ],
    ],
  },
};

export function templateCopyFor(slug) {
  return TEMPLATE_COPY[slug] || null;
}

// The library index is the page that competes for the bare "tier list template"
// query, which is the one keyword here with a difficulty we can actually win.
// It needs to say what a template is in prose before it starts listing cards.
export const TEMPLATE_HUB = {
  lede:
    "A tier list template is a ready-made board: the names are already in it, the tiers are already drawn, and the only thing left is your order. Every board below opens in the maker pre-filled, so you can rank and share it without typing a single name.",
  faqs: [
    [
      "What is a tier list template?",
      "It is a tier list with the roster already filled in. Instead of starting from an empty S–F ladder and typing every name, you open a board that already lists the game's champions, a series' characters or a category's items, then move them between tiers.",
    ],
    [
      "Are the templates free?",
      "Yes. Opening a template, ranking it, sharing the link and exporting a 1400 px PNG all cost nothing and need no account. Optional one-time 4K packs (from $19, or $49 Creator Lifetime) draw a 3850 px file with a transparent background and no credit line.",
    ],
    [
      "Can I change a template before I share it?",
      "That is the point of it. Your copy of the board is separate from the editorial starter board, so moving a pick does not change what anyone else sees, and the shared board keeps its own dated ranking beside the community vote.",
    ],
    [
      "What if the list I want is not here?",
      "Start a blank board and add your own items. Template pages are only created from rosters that have been checked against a source, so a new one appears in this library after review rather than being generated automatically.",
    ],
  ],
};
