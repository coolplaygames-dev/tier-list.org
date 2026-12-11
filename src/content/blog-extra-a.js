// Longer editorial sections, part A. Kept separate from the launch copy so the
// base article stays readable and the expansion can be edited without touching
// the original structure.

export const EXTRA_A = {
  "what-is-a-tier-list": [
    {
      id: "review-score",
      heading: "Tier list vs review score",
      html: `<p>A review score answers a different question from a tier list. A score says “how good is this one thing?” A tier list says “how do these things compare inside this roster?” The first can be compared across genres and years. The second only makes sense against the other names on the board.</p><p>That is why “S tier” is not a universal rating. An S-tier fruit and an S-tier fighting game character are using the same letter to make different claims. The letter is a visual convention; the meaning comes from the criterion and the roster.</p><p>A review score also hides the tradeoffs. A 9/10 can mean “excellent for fans” or “excellent for newcomers” without saying which. A tier list has room to show those tradeoffs by splitting the roster into rows, as long as the author writes the criterion down.</p>`,
    },
    {
      id: "trust",
      heading: "What makes a board trustworthy",
      html: `<p>Four things separate a useful board from a colourful opinion. First, the <strong>criterion</strong> is visible. Second, the <strong>roster</strong> is complete enough to answer the question. Third, the <strong>date</strong> is present. Fourth, <strong>disagreement</strong> is visible, either through a vote or through a clearly labelled “my opinion” note.</p><p>A board can still be wrong after meeting all four. But it can be checked, which is the point. If the page hides the roster, the date or the vote, it is asking for trust it has not earned.</p><p>This is also why “official tier list” is usually a misleading phrase. Game publishers rarely publish one. Most boards are community arguments, and the honest ones say so.</p>`,
    },
    {
      id: "read-quickly",
      heading: "How to read a board in thirty seconds",
      html: `<p>Start at S and F, not at the middle. The top and bottom rows carry most of the argument. If S contains half the roster, the board has inflated the top. If F contains items that are merely “not for me”, the bottom is doing emotional work instead of ranking.</p><p>Then check the roster. A board that omits obvious items is answering a narrower question than its title suggests. Finally, check the date. A 2024 board presented as current is not a ranking; it is a historical artifact.</p><p>Only after those three checks is it worth reading the middle rows. The middle is where most of the nuance lives, but it is also where a weak board hides.</p>`,
    },
    {
      id: "history",
      heading: "A short history of the format",
      html: `<p>The S-through-F convention spread through Japanese game media and fan communities before it became common in Western games, anime and music coverage. Early boards were static images posted on forums: cheap to make, easy to repost, impossible to update.</p><p>Live tier-list tools changed the economics. Once a reader could remix a roster in a browser, the argument shifted from “what is the list?” to “whose list is this?” That is an improvement, but it also created a new problem: thousands of boards with no criterion and no date.</p><p>The format did not get worse. The supply got larger. A good board now has to compete with a screenshot that took thirty seconds to make, which is why method and context matter more than visual polish.</p>`,
    },
  ],
  "s-tier-meaning": [
    {
      id: "s-vs-a",
      heading: "How to tell S from A",
      html: `<p>A is excellent. S is separated. The practical test is to imagine tightening the criterion until only the strongest picks survive. If the item still belongs, it can stay in S. If it only belongs because the criterion is broad, it is an A.</p><p>Another test: ask what would have to change for the item to leave S. A patch, a new counter, a different roster, a different format? If the answer is “nothing”, the item may be a category-defining pick, or the board may be treating a favourite as a universal. Those are different claims.</p><p>Do not use “S” to mean “I like this”. Use it to mean “under this criterion, I would recommend it before the A row”. The reader can then disagree with the criterion instead of guessing what the letter meant.</p>`,
    },
    {
      id: "games-vs-characters",
      heading: "S tier in games vs characters",
      html: `<p>In a game board, S is usually relative to a patch. A character can be S because the current items, maps or matchups favour it. In a character board, S is usually relative to story importance, arc quality or screen time. The same word is doing different work.</p><p>That is why importing a game S row into an anime board produces nonsense. A character can be top tier in a fighting game and a minor character in the story. Both statements can be true; they are not competing claims.</p><p>If a board mixes gameplay strength with story importance, split it. Two boards with clear criteria are more useful than one board with an unstated compromise.</p>`,
    },
    {
      id: "ss-s-plus",
      heading: "When to use SS or S+",
      html: `<p>SS and S+ are local extensions, not a standard. Use them only when you can name the rule that separates them from S. For example: S means “top of the current meta”, S+ means “top of the current meta and has no even matchup”. That is a real distinction.</p><p>If the rule is “these are my favourites”, skip the extra row. It adds resolution without adding information, and it makes the board harder to read on a phone.</p><p>The same applies to A+, B− and other sub-rows. A six-row board is already a compression. Adding rows should make a specific argument clearer, not make the board look more scientific.</p>`,
    },
    {
      id: "s-mistakes",
      heading: "Four common S-tier mistakes",
      html: `<p><strong>Inflation.</strong> Too many items in S means the row is no longer a separation. <strong>Legacy bias.</strong> An item stays in S because it was strong two patches ago. <strong>Favourite bias.</strong> The item is S because the author likes it, with no criterion. <strong>Universal claims.</strong> The item is S in every mode, every rank and every roster, which is rarely true.</p><p>Each mistake has the same fix: write the criterion and date, then ask which items would leave S if the criterion were stricter. The answer is usually the real S row.</p><p>None of this makes the board objective. It makes the argument inspectable, which is the most a tier list can offer.</p>`,
    },
    {
      id: "worked-example",
      heading: "A worked example",
      html: `<p>Take a 20-item roster. Put the four strongest picks in A, not S. Then ask which two of those four you would still recommend after a bad patch, a bad matchup or a bad season. Move those two to S. Put the two weakest items in F, then move up anything that is merely “not for me”.</p><p>The remaining 16 items go into B, C and D. If more than six items are still in A, the middle rows are doing too little work. If S has eight items, the board has not made a decision yet.</p><p>This process is deliberately simple. The hard part is not the drag; it is writing the criterion before the first drag and resisting the urge to make the board look bigger than the argument.</p>`,
    },
  ],
  "how-to-make-a-tier-list": [
    {
      id: "timing",
      heading: "Choose the right moment",
      html: `<p>A tier list is a snapshot, so the moment matters. A game board is most useful after a balance patch, not in the middle of one. An anime board is most useful after a season ends, when the arc is complete. A sports board is most useful before a season, when the roster is settled.</p><p>If you publish during a transition, say so. “Pre-patch board, July 2026” is a legitimate scope. “Current tier list” during a patch week is not; it will be wrong before the week ends.</p><p>The date is part of the argument. A board without one is treated as current forever, which is almost never what the author intended.</p>`,
    },
    {
      id: "top-bottom",
      heading: "Build the top and bottom first",
      html: `<p>Start with three S picks and three F picks. The extremes are easier to agree on than the middle, and they establish the scale. Once the top and bottom exist, the middle rows have somewhere to sit.</p><p>If you cannot find three F picks, the bottom row may be too harsh. If you cannot find three S picks, the top row may be too generous. Either way, the exercise tells you something about the roster before you spend time on the middle.</p><p>Do not fill every row. An empty D row is better than moving items there just to complete the grid.</p>`,
    },
    {
      id: "item-names",
      heading: "Use names people recognise",
      html: `<p>The item names are the interface. Use the name people search for, not an inside joke or a shorthand that only your Discord understands. For games, include the character or weapon name, not just the player who popularised it. For anime, use the character name and the series if the roster mixes shows.</p><p>If two items have the same name, add a qualifier: the version, the season, the patch. Ambiguity at the item level makes the whole board harder to read.</p><p>Spelling matters for search, but consistency matters more. Pick one spelling and use it across the roster, the page title and the share text.</p>`,
    },
    {
      id: "readability",
      heading: "Make the board readable on a phone",
      html: `<p>Most readers will see the board on a phone, often as a screenshot inside another app. Six rows, short names and a clear S/F contrast survive that trip. Twelve rows, long names and a low-contrast theme do not.</p><p>Check the export at phone size before posting. If you have to zoom to read an item, remove items or split the board. A readable ten-item board is more useful than a cramped thirty-item board.</p><p>Do not rely on colour alone to carry the tiers. The letters are already there; keep them visible and keep the text contrast high.</p>`,
    },
    {
      id: "stop-editing",
      heading: "Know when to stop editing",
      html: `<p>Stop when the remaining changes are swaps within a row, not moves between rows. At that point, the board is communicating its main argument; further edits are polishing a claim that is already visible.</p><p>Publish, share it, and keep a note of the one placement you are least sure about. That note is more useful than another hour of dragging, because it tells you what to watch when the next patch or season arrives.</p><p>A finished board with a stated uncertainty is more credible than a perfect board with no method. The uncertainty is part of the ranking, not a flaw to hide.</p>`,
    },
    {
      id: "checklist",
      heading: "A five-line publish checklist",
      html: `<p>Before you share, check five lines: the question, the roster scope, the criterion, the date, and the link or image. If any line is missing, the reader will supply their own assumption.</p><p>The question and criterion can be the same sentence. The roster scope can be “current playable characters, patch 7.3”. The date can be the publish date. The link or image is the delivery format.</p><p>This checklist takes less time than fixing a misunderstood board after it has been reposted fifty times.</p>`,
    },
  ],
  "tier-list-template-guide": [
    {
      id: "template-vs-board",
      heading: "A template is not a published board",
      html: `<p>A template is a reusable structure: rows, a roster rule and a criterion. A published board is one instance of that structure, with a date and an author. Confusing the two is why so many “templates” are just blank grids.</p><p>The template can live for years; the board should be dated and replaceable. That separation makes updates less destructive: you can publish a new season without overwriting the old board or breaking every link that pointed to it.</p><p>If you only need one board, you do not need a template. If you expect to repeat the argument every patch or season, a template saves time and makes the versions comparable.</p>`,
    },
    {
      id: "roster-sources",
      heading: "Where the roster comes from",
      html: `<p>A roster is data, even when it is just names. Record the source and the date: the game's character page, the anime's cast list, the league table, the patch notes. If you scrape a site, check its terms and credit the source in the page notes.</p><p>Do not silently drop items because they are hard to rank. A complete roster with a few “unranked” entries is more honest than a curated roster that hides the awkward cases.</p><p>For recurring boards, keep the roster in one place and update it before the ranking. That prevents the common failure where a new character is missing for three months because nobody remembered to add it.</p>`,
    },
    {
      id: "series-design",
      heading: "Designing a recurring series",
      html: `<p>A recurring board needs a stable URL pattern, a version label and a changelog. The version label can be a patch, a season or a year. The changelog can be one line: what moved and why.</p><p>Do not overwrite the previous board. Publish the new one alongside it and link the old one. Readers who bookmarked the old board should still find the argument they remember, even if the current meta has moved on.</p><p>This is also better for search and sharing: each version has its own title, date and context, instead of one page that silently changes under a screenshot.</p>`,
    },
    {
      id: "accessibility",
      heading: "Accessibility and the exported image",
      html: `<p>A PNG has no alt text. If the board is the main content, provide a text version of the roster and the tiers beside the image. That helps screen-reader users, search engines and anyone who cannot load the image.</p><p>Inside the maker, keep row labels as text, not colour alone. Use short item names and a readable font size. Check the board in both light and dark themes if the tool supports them.</p><p>Accessibility is not a separate feature; it is part of making the ranking readable. A board that only works for a sighted desktop user is a board with a smaller audience than it claims.</p>`,
    },
    {
      id: "template-checklist",
      heading: "Template hand-off checklist",
      html: `<p>Before calling something a template, check: the roster source, the criterion, the row count, the date field, the owner and the update rule. A template with no owner becomes stale; a template with no update rule becomes misleading.</p><p>Write the rule in one sentence: “Update after every major patch; keep the previous version; add new characters within one week.” That sentence is more valuable than another row of styling.</p><p>Then test it on someone who did not build it. If they can produce a board without asking what the rows mean, the hand-off works.</p>`,
    },
    {
      id: "reuse-example",
      heading: "A reusable example",
      html: `<p>A community Genshin board can use the same 20-character roster each patch, with the criterion “account value for a returning player”. The roster stays stable; the tiers change; the version label is the patch. The old boards remain online for comparison.</p><p>That is a template doing real work: it reduces the setup cost and makes the versions comparable. The argument is still editorial, but the structure is honest about what changed.</p><p>Apply the same pattern to a seasonal anime board, a sports league table or a yearly hardware list. The subject changes; the template logic does not.</p>`,
    },
  ],
};
