// Category-specific editorial differentiation for /tier-lists/<category> hubs.
// Every figure and roster name is derived from live published boards at render
// time — nothing here fabricates counts, patch notes, or review dates.

export const CATEGORY_COPY = {
  gaming: {
    overviewEyebrow: "Meta & scope guide",
    overviewTitle: "How gaming tier lists stay readable across patches",
    overviewIntro:
      "Video game rankings collapse when PvP ladders, PvE endgame clears, and tournament metas get mixed onto one board. Each gaming board below states its mode and revision date up front, separates the dated editorial starter board from community votes, and keeps unverified rosters unranked.",
    methodology: [
      {
        kicker: "01 · Patch & mode scope",
        title: "One ruleset per board",
        body: "Fighting games, hero shooters, MOBAs, and gacha RPGs shift on every balance update. Check the stated mode (ranked ladder, endgame clear, or all-around roster) and revision date before treating any starter row as current advice.",
      },
      {
        kicker: "02 · Starter vs community split",
        title: "Three votes to earn a community tier",
        body: "Editorial starter rows and live visitor votes are never silently blended. A pick moves into its community tier only after three recorded votes, so a single disagreement cannot rewrite a roster.",
      },
      {
        kicker: "03 · Unranked vs ranked rosters",
        title: "No invented strength claims",
        body: "When a game's names come straight from a cited wiki or developer file without an editorial pass, the roster starts unranked. You can drag any pick into S through F in the free browser maker and share your own version.",
      },
    ],
    featuredCompareSlugs: [
      "sf6",
      "genshin-impact",
      "honkai-star-rail",
      "valorant",
      "league-of-legends",
      "smash-ultimate",
      "wuthering-waves",
      "z-universe-energy-burst",
      "aba",
      "pokebonk",
    ],
    compareEyebrow: "Featured comparisons",
    compareTitle: "Key gaming boards side by side",
    compareDescription:
      "Compare roster sizes, starter S-tier highlights, and revision status across high-interest gaming boards before opening a full ranking or launching the maker.",
    templateLinkTitle: "Looking for blank-ready gaming templates?",
    templateLinkBody:
      "Browse the companion Gaming Templates hub to open pre-filled rosters directly in the drag-and-drop S–F maker.",
    templateLinkLabel: "Open Gaming Templates",
    faqs(category, pages) {
      const rankedCount = pages.filter((page) => page.roster?.some((item) => item.starter)).length;
      const unrankedCount = pages.length - rankedCount;
      const itemCount = pages.reduce((sum, page) => sum + (page.roster?.length || 0), 0);
      return [
        [
          `How many ${category.name.toLowerCase()} tier lists are published here?`,
          `There are ${pages.length} published gaming boards covering ${itemCount} named characters, champions, weapons, and classes (${rankedCount} with dated editorial starter boards and ${unrankedCount} unranked rosters ready for voting and custom ranking).`,
        ],
        [
          "How are gaming tier lists ranked when patches change the meta?",
          "Every board separates its dated editorial starter order from live community votes. An item receives a community tier after at least three votes, and each page displays its content revision or source check date so you can judge how current it is.",
        ],
        [
          "Why do some gaming rosters start unranked?",
          "Unranked rosters are verified character or unit lists copied from a cited source without an editorial strength claim. Instead of inventing patch ratings, the board lets players vote directly or drag every pick into S through F in the free maker.",
        ],
        [
          "Can I compare fighting games, gacha RPGs, and competitive shooters here?",
          "Yes. The gaming hub brings together fighting game rosters such as Street Fighter 6 and Super Smash Bros. Ultimate, gacha RPG rosters like Genshin Impact and Honkai: Star Rail, competitive shooters like Valorant, and trending Roblox arena rosters.",
        ],
        [
          "Can I make and export my own gaming tier list for free?",
          "Yes. Open any gaming roster in the maker, rename tiers for your own patch or mode criteria, drag picks from S to F, and export a 1400 px PNG or copy a share link without creating an account.",
        ],
      ];
    },
  },

  "anime-manga": {
    overviewEyebrow: "Ranking guide",
    overviewTitle: "How anime and manga tier lists separate story impact from taste",
    overviewIntro:
      "Anime and manga debates go off the rails when one person ranks narrative craft, another ranks power scaling, and a third ranks personal favourites. Each hub board states its scope — whole series, single-show character cast, or story arcs — and shows starter picks separately from community votes.",
    methodology: [
      {
        kicker: "01 · Series, cast, or arcs",
        title: "Match the board to the debate",
        body: "A series board compares entire anime or manga runs against one another, a character board compares one cast, and an arc board isolates story sagas like One Piece arcs. Keeping one scope per board stops middle tiers from turning into noise.",
      },
      {
        kicker: "02 · Editorial vs reader votes",
        title: "Visible disagreement, not false consensus",
        body: "Starter tiers reflect one dated editorial take, while community tiers appear after at least three reader votes per entry. Both stay visible side by side so you can see where fan favourites diverge from critical picks.",
      },
      {
        kicker: "03 · Spoiler-aware rosters",
        title: "Clean character names ready to share",
        body: "Rosters stick to recognisable character and arc titles rather than plot-twist labels, and unranked character lists let you build a personal favourites board in the maker and export a PNG for group chats.",
      },
    ],
    featuredCompareSlugs: [
      "anime",
      "manga",
      "anime-characters",
      "bfdi-characters",
      "haikyuu-characters",
      "one-piece-arcs",
      "jujutsu-kaisen",
      "naruto",
      "demon-slayer",
      "chainsaw-man",
    ],
    compareEyebrow: "Featured comparisons",
    compareTitle: "Highlighted anime & manga boards at a glance",
    compareDescription:
      "Compare roster counts, board types, and top starter picks across series rankings, arc ladders, and character rosters.",
    templateLinkTitle: "Want pre-filled anime templates for the maker?",
    templateLinkBody:
      "Open the companion Anime & Manga Templates page to load checked series and character rosters straight into the S–F editor.",
    templateLinkLabel: "Open Anime & Manga Templates",
    faqs(category, pages) {
      const rankedCount = pages.filter((page) => page.roster?.some((item) => item.starter)).length;
      const unrankedCount = pages.length - rankedCount;
      const itemCount = pages.reduce((sum, page) => sum + (page.roster?.length || 0), 0);
      return [
        [
          `How many ${category.name.toLowerCase()} tier lists are there?`,
          `There are ${pages.length} published boards in Anime & Manga covering ${itemCount} named series, arcs, and characters (${rankedCount} with dated editorial starter tiers and ${unrankedCount} unranked rosters). New boards are added only after roster review.`,
        ],
        [
          "What is the difference between an anime series board, a character board, and an arc board?",
          "Series boards compare entire shows or manga runs, character boards compare the cast inside one work (such as Haikyuu!! or BFDI), and arc boards compare individual story sagas like One Piece arcs.",
        ],
        [
          "How is each anime & manga board ranked?",
          "Starter tiers represent one dated editorial opinion, while community tiers are calculated separately once an entry receives at least three votes. Unverified rosters remain unranked until readers vote or build their own copy.",
        ],
        [
          "Can I rank personal favourites instead of power scaling or story impact?",
          "Yes. Open any roster in the free browser maker, rename the board title and tier labels to match your criterion, rearrange S through F, and share your link without overwriting the public board.",
        ],
        [
          "Do I need an account to export an anime tier list image?",
          "No. Drag or tap characters into tiers on desktop or mobile and download a free 1400 px PNG or copy a shareable link with no sign-up required.",
        ],
      ];
    },
  },
};

export function categoryCopyFor(slug) {
  return CATEGORY_COPY[slug] || null;
}
