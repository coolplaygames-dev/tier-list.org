// Editorial guides. These are first-party articles, not trend pages: the goal
// is to answer the questions people ask before they make or share a board.
// Content is trusted HTML authored here, never user input.

import { EXTRA_A } from "./blog-extra-a.js";
import { EXTRA_B } from "./blog-extra-b.js";
import { EXTRA_C } from "./blog-extra-c.js";
import { GEO_POSTS_2026 } from "./blog-geo-2026.js";

const CORE_POSTS = [
  {
    slug: "what-is-a-tier-list",
    title: "What Is a Tier List? S, A, B, C, D and F Explained",
    description:
      "A tier list is a ranked grid, not a review score. What S to F mean, where the format came from and how to read a board without treating it as official data.",
    category: "Basics",
    date: "2026-10-20",
    updated: "2026-10-26",
    related: ["s-tier-meaning", "tier-list-vs-ranking", "how-to-make-a-tier-list"],
    takeaways: [
      "A board needs three parts: a roster, a set of tiers and a stated criterion.",
      "S is a convention for the outlier above A. It is not a numeric score.",
      "A dated starter ranking and a live community vote are different claims and stay visibly separate.",
    ],
    boards: ["genshin-impact", "fruit", "haikyuu-characters"],
    intro:
      "<p>A tier list is a grid that sorts a fixed set of things into ordered bands. The bands usually run from S at the top through A, B, C, D and F at the bottom. The point is not to produce a single scientific score. The point is to make a comparison visible enough to argue about.</p>",
    sections: [
      {
        id: "definition",
        heading: "The short definition",
        html:
          "<p>A tier list has three parts: a <strong>roster</strong> (the things being ranked), a <strong>set of tiers</strong> (the bands), and a <strong>criterion</strong> (what the ranking is for). Remove any one of those and the board stops meaning much.</p><p>If the roster is vague, the list is impossible to compare. If the tiers are undefined, the reader has to guess what B means. If the criterion is missing, two people can use the same board to make opposite claims.</p>",
      },
      {
        id: "letters",
        heading: "What S, A, B, C, D and F mean",
        html:
          "<p>The letters are a convention, not a measurement. S is the top band: the picks the author would recommend without hesitation. A is excellent. B is solid. C is average. D is below average. F is the bottom band.</p><p>The gap between B and C is usually larger than the gap between A and B. That is deliberate. Most things are fine, a few are exceptional, and a few are hard to recommend. A tier list compresses those judgments into rows so a reader can see the shape of the argument.</p><p>For a longer history of the S row, read <a href=\"/blog/s-tier-meaning\">S tier meaning</a>.</p>",
      },
      {
        id: "origin",
        heading: "Where the format comes from",
        html:
          "<p>The S-through-F style became common in Japanese game coverage and fan communities before it spread to Western games, anime and music. The exact origin is less important than the use: a magazine or forum needed a compact way to rank a roster that changed with every patch.</p><p>That origin explains why tier lists are so common in games with frequent balance updates. A board is a snapshot. When the patch changes, the snapshot ages. A good page says when it was last checked instead of pretending the ranking is permanent.</p>",
      },
      {
        id: "why-argue",
        heading: "Why tier lists start arguments",
        html:
          "<p>A tier list is an opinion made visual. The reader can point at a specific item and say “that is one row too high” without writing an essay. That is the appeal and the problem.</p><p>The argument usually comes from a missing criterion. One person is ranking tournament strength, another is ranking ease of use, and a third is ranking personal favourites. All three can be right and still disagree, because they are answering different questions.</p><p>The fix is boring: state the criterion before the board. “Best for a new player” and “best at the top level” are different lists even when the roster is identical.</p>",
      },
      {
        id: "read-this-site",
        heading: "How to read the boards on this site",
        html:
          "<p>Every page here separates the <strong>starter board</strong> from the <strong>community vote</strong>. The starter board is one dated editorial pass. The community tier appears only after at least three votes on an item, and it replaces the starter tier in the main view. The two are never silently merged.</p><p>That separation matters. A board can be useful even when you disagree with it, as long as you can see which part is editorial and which part is live opinion. If you want to publish a third view, the <a href=\"/tier-list-maker\">maker</a> starts from the same roster and lets you rearrange it.</p>",
      },
      {
        id: "make-one",
        heading: "Make one instead of arguing in a comment thread",
        html:
          "<p>Open the <a href=\"/tier-list-maker\">tier list maker</a>, pick a roster or add your own items, and drag them into rows. Export a PNG for a group chat or copy the share link. The board is yours; it does not overwrite the public vote.</p><p>If you want a starting point, browse <a href=\"/tier-lists\">all tier lists</a> and open a page with a roster close to the one you have in mind.</p>",
      },
    ],
  },
  {
    slug: "s-tier-meaning",
    title: "S Tier Meaning: Why the Top Row Is Not Just “Best”",
    description:
      "S tier does not mean “score S”. It is a grading convention: it marks the few picks above the normal top band. How to use it without diluting the meaning.",
    category: "Basics",
    date: "2026-10-18",
    updated: "2026-10-26",
    related: ["what-is-a-tier-list", "tier-list-vs-ranking", "how-to-make-a-tier-list"],
    takeaways: [
      "S exists because A was already the top of the normal scale.",
      "If more than a handful of picks sit in S, the row stops separating anything.",
      "Say in one sentence what separates S from A, or the extra row is decoration.",
    ],
    boards: ["genshin-impact", "tekken-8"],
    intro:
      "<p>S tier is the row above A. It is reserved for the picks that are not merely excellent, but clearly separated from the next group. The letter is a convention borrowed from grading systems; it is not a numerical score and it does not stand for “super” in any official sense.</p>",
    sections: [
      {
        id: "why-s",
        heading: "Why S and not A+?",
        html:
          "<p>Grading systems that use S, A, B, C, D and F need a way to mark work that exceeds the top grade. Adding S avoids rewriting the rest of the scale. In a tier list, the same logic applies: A is already the top of the normal range, so S is the escape hatch for the outliers.</p><p>Some boards use SS or S+ for an even smaller group. That is a local convention, not a standard. If a board uses SS, the author should say what separates it from S; otherwise the extra row is decoration.</p>",
      },
      {
        id: "what-it-means",
        heading: "What S tier should mean",
        html:
          "<p>On a well-built board, S tier means: if you are optimizing for the stated criterion, this pick is hard to argue against. It does not mean “my favourite” and it does not mean “strong in every situation”.</p><p>A useful test is to ask what would have to change for the pick to leave S. If the answer is “nothing, it is always the best”, the board is probably confusing a strong pick with a universal one. If the answer is “a patch, a new counter, or a different criterion”, the placement is doing real work.</p>",
      },
      {
        id: "inflation",
        heading: "S tier inflation",
        html:
          "<p>The most common mistake is putting too many items in S. If half the roster is S, the row stops separating anything. A good board usually has a small S row, a larger A and B, and a thin bottom.</p><p>This is not a rule about percentages. It is a rule about contrast. The reader should be able to see why the S picks are above the A picks without reading a paragraph of caveats.</p>",
      },
      {
        id: "examples",
        heading: "Examples in different contexts",
        html:
          "<p>In a game tier list, S usually means “strong across the current patch and not dependent on a niche team”. In a character tier list, it often means “central to the story and memorable after the arc ends”. In a food tier list, it means “reliably excellent when ripe or freshly made”.</p><p>Those are different criteria. The letter stays the same because the format is familiar, not because the judgment is identical. Always read the criterion before the row.</p>",
      },
      {
        id: "use-it",
        heading: "How to use S tier in your own board",
        html:
          "<p>Start with the criterion in one sentence. Put the obvious top picks in A first, then ask which of them you would still recommend after a bad patch, a bad matchup or a bad season. Move only those to S.</p><p>Then check the bottom. If F contains items that are merely “not for me”, move them up. The bottom row should be reserved for picks that are hard to recommend under the stated criterion.</p><p>Build the board in the <a href=\"/tier-list-maker\">maker</a>, then compare it with a published example such as <a href=\"/tier-list/genshin-impact\">Genshin Impact</a> or <a href=\"/tier-list/fruit\">Fruit</a>.</p>",
      },
    ],
  },
  {
    slug: "how-to-make-a-tier-list",
    title: "How to Make a Tier List That People Actually Finish",
    description:
      "Most tier lists fail before the first drag: too many items, no criterion, nothing to share. A process for a board that is fast to build and easy to argue.",
    category: "Guides",
    date: "2026-10-16",
    updated: "2026-10-26",
    related: ["tier-list-template-guide", "how-to-share-a-tier-list", "tier-list-maker-on-mobile"],
    takeaways: [
      "Choose the criterion before the roster. It decides what belongs on the board at all.",
      "A roster small enough to finish beats a complete one that never gets published.",
      "Six rows and recognisable names are what make a board readable on a phone.",
    ],
    boards: ["fruit", "pokemon-go", "tekken-8"],
    intro:
      "<p>A tier list is a small design project. The roster, the criterion and the number of rows decide whether the board takes five minutes or fifty. The goal is not to rank everything; it is to make one comparison clear enough that someone else can respond to it.</p>",
    sections: [
      {
        id: "one-question",
        heading: "Start with one question",
        html:
          "<p>Write the question the board answers. “Which Genshin characters are worth building in the current patch?” is a question. “Best characters” is not, because best at what?</p><p>If you cannot fit the question into one sentence, split the board. A beginner board and a top-level board are different lists, even when they use the same names.</p>",
      },
      {
        id: "roster-size",
        heading: "Keep the roster small enough to finish",
        html:
          "<p>Ten to twenty items is the sweet spot for a first board. Thirty is still workable. A hundred is a data-entry project, not a tier list.</p><p>If the full roster matters, start with the items you have an opinion about, publish that board, then add the rest in a second pass. A finished smaller board is more useful than an abandoned complete one.</p>",
      },
      {
        id: "rows",
        heading: "Use six rows, not sixteen",
        html:
          "<p>S, A, B, C, D and F are enough for almost every argument. Extra rows such as SS, S+, C− or “unranked” add resolution without adding clarity. If two items are both excellent, they can share A.</p><p>Use the unranked pool for items you have not placed yet. Do not leave items in a vague “maybe” row; either place them or remove them from the roster.</p>",
      },
      {
        id: "criteria",
        heading: "Write the criteria before you drag",
        html:
          "<p>For a game board: patch, role, ease of use, team requirements. For an anime board: story importance, arc quality, screen time. For a food board: flavour, texture, consistency.</p><p>Put the criteria in the page description or the first line of the post. When someone disagrees, you can point to the criterion instead of arguing about taste.</p>",
      },
      {
        id: "test",
        heading: "Test the board on one person",
        html:
          "<p>Show the finished board to someone who knows the subject and ask which placement they would change first. If they point to the same item you were unsure about, the board is communicating. If they ask what the rows mean, the criteria are still too vague.</p><p>Do not add more rows to solve that feedback. Rewrite the question or remove the item that does not fit.</p>",
      },
      {
        id: "publish",
        heading: "Publish, share, and let it age",
        html:
          "<p>Use the <a href=\"/tier-list-maker\">tier list maker</a> to build the board, then copy the share link or download a PNG. Add a date to the post. A board without a date is treated as current forever, which is almost never true.</p><p>When the patch or season changes, make a new board instead of silently editing the old one. The comparison between versions is often more interesting than either board alone.</p><p><strong>A five-minute checklist.</strong> One question, 10–20 items, six rows, one sentence of criteria, one date. If any of those is missing, the board is not ready to share.</p><p>If you are stuck, publish the first 10 items and add the rest in a second version. A board that exists is more useful than a perfect roster that never ships.</p>",
      },
    ],
  },
  {
    slug: "tier-list-template-guide",
    title: "Tier List Template Guide: Roster, Rows and Reuse",
    description:
      "A template is a roster, a row structure and a reuse rule, not a blank grid. Choose one that saves time without flattening every argument into the same shape.",
    category: "Guides",
    date: "2026-10-14",
    updated: "2026-10-26",
    related: ["how-to-make-a-tier-list", "tier-list-ideas-for-gaming", "what-is-a-tier-list"],
    takeaways: [
      "A template is a roster, a row structure and a reuse rule, not a blank grid.",
      "Reuse the shape when the criterion repeats. Rebuild it when the criterion changes.",
      "Rows are a layout choice. Adding rows rarely adds information.",
    ],
    boards: ["haikyuu-characters", "fruit"],
    intro:
      "<p>Searching for a “tier list template” usually returns a blank S-through-F grid. That is the easy part. The useful template also defines which items belong on the board and what each row is for, so the next person can reuse it without starting from zero.</p>",
    sections: [
      {
        id: "three-layers",
        heading: "A template has three layers",
        html:
          "<ol><li><strong>Layout:</strong> the six rows and the unranked pool.</li><li><strong>Roster:</strong> the named items that go on the board.</li><li><strong>Rule:</strong> the criterion and the date the board was last checked.</li></ol><p>Most template pages give you only the first layer. That is why two people can start from the same grid and produce boards that are not comparable.</p>",
      },
      {
        id: "roster",
        heading: "Choose the roster before the colours",
        html:
          "<p>A roster should be complete enough to answer the question and small enough to finish. For a game, that usually means the current playable roster or the meta picks. For a show, it means the main cast plus the recurring characters people actually argue about.</p><p>Do not add items just to fill space. An empty row is better than a name nobody recognises.</p>",
      },
      {
        id: "reuse",
        heading: "Make the template reusable",
        html:
          "<p>If you want other people to use the same board, publish the roster and the criterion together. A template that says “rank these 20 characters by story importance” is reusable. A template that says “rank anything” is a blank page with extra steps.</p><p>On this site, every published page has a maker preloaded with its roster. That is the reusable part: the reader can open <a href=\"/tier-list/haikyuu-characters\">Haikyuu Characters</a>, change the tiers and publish a competing board without retyping the cast.</p>",
      },
      {
        id: "row-count",
        heading: "When to add or remove rows",
        html:
          "<p>Six rows are enough for most boards. Add a row only when a meaningful group has no home. “Unranked” is a pool, not a tier; do not count it as a judgment.</p><p>If you are ranking something with a natural scale, such as difficulty, you may prefer five rows. If you are ranking a small roster, three rows can be clearer than six empty bands.</p>",
      },
      {
        id: "mistakes",
        heading: "Three template mistakes",
        html:
          "<p><strong>Too many items.</strong> The board becomes a checklist instead of an argument. <strong>No criterion.</strong> The rows mean different things to different readers. <strong>No date.</strong> The board is treated as permanent when it is a snapshot.</p><p>Fix all three in the first minute: trim the roster, write the question, add the date. The rest is dragging.</p><p><strong>Hand-off test.</strong> Give the template to someone who did not build it. If they can explain what the rows mean and which items belong on the board without asking, it is reusable. If they need a call, the template is still a personal board.</p><p>For a recurring community board, keep a changelog: date, patch or season, and the one criterion that changed. That turns a template into a series instead of a one-off image.</p>",
      },
    ],
  },
  {
    slug: "tier-list-ideas-for-gaming",
    title: "Tier List Ideas for Gaming Communities",
    description:
      "Eight board formats for game communities, from patch-day role rankings to beginner lists. Each has a clear criterion and a reason for people to respond.",
    category: "Gaming",
    date: "2026-10-12",
    updated: "2026-11-23",
    related: ["how-to-make-a-tier-list", "elden-ring-weapons", "tekken-8"],
    takeaways: [
      "A gaming board needs a stated patch or season. An undated meta board ages into a wrong answer.",
      "Role and rank assumption belong in the title, not in a comment thread.",
      "A board that changes with the patch earns a reason to be revisited.",
    ],
    boards: ["tekken-8", "aba", "anime-dimensions", "pokebonk", "z-universe-energy-burst"],
    intro:
      "<p>Game communities produce tier lists faster than almost any other audience because the roster changes with every patch. That also makes most boards disposable. The ones that get shared are the ones with a clear question and a short roster.</p>",
    sections: [
      {
        id: "patch",
        heading: "1. Patch-day meta board",
        html:
          "<p>Rank the current meta picks by tournament results and matchup spread, not by personal preference. Date the board in the title. When the next patch lands, publish a new one and link the old board for comparison.</p><p>Examples: <a href=\"/tier-list/tekken-8\">Tekken 8 tier list</a>, <a href=\"/tier-list/aba\">ABA tier list</a> (1v1 vs team modes), and <a href=\"/tier-list/league-of-legends\">League of Legends tier list</a>.</p>",
      },
      {
        id: "role",
        heading: "2. Role-specific board",
        html:
          "<p>One board per role is easier to defend than a single all-role list. A jungler and a support are not competing for the same job, so ranking them together hides the criteria.</p><p>Start with a page such as <a href=\"/tier-list/pokebonk\">PokéBonk tier list</a> or <a href=\"/tier-list/pokemon-unite\">Pokemon Unite</a> and split the roster by role in the maker.</p>",
      },
      {
        id: "beginner",
        heading: "3. Beginner-friendly board",
        html:
          "<p>Rank by ease of use, not ceiling. A pick that requires perfect spacing and a dedicated team is not beginner-friendly even if it is strong at the top level. State the assumption in the first line, whether you are ranking a starter carry in an <a href=\"/tier-list/anime-dimensions\">Anime Dimensions tier list</a> or building a five-fighter squad in a <a href=\"/tier-list/z-universe-energy-burst\">Z Universe Energy Burst tier list</a>.</p>",
      },
      {
        id: "build",
        heading: "4. Build or loadout board",
        html:
          "<p>Rank complete builds rather than characters. “Best Elden Ring weapon” is a different question from “best weapon for a strength build with no buffs”. Both are useful; mixing them is not.</p><p>See <a href=\"/tier-list/elden-ring-weapons\">Elden Ring Weapons</a> for a weapon-level board.</p>",
      },
      {
        id: "boss",
        heading: "5. Boss or matchup board",
        html:
          "<p>Rank the tools that solve a specific boss or matchup. This format is especially useful for games where the community already agrees on the hard fights but disagrees on the answer.</p>",
      },
      {
        id: "community",
        heading: "6. Community vote board",
        html:
          "<p>Start with an editorial board, then let the community vote one item at a time. The disagreement is the content. A board that only shows one opinion gives readers nothing to do.</p><p>Every page on this site has a vote table; the community tier appears after three votes on an item.</p>",
      },
      {
        id: "event",
        heading: "7. Event or season board",
        html:
          "<p>Rank the picks that matter for a limited event, season or tournament. The deadline makes the board timely and gives readers a reason to share it now instead of later.</p>",
      },
      {
        id: "retro",
        heading: "8. Retrospective board",
        html:
          "<p>Rank a historical roster by legacy rather than current power. This works for games that no longer receive patches: the argument is about memory, not balance. Date the board and state that it is retrospective.</p><p><strong>9. Draft board.</strong> Rank the picks you would take in a draft, in order, with the same roster for every participant. The criterion is scarcity: a pick moves up when the drop-off after it is steep.</p><p><strong>10. Beginner versus expert board.</strong> Publish two boards with the same roster. The beginner board rewards ease of use; the expert board rewards ceiling. The comparison is more useful than a single compromise list.</p>",
      },
    ],
  },
  {
    slug: "anime-tier-list-guide",
    title: "How to Rank Anime Characters Without Starting a War",
    description:
      "Anime tier lists fail when they mix writing, power level and attachment. Pick one lens, set a spoiler boundary and keep the roster to characters it uses.",
    category: "Anime",
    date: "2026-10-10",
    updated: "2026-11-23",
    related: ["haikyuu-characters", "bfdi-characters", "what-is-a-tier-list"],
    takeaways: [
      "Pick one lens — writing, power or attachment — and rank only that.",
      "Keep the roster to characters the story actually uses.",
      "Put the spoiler boundary in a heading, where it is impossible to miss.",
    ],
    boards: ["haikyuu-characters", "bfdi-characters", "one-piece-arcs"],
    intro:
      "<p>Anime rankings invite two different arguments at once: who is the better character, and who would win a fight. Those are not the same question. A board that answers both at the same time usually answers neither.</p>",
    sections: [
      {
        id: "lens",
        heading: "Pick one lens",
        html:
          "<p><strong>Writing:</strong> arc, motivation, relationships, how the character changes. <strong>Power:</strong> feats, consistency, matchup logic. <strong>Personal:</strong> favourites, with no claim of objectivity.</p><p>Write the lens in the first sentence. If you want to rank both writing and power, make two boards. The reader can then disagree with one without rejecting the whole page.</p>",
      },
      {
        id: "spoilers",
        heading: "Set a spoiler boundary",
        html:
          "<p>State which arcs are in scope. A character who becomes central in a later arc cannot be judged on the first season alone, but a reader who has not reached that arc should know before scrolling.</p><p>A simple line works: “Spoilers through the end of the currently adapted anime.” Do not hide the boundary in a footnote.</p>",
      },
      {
        id: "roster",
        heading: "Keep the roster to characters the story uses",
        html:
          "<p>A cast page can include everyone with a name, but a tier list should include the characters the story actually gives something to do. Twenty to thirty is usually enough for a long-running series.</p><p>Link the source page if the roster comes from a manga or light novel, and say whether anime-only characters are included.</p>",
      },
      {
        id: "s-tier",
        heading: "Do not make S tier the main cast",
        html:
          "<p>If every protagonist is S tier, the row is a cast list, not a ranking. Ask which characters would still be essential if the story were shortened by a third. That usually produces a smaller, more defensible S row.</p>",
      },
      {
        id: "examples",
        heading: "Examples",
        html:
          "<p><a href=\"/tier-list/haikyuu-characters\">Haikyuu Characters tier list</a> ranks story contribution and match impact. <a href=\"/tier-list/bfdi-characters\">BFDI tier list</a> ranks a web-series cast by comic voice and influence on the competition. Both use the same six rows but different criteria.</p><p>Use the <a href=\"/tier-list-maker\">maker</a> to build a board for a series that is not listed yet.</p>",
      },
    ],
  },
  {
    slug: "tier-list-vs-ranking",
    title: "Tier List vs Ranking: Which Format Fits Your Argument?",
    description:
      "A tier list groups; a ranking orders. That difference decides how much precision you claim, how readable it is, and what kind of disagreement you invite.",
    category: "Method",
    date: "2026-10-08",
    updated: "2026-10-26",
    related: ["what-is-a-tier-list", "s-tier-meaning", "how-to-make-a-tier-list"],
    takeaways: [
      "A tier list groups. A ranking orders. Only one of those claims precision.",
      "Numbers invite false precision when the underlying judgment is coarse.",
      "A short ordered top group with tiers underneath usually reads better than either extreme.",
    ],
    boards: ["genshin-impact", "greatest-rappers", "premier-league-25-26"],
    intro:
      "<p>A tier list says “these items belong in the same band”. A ranking says “this item is better than that one, and here is the exact order”. Both are useful, but they make different claims.</p>",
    sections: [
      {
        id: "grouping",
        heading: "Tier lists group",
        html:
          "<p>The strength of a tier list is compression. Six rows can show the shape of a large roster without pretending that item 7 is meaningfully better than item 8. That makes the format good for large sets, incomplete information and subjective criteria.</p><p>The weakness is that a row can hide a large gap. Two items in B may not be close at all; the board only says they are in the same band.</p>",
      },
      {
        id: "ordering",
        heading: "Rankings order",
        html:
          "<p>A ranking forces a decision at every position. That is useful when the order matters: draft picks, tournament seeds, a top-ten list with a clear criterion. It is less useful when the reader only needs the broad shape.</p><p>Ordering also invites precision arguments. If you rank something 7th, a reader can argue about 6th and 8th. A tier list lets you avoid that argument unless the gap is real.</p>",
      },
      {
        id: "choose",
        heading: "How to choose",
        html:
          "<ul><li>Large roster, fuzzy criteria → tier list.</li><li>Small roster, clear order → ranking.</li><li>Need to show groups and an order → tier list first, then a numbered top five inside the S row.</li><li>Live community opinion → tier list with a separate vote, not a single ranked number.</li></ul>",
      },
      {
        id: "hybrid",
        heading: "The hybrid that usually works",
        html:
          "<p>Use tiers for the full roster, then add a short ordered list for the top band. The tiers do the compression; the ordered top five does the precision. Readers who care about the exact order get it, and readers who only want the shape are not forced through a 40-item ranking.</p><p>This is also easier to update. When one pick moves, you change one row instead of renumbering the whole list.</p><p><strong>A practical example.</strong> A 30-item game roster with a clear top three is a good fit for tiers plus a numbered top three. A 10-item draft board with a strict order is better as a ranking. A community vote with no editorial pass is neither; it is a poll.</p><p><strong>What readers need.</strong> Most readers want the shape first, the exact order second, and the reasoning third. A tier list gives the shape in one screen. A ranking makes the exact order the headline. Choose the format that matches the question, not the format that looks most authoritative.</p>",
      },
    ],
  },
  {
    slug: "how-to-share-a-tier-list",
    title: "How to Share a Tier List: Link, PNG and the Missing Context",
    description:
      "A board without its criterion is just coloured rows. How to share a tier list with the link, the image and the one line of context that makes it useful.",
    category: "Guides",
    date: "2026-10-06",
    updated: "2026-10-26",
    related: ["how-to-make-a-tier-list", "tier-list-maker-on-mobile", "tier-list-template-guide"],
    takeaways: [
      "A board without its criterion travels as coloured rows and nothing else.",
      "Share the link when the reader should interact. Share the PNG when the image has to survive the platform.",
      "One line of context — who made it and what it ranks — separates a board from a meme.",
    ],
    boards: ["fruit", "haikyuu-characters"],
    intro:
      "<p>Sharing a tier list is not just sending the image. The roster, the criterion and the date are part of the argument. Without them, the reader sees coloured rows and supplies their own assumptions.</p>",
    sections: [
      {
        id: "link",
        heading: "Share the link when the board is interactive",
        html:
          "<p>A link lets the reader see the full roster, the vote table and the maker. It also lets you update the page later without reposting the image. Use the share link from the maker or the page URL, not a screenshot of the URL bar.</p>",
      },
      {
        id: "png",
        heading: "Use a PNG when the board needs to travel",
        html:
          "<p>A PNG works in group chats, forums and social posts where a link may be ignored. Export at a readable size and check that the item names are legible on a phone before posting. A board that requires zooming is a board that will be misread.</p>",
      },
      {
        id: "context",
        heading: "Add the missing context",
        html:
          "<p>Include three things in the post or message: the criterion, the date and the roster scope. “Best Genshin characters for a new account, October 2026” is a shareable claim. “Genshin tier list” is not.</p><p>If the board is intentionally subjective, say so. “My favourites, no objectivity claimed” prevents a pointless argument about method.</p>",
      },
      {
        id: "credit",
        heading: "Credit the source roster",
        html:
          "<p>If you started from someone else's board, link it. The maker is designed for remixing: the original page stays intact, and your version is a separate board. That is better for the reader than an uncredited copy with three items moved.</p>",
      },
      {
        id: "update",
        heading: "Share the update, not a silent edit",
        html:
          "<p>When the patch or season changes, publish a new board and link the old one. A silent edit makes old screenshots look wrong and erases the reason the ranking changed. The comparison is often the most useful part.</p><p><strong>Where each format works.</strong> A link is best for forums, Discord and anywhere the reader can click. A PNG is best for group chats and image-first feeds. A short text summary is best for a message where neither link nor image will be opened.</p><p><strong>A share checklist.</strong> Criterion, date, roster scope, link, and an image that is readable at phone size. If one of those is missing, the reader will fill the gap with an assumption.</p>",
      },
    ],
  },
  {
    slug: "tier-list-maker-on-mobile",
    title: "How to Make a Tier List on Your Phone",
    description:
      "Drag-and-drop is awkward on a small screen. A mobile-first workflow for building a tier list with taps, a short roster and a readable export.",
    category: "Guides",
    date: "2026-10-04",
    updated: "2026-10-26",
    related: ["how-to-make-a-tier-list", "how-to-share-a-tier-list", "tier-list-template-guide"],
    takeaways: [
      "Tap-to-place beats dragging once the screen is smaller than a hand.",
      "A short first board gets finished. The long one waits for a desktop that never opens.",
      "Check the exported PNG at phone width before posting it.",
    ],
    boards: ["fruit", "pokemon-survivor"],
    intro:
      "<p>Most tier list makers assume a mouse. On a phone, precise dragging is slow and the rows are easy to miss. The fix is not a bigger screen; it is a workflow that uses taps and a roster that fits.</p>",
    sections: [
      {
        id: "tap",
        heading: "Use tap-to-place, not drag",
        html:
          "<p>In the <a href=\"/tier-list-maker\">maker</a>, tap an item and then tap a tier. The item moves without a drag gesture. This is faster on a phone and works with one hand.</p><p>If you prefer dragging, start with the item nearest the row you want; long drags across a scrolling page are where most misplacements happen.</p>",
      },
      {
        id: "roster",
        heading: "Keep the first board short",
        html:
          "<p>Ten to fifteen items is enough for a phone session. A long roster turns into a scrolling exercise and the board stops being fun. Publish the short version, then add a second board for the rest if you still care.</p>",
      },
      {
        id: "readability",
        heading: "Check the export before posting",
        html:
          "<p>Download the PNG and open it at phone size. If the item names are unreadable, remove items or split the board. A dense board that looks fine on a desktop preview can be useless in a group chat.</p>",
      },
      {
        id: "share",
        heading: "Share the link, then the image",
        html:
          "<p>Send the link first so the reader can see the full roster and vote. Add the PNG only when the destination does not handle links well. The link is also the thing you can update later.</p><p><strong>A 10-minute mobile workflow.</strong> Pick 12 items, place the obvious S and F picks first, then fill the middle. Check the board at arm's length, export, and share. Do not try to rank a full game roster in one phone session.</p><p><strong>When the page fights you.</strong> If a drag keeps landing in the wrong row, switch to tap-to-place. If the page is slow, close other tabs before exporting. A smaller roster is the most reliable performance fix.</p>",
      },
    ],
  },
  {
    slug: "tier-list-examples",
    title: "7 Tier List Examples That Start Better Arguments",
    description:
      "Seven boards with different criteria, from game patches to fruit. Each one shows how a clear roster and a stated lens turn a generic grid into a conversation.",
    category: "Examples",
    date: "2026-10-02",
    updated: "2026-10-26",
    related: ["what-is-a-tier-list", "tier-list-ideas-for-gaming", "anime-tier-list-guide"],
    takeaways: [
      "Every example works because the criterion fits the roster, not because the colours are nice.",
      "Season boards date fast. Food and character boards hold their argument longer.",
      "A board is a prompt for a response, not the end of the argument.",
    ],
    boards: ["fruit", "haikyuu-characters", "genshin-impact"],
    intro:
      "<p>The best tier list examples are not the ones with the most items. They are the ones where the criterion is obvious from the board. Here are seven formats worth copying, each with a different reason to argue.</p>",
    sections: [
      {
        id: "genshin",
        heading: "1. Genshin Impact — account value",
        html:
          "<p><a href=\"/tier-list/genshin-impact\">Genshin Impact</a> ranks characters by account value rather than raw damage: off-field application, energy needs and how easily a character fits a team. The criterion is narrow enough to defend and broad enough to include supports.</p>",
      },
      {
        id: "haikyuu",
        heading: "2. Haikyuu Characters — story contribution",
        html:
          "<p><a href=\"/tier-list/haikyuu-characters\">Haikyuu Characters</a> ranks story contribution and match impact, not real-world volleyball skill. That is why a bench player with a great arc can sit above a stronger player with less page time.</p>",
      },
      {
        id: "fruit",
        heading: "3. Fruit — consistency at its best",
        html:
          "<p><a href=\"/tier-list/fruit\">Fruit</a> is a low-stakes board with a clear rule: ripe fruit, eaten fresh. It rewards consistency and texture instead of pretending there is an objective health ranking.</p>",
      },
      {
        id: "rappers",
        heading: "4. Greatest Rappers — influence first",
        html:
          "<p><a href=\"/tier-list/greatest-rappers\">Greatest Rappers of All Time</a> weights influence, catalog and technical ability, in that order. The order matters: a one-album artist can be high, but not above a career that changed several eras.</p>",
      },
      {
        id: "premier",
        heading: "5. Premier League 25/26 — season outlook",
        html:
          "<p><a href=\"/tier-list/premier-league-25-26\">Premier League 25/26</a> is a squad-strength board, not a current form table. It rewards depth and manager fit across a 38-game season instead of reacting to the last result.</p>",
      },
      {
        id: "elden",
        heading: "6. Elden Ring Weapons — low-setup consistency",
        html:
          "<p><a href=\"/tier-list/elden-ring-weapons\">Elden Ring Weapons</a> assumes a completed build and rewards weapons that solve common bosses without a specific buff stack. That is why a simple greatsword can outrank a flashier combo tool.</p>",
      },
      {
        id: "dnd",
        heading: "7. D&D Classes — table usefulness",
        html:
          "<p><a href=\"/tier-list/dnd-classes\">D&D 5e Classes</a> ranks base classes by how often they contribute across tiers of play and party compositions. It is a table-usefulness board, not a ranking of lore or flavour.</p>",
      },
      {
        id: "build-your-own",
        heading: "Build your own",
        html:
          "<p>Open the <a href=\"/tier-list-maker\">tier list maker</a>, choose a roster, and write the criterion before you drag. If you want a starting point, browse <a href=\"/tier-lists\">all tier lists</a>.</p>",
      },
    ],
  },
];

const EXTRA_SECTIONS = { ...EXTRA_A, ...EXTRA_B, ...EXTRA_C };

export const BLOG_POSTS = [
  ...CORE_POSTS.map((post) => ({
    ...post,
    sections: [...post.sections, ...(EXTRA_SECTIONS[post.slug] || [])],
  })),
  ...GEO_POSTS_2026,
];

export const BLOG_BY_SLUG = new Map(BLOG_POSTS.map((post) => [post.slug, post]));

export function postPath(slug) {
  return `/blog/${slug}`;
}

export function readingTime(post) {
  const text = [post.intro, ...post.sections.map((section) => section.html)]
    .join(" ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = text ? text.split(" ").length : 0;
  return Math.max(3, Math.round(words / 220));
}

export function relatedPosts(post, limit = 3) {
  const wanted = new Set(post.related || []);
  const direct = BLOG_POSTS.filter((candidate) => candidate.slug !== post.slug && wanted.has(candidate.slug));
  const rest = BLOG_POSTS.filter((candidate) => candidate.slug !== post.slug && !wanted.has(candidate.slug));
  return [...direct, ...rest].slice(0, limit);
}
