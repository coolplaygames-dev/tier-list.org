// Longer editorial sections, part C: sharing, mobile and examples.

export const EXTRA_C = {
  "how-to-share-a-tier-list": [
    {
      id: "context-line",
      heading: "The one-line context that saves the board",
      html: `<p>The most useful line in a shared tier list is not the title. It is the context: “best supports for ranked, patch 7.3, solo queue”. That line tells the reader what the board is measuring and who it is for.</p><p>Without it, the reader supplies their own criterion. A board made for beginners gets judged as a tournament list. A favourites board gets judged as an objective ranking. The argument that follows is about a claim nobody made.</p><p>Write the context before the image. If it does not fit in one line, the board is trying to answer too many questions.</p>`,
    },
    {
      id: "image-readability",
      heading: "Image readability is not optional",
      html: `<p>A tier list image has to survive a phone screen, a group chat preview and a repost. That means large item names, strong contrast and a limited number of rows. A board that looks sharp on a 27-inch monitor can be unreadable at 360 pixels wide.</p><p>Test the export at the size it will actually appear. If the names are too small, remove items or split the board into two images. Do not solve the problem by making the image taller; most feeds will crop or shrink it.</p><p>Keep the S and F rows visually distinct. The letters should be readable without relying on colour alone, especially for readers with colour-vision deficiency.</p>`,
    },
    {
      id: "discord",
      heading: "Sharing in Discord",
      html: `<p>Discord compresses images and buries long messages. Put the board in the first message, the criterion in the same message, and the link in a thread or follow-up. If the board is for a specific channel, say which patch or season it covers.</p><p>Use a PNG for the quick reaction and the link for anyone who wants to vote or remix. Do not post the same board in five channels; it reads as spam and the discussion fragments.</p><p>If the server has a tier-list channel, follow its format. A board with the criterion in the title is easier to search later than a bare image with no context.</p>`,
    },
    {
      id: "forums",
      heading: "Sharing on forums and Reddit",
      html: `<p>Forum readers expect a method. Put the criterion, roster scope and date in the post body, not only in the image. A short paragraph explaining the biggest disagreement gives people something to reply to.</p><p>Link the published page if it has a vote or a maker. A static image invites one round of comments; an interactive board invites a longer thread and gives the reader a reason to return.</p><p>Do not title the post “objective tier list”. It invites the one reply you cannot win. “My patch 7.3 support board, criteria inside” is easier to defend and more likely to produce a useful discussion.</p>`,
    },
    {
      id: "updates",
      heading: "Updating a shared board",
      html: `<p>When the board changes, share the new version with a short note about what moved. Do not silently replace the image in the original post; anyone who saved it will think the old ranking is still current.</p><p>If the change is small, a comment on the original post may be enough. If the top row changes, a new post with a link to the old one is clearer. The comparison is part of the value.</p><p>Keep the old page online. Deleting it breaks links and makes the new board look like the only version that ever existed, which hides the reason for the update.</p>`,
    },
    {
      id: "post-template",
      heading: "A post template that works",
      html: `<p><strong>Title:</strong> the roster and the criterion. <strong>First line:</strong> the date and patch or season. <strong>Image:</strong> the board, readable at phone size. <strong>Body:</strong> two or three sentences on the biggest disagreement. <strong>Link:</strong> the interactive page or maker.</p><p>That is enough for most platforms. The template is deliberately short; a long essay before the board makes the reader scroll past the thing they came for.</p><p>If the board is intentionally subjective, say “my favourites” in the title. It prevents a method argument that the board was never trying to have.</p>`,
    },
    {
      id: "link-rot",
      heading: "Avoid link rot",
      html: `<p>A shared board can outlive the page it points to. Use a stable URL for the published version and avoid links that expire or require a login. If the board is a temporary image, say so and keep the method in the post text.</p><p>When you update the page, keep the old URL working or redirect it to the new version. A reader who finds a two-year-old post should land on something that explains what changed, not a 404.</p><p>Link rot is especially bad for tier lists because the screenshot often survives longer than the page. The image may be the only record of the argument; make the surrounding text self-contained.</p>`,
    },
  ],
  "tier-list-maker-on-mobile": [
    {
      id: "phone-roster",
      heading: "Choose a phone-friendly roster",
      html: `<p>A phone session should start with a roster that fits on one or two screens. Twelve to fifteen items is comfortable; twenty is workable; forty is a scrolling project. If the full roster matters, build the top and bottom on the phone and finish the middle on a desktop later.</p><p>Short names help. “Mewtwo X” fits; a full character title with a subtitle does not. If the official name is long, use the name people actually search for and add the qualifier in the page notes.</p><p>The goal is a finished board, not a complete database. A small board that you actually share is more valuable than a large one you abandon halfway through.</p>`,
    },
    {
      id: "tap-targets",
      heading: "Tap targets and scrolling",
      html: `<p>Drag-and-drop is the hardest gesture on a phone. A long press can trigger text selection; a short drag can land in the wrong row. Tap-to-place avoids both: tap the item, tap the tier, done.</p><p>If you must drag, start with the item nearest the target row and keep the drag short. Scroll first, then drag. Trying to drag while the page is still moving is the most common source of misplacements.</p><p>Give yourself room: zoom out slightly if the browser allows it, or use a tablet. A board that is easy to place is more likely to be finished.</p>`,
    },
    {
      id: "orientation",
      heading: "Portrait or landscape?",
      html: `<p>Portrait is better for browsing the roster and tapping items. Landscape is better for seeing all six rows at once. Use portrait for the ranking pass and landscape for the final check if your phone supports rotation.</p><p>Do not design the board around landscape if most readers will see it in portrait. The exported image should be readable in the orientation it will be shared in, which is usually portrait.</p><p>A simple test: hold the phone at arm's length. If you cannot read the item names without zooming, the board is too dense for the format.</p>`,
    },
    {
      id: "export-phone",
      heading: "Exporting from a phone",
      html: `<p>Export after the board is final, not after every change. Repeated exports create duplicate images and make it harder to know which version you shared. If the maker supports a share link, use that for iteration and export only the final board.</p><p>Check the PNG in your photos app before posting. Some browsers render a larger canvas than the phone can display; the exported file may be sharper than the preview, or it may crop unexpectedly.</p><p>If the export fails, reduce the roster or close other tabs. A smaller board is the most reliable fix on a memory-constrained phone.</p>`,
    },
    {
      id: "share-phone",
      heading: "Sharing from a phone",
      html: `<p>Use the native share sheet when it is available. It preserves the image quality better than a screenshot and lets you send the link and the image together. If the share sheet is not available, save the PNG and paste the link separately.</p><p>Put the criterion in the message, not only in the image. A phone screenshot often loses the page title; the message is the only context the recipient gets.</p><p>For a group chat, send the image first and the link second. The image starts the conversation; the link gives people a way to vote or remix.</p>`,
    },
    {
      id: "mobile-test",
      heading: "A five-minute test routine",
      html: `<p>Open the maker on the phone you will actually use. Add the roster. Place the obvious S and F items. Fill the middle. Check the board at arm's length. Export. Share to yourself. Open the shared image and the link on the same phone.</p><p>If any step takes more than a minute, the board is too large or the workflow is fighting the device. Cut the roster and repeat. The test is not about speed for its own sake; it is about finishing before the phone session becomes frustrating.</p><p>Keep the final board and the link together. A board that exists only as a camera-roll image is hard to update and impossible to vote on.</p>`,
    },
    {
      id: "mobile-accessibility",
      heading: "Mobile accessibility",
      html: `<p>Use the largest text size you can tolerate. Keep the tier letters visible; do not rely on colour alone. If the page supports dark mode, check the board in both themes. A dark-on-dark row is unreadable outdoors, which is exactly where phones are often used.</p><p>If you share a PNG, add a short text summary of the top and bottom rows. The image has no alt text, and some readers cannot see it. The summary also helps anyone who is scrolling without loading images.</p><p>Accessibility on mobile is mostly about restraint: fewer items, larger text, and one clear action per screen.</p>`,
    },
  ],
  "tier-list-examples": [
    {
      id: "criteria-first",
      heading: "Why criteria beat consensus",
      html: `<p>Every example in this list is arguable, and that is the point. None of them is trying to be the final word on its subject. Each one names a lens and applies it consistently, which is what makes the board useful even when the reader disagrees.</p><p>Consensus boards are often less interesting because they hide the method. If everyone already agrees, the board adds nothing. A good example shows where a reasonable person might disagree and why.</p><p>The criterion is the invitation. It tells the reader what kind of disagreement is welcome: a different placement under the same lens, or a different lens entirely.</p>`,
    },
    {
      id: "patch-example",
      heading: "Example: a patch board",
      html: `<p><a href="/tier-list/tekken-8">Tekken 8</a> is a patch-relative board. The roster is the current character list; the criterion is tournament strength and matchup spread; the date is the editorial pass. A balance patch can move several characters, so the board is explicitly a snapshot.</p><p>The useful part is not the exact order. It is the separation between characters that are stable across matchups and characters that depend on one strong gimmick. That distinction survives small patch changes better than a numbered list.</p><p>Copy the pattern for any game with frequent balance updates: patch label, role assumption, short criterion, dated board.</p>`,
    },
    {
      id: "character-example",
      heading: "Example: a character board",
      html: `<p><a href="/tier-list/haikyuu-characters">Haikyuu Characters</a> uses story contribution and match impact, not real-world volleyball skill. That lets a bench player with a strong arc sit above a stronger player with less page time.</p><p>The board is also explicit about the canon scope. A character who becomes central later cannot be judged on the first season alone, but the reader is warned before the spoiler.</p><p>This is the pattern for any narrative roster: choose writing, power or favourites; set the canon boundary; keep the main cast in the same ranking as everyone else.</p>`,
    },
    {
      id: "food-example",
      heading: "Example: a food board",
      html: `<p><a href="/tier-list/fruit">Fruit</a> works because the criterion is narrow: ripe fruit, eaten fresh. It rewards consistency and texture rather than pretending there is an objective health ranking. The board is low-stakes, which makes it easy to share.</p><p>The narrow criterion also prevents the most common food-list failure: mixing raw, cooked and prepared forms. A mango in a smoothie and a mango eaten over the sink are not the same experience. The board picks one.</p><p>Copy the pattern for any everyday ranking: define the form, the moment and the preparation before the first item.</p>`,
    },
    {
      id: "season-example",
      heading: "Example: a season board",
      html: `<p><a href="/tier-list/premier-league-25-26">Premier League 25/26</a> is a season-outlook board, not a current form table. It weighs squad depth, manager fit and the ability to survive injuries across 38 games. A hot month does not move a club above a stronger roster.</p><p>The broad tiers are a feature. The gap between the title contenders and the next group is smaller than the gap inside the bottom half, so six rows do more work than a 1-to-20 ranking.</p><p>Use the same logic for any long season: state the timeframe, separate squad strength from current results, and resist the urge to overreact to the last match.</p>`,
    },
    {
      id: "build-example",
      heading: "Build your own example",
      html: `<p>Pick a subject you already argue about. Write the criterion in one sentence. Choose 15 items. Place the top three and bottom three. Fill the middle. Add a date. Share the board with one person who disagrees.</p><p>If the conversation is about the criterion, the board worked. If it is only about the order, the criterion may be too broad or the roster too small. Adjust and publish a second version.</p><p>Use the <a href="/tier-list-maker">maker</a> to start from a published roster or a blank board. The goal is not to match the examples; it is to make your own lens visible.</p>`,
    },
    {
      id: "common-thread",
      heading: "The common thread",
      html: `<p>All seven examples do the same thing: they name the lens before the names. Account value, story contribution, ripe fruit, influence, season outlook, low-setup consistency, table usefulness. The lens is what turns a grid into an argument.</p><p>A tier list without a lens is a mood board. A tier list with a lens is a claim that can be tested, quoted and improved. The letters are the same; the difference is the sentence above them.</p><p><strong>Scale changes the lens.</strong> A 10-item board can afford a precise order inside each row; a 50-item board needs broader groups, or the differences become noise. Before copying one of these examples, match its scale. A patch board built for a 30-character roster will not survive a 100-item roster without a second criterion.</p><p>If you remember one thing from this guide, make it that sentence. The rest is dragging.</p>`,
    },
  ],
};
