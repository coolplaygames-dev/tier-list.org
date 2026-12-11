// Longer editorial sections, part B: gaming, anime and method.

export const EXTRA_B = {
  "tier-list-ideas-for-gaming": [
    {
      id: "patch-notes",
      heading: "Use patch notes as the spine",
      html: `<p>A game tier list that is not tied to a patch is usually a vibes board. Patch notes give you a defensible boundary: what changed, which characters or weapons were affected, and when the next change is expected.</p><p>Read the notes before the board, not after. A buff that looks small in isolation can matter if it fixes a character's worst matchup. A nerf that looks large can be irrelevant if the affected ability was not the reason the pick was strong.</p><p>Write the patch number in the title and the first paragraph. When the next patch lands, the old board is still useful as a comparison rather than a stale claim.</p>`,
    },
    {
      id: "role-assumptions",
      heading: "State the role and rank assumption",
      html: `<p>“Best character” means different things in bronze, diamond and tournament play. It also means different things for a support, a carry and a flex pick. A board that does not state the role and rank is asking the reader to guess.</p><p>Use a title such as “Best supports for ranked, current patch” or “Tournament picks for a five-stack”. The narrower title is easier to defend and easier to search for.</p><p>If you want a general board, say “all roles, solo queue, average rank” and accept that the top row will be a compromise. There is nothing wrong with a compromise as long as it is labelled.</p>`,
    },
    {
      id: "off-meta",
      heading: "How to handle off-meta picks",
      html: `<p>Off-meta picks are where most boards lose credibility. A pick can be weak in the general meta and strong in a specific composition, map or matchup. Putting it in F without a note hides the condition that makes it work.</p><p>Use the page notes or a short paragraph to name the condition: “strong with a dedicated engage support”, “only on the first pick”, “requires a specific item spike”. That is more useful than moving the pick up a row for everyone.</p><p>If the condition is too narrow to explain in one line, the pick probably belongs in a separate board, not in the main list.</p>`,
    },
    {
      id: "community-board",
      heading: "Running a community board",
      html: `<p>A community board needs a seeding pass and a vote, not just a vote. An empty poll produces noise; a seeded editorial board gives readers something to react to. The disagreement between the seed and the vote is the content.</p><p>Set a minimum number of votes before a community tier appears. One vote should not move an item. Three is enough to show a direction; more is better for a large community.</p><p>Keep the editorial board visible after the vote. Replacing it entirely hides the original argument and makes the page less useful to a new reader.</p>`,
    },
    {
      id: "after-patch",
      heading: "What to do after the patch",
      html: `<p>Do not silently edit the old board. Publish a new version with a new date, link the previous one, and note the biggest moves. A reader who shared the old screenshot should be able to find the context for the change.</p><p>If only one item moved, say so. If the whole top row changed, say that too. The size of the change is part of the story.</p><p>Archive the old board even if it is no longer “current”. The comparison between patches is often more valuable than either snapshot on its own.</p>`,
    },
    {
      id: "weekly-cadence",
      heading: "A sustainable weekly cadence",
      html: `<p>Pick one day for the update and one scope for the week. A single role, a single mode or a single patch question is enough. Trying to cover the entire game every week produces a board that is broad and shallow.</p><p>Rotate the scope: one week supports, next week carries, then items or maps. The archive becomes a useful series instead of a pile of near-duplicate boards.</p><p>The cadence matters more than the size. A small board published every week beats a comprehensive board published once and abandoned.</p>`,
    },
  ],
  "anime-tier-list-guide": [
    {
      id: "manga-anime",
      heading: "Manga, anime and canon boundaries",
      html: `<p>An anime-only reader and a manga reader are not ranking the same character. The manga may give a character an arc the anime has not adapted, or the anime may soften a scene that changes the character's role. State the canon boundary before the roster.</p><p>“Anime through season three” is a clean boundary. “Manga through chapter 300” is another. “Everything, including light novels” is a third. Each produces a different board, and none is wrong as long as it is labelled.</p><p>If the board mixes canons, add a note to the items that differ. Otherwise the reader will assume a spoiler or a mistake where there is only a scope difference.</p>`,
    },
    {
      id: "main-cast",
      heading: "Main cast is not a tier",
      html: `<p>The protagonists are usually important, but “important” is not the same as “best”. A main character can be the least interesting part of the story, and a supporting character can carry an arc that changes the series.</p><p>Rank the main cast against the same criterion as everyone else. If the protagonist lands in B because the arc is thin, that is a legitimate placement. If every protagonist is S, the board is a cast list.</p><p>This is also why a separate “favourites” board is useful. It lets the reader rank attachment without pretending it is a writing judgment.</p>`,
    },
    {
      id: "villains",
      heading: "Ranking villains without flattening them",
      html: `<p>Villains are often ranked by threat level, but threat is a power-scaling criterion, not a writing criterion. A villain can be terrifying and one-dimensional, or quiet and central to the theme. Decide which question the board is answering.</p><p>If the board is about writing, weigh motivation, screen time and the effect on the protagonist. If it is about threat, weigh feats and consistency. Do not mix the two in one row without saying so.</p><p>For a series with a large villain roster, split the board into arcs. A villain who only matters in one arc can still be S tier inside that arc.</p>`,
    },
    {
      id: "seasonal",
      heading: "Seasonal anime boards",
      html: `<p>A seasonal board is a snapshot of the currently airing shows. It is most useful after the third or fourth episode, when the premise and production quality are visible, and again after the finale, when the arc is complete.</p><p>Do not rank a show on the first episode alone unless the board is explicitly a “first impressions” list. A strong premiere can fade; a slow start can become the best show of the season.</p><p>Label the board with the season and year. “Fall 2026, week 4” is more honest than “best anime of the season” with no date.</p>`,
    },
    {
      id: "spoiler-safe",
      heading: "Spoiler-safe headings",
      html: `<p>A heading such as “Why the mentor dies” is a spoiler before the reader opens the section. Keep headings descriptive but safe: “The mentor's role”, “The final arc”, “What changes in season two”.</p><p>Put the spoiler boundary in the intro and use a short warning before the section that needs it. Do not hide the warning at the bottom of the page.</p><p>The same rule applies to item names. A character's final form can be a spoiler. If the board includes it, say that the roster contains end-of-series forms.</p>`,
    },
    {
      id: "process",
      heading: "A repeatable anime-board process",
      html: `<p>First, choose the lens: writing, power or favourites. Second, set the canon boundary. Third, build a roster of characters with enough screen time to judge. Fourth, place the obvious top and bottom, then fill the middle. Fifth, write one sentence for the S row explaining what those characters share.</p><p>If the S row has no shared trait, it is probably a favourites row. That is fine, but rename it. A board that claims to rank writing while using attachment as the criterion is the most common source of pointless anime arguments.</p><p>Publish the board with the lens and boundary visible. The reader can then disagree with a placement instead of guessing what the board was trying to measure.</p>`,
    },
    {
      id: "anime-example",
      heading: "A worked anime example",
      html: `<p>For a Haikyuu board, the lens could be “story contribution and match impact”. Hinata and Kageyama are S because removing either changes the series' engine. A bench player with a strong arc can sit in A or B, above a stronger player who barely appears.</p><p>For a BFDI board, the lens could be “comic voice and influence on the competition”. A loud character with no arc sits below a quieter character who changes the vote. Same six rows, different criteria, different board.</p><p>The point is not which board is “right”. The point is that the criterion comes first, and the roster follows.</p>`,
    },
  ],
  "tier-list-vs-ranking": [
    {
      id: "precision",
      heading: "Precision vs compression",
      html: `<p>A ranking buys precision at the cost of compression. Every item gets a position, so the reader can compare item 4 and item 5 directly. A tier list buys compression at the cost of precision: items in the same row are not ordered, so the reader only knows they belong together.</p><p>Neither tradeoff is free. A 40-item ranking forces the author to make 39 distinctions, many of which are not meaningful. A six-row tier list can hide a large gap inside a row, which is also a distortion.</p><p>The right format depends on how many distinctions you can actually defend. If you can defend ten, do not publish forty. If you can only defend three groups, do not pretend to rank every position.</p>`,
    },
    {
      id: "top-ten",
      heading: "When a top ten is better",
      html: `<p>A top ten works when the order is the point: draft picks, tournament seeds, a year-end list with a clear criterion. It also works when the roster is small enough that every position is meaningful.</p><p>It is a bad fit for a large roster with fuzzy criteria. A top ten of a 100-character game roster hides most of the roster and invites arguments about the cutoff. A tier list can show the whole shape and still include a numbered top three inside S.</p><p>If you use a top ten, publish the cutoff rule. “Top ten by tournament placements, not personal preference” is a rule. “Top ten” alone is a headline.</p>`,
    },
    {
      id: "tier-better",
      heading: "When a tier list is better",
      html: `<p>A tier list is better when the reader needs the shape more than the exact order. That is common with large rosters, incomplete information and subjective criteria. It is also better when the community vote is part of the page, because a vote naturally produces groups rather than a stable ranking.</p><p>Tier lists are also easier to update. When one pick moves, you change one row instead of renumbering every position after it. That matters for anything that changes with a patch or season.</p><p>The format is not inherently less rigorous. A tier list with a stated criterion and a dated pass can be more rigorous than a numbered list with no method.</p>`,
    },
    {
      id: "false-precision",
      heading: "Numbers create false precision",
      html: `<p>A 7.8 and a 7.9 look like a meaningful difference because the numbers are precise. In practice, most rankings cannot support that resolution. The decimal is a formatting choice, not evidence.</p><p>The same problem appears in tier lists when authors add too many rows. S+, S, S−, A+, A, A− creates the appearance of precision without a rule for each boundary.</p><p>Use the smallest number of categories that still answers the question. If you cannot explain why two items are in different rows, they probably belong together.</p>`,
    },
    {
      id: "audience",
      heading: "Choose the format for the audience",
      html: `<p>A forum audience will read a long ranking if the method is interesting. A group chat wants a board it can understand in one screen. A search visitor wants the answer first, then the reasoning. The format should match the way the page will be consumed.</p><p>Tier lists travel better as images. Rankings travel better as text lists. If the page is designed to be screenshotted, the tier list has an advantage. If it is designed to be quoted, a numbered list is easier to cite.</p><p>You can also publish both: a tier list for the shape and a numbered top five for the precision. That is usually more useful than arguing about which format is superior in general.</p>`,
    },
    {
      id: "hybrid-template",
      heading: "A practical hybrid template",
      html: `<p>Use six tiers for the full roster. Add a numbered top five above the board. Write one sentence for the criterion and one sentence for the date. In the top five, explain the order; in the tiers, explain the groups.</p><p>This gives the reader two levels of resolution without forcing every item into a false order. It also makes updates cheaper: the top five can change while the rows stay stable, or the rows can change while the top five stays the same.</p><p>The hybrid is not a compromise for its own sake. It matches the two questions readers actually ask: “what is the shape?” and “what is the best?”</p>`,
    },
  ],
};
