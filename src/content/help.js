// Product facts only. This assistant searches these answers locally; it does
// not invent rankings, promise a purchase outcome or send questions elsewhere.
export const PRESALE_FAQ_IDS = Object.freeze(["pro", "watermark", "rows", "teams", "payment"]);

export const HELP_ANSWERS = [
  ["pro", "What do the 4K export & Creator Lifetime packs include?", "One-time 4K packs start at $19 (30-Day HD Export Pack) or $49 for Creator Lifetime (Most Popular): watermark-free 3850-pixel 4K exports, optional transparent background, custom brand header and lifetime cloud board saves.", "/pricing#creator_lifetime"],
  ["watermark", "How do I get a no-watermark HD or 4K PNG export?", "Free 1400-pixel PNG exports include a small footer credit line and require no account. Any one-time paid pack ($19 30-Day HD Pack, $49 Creator Lifetime or $149 Team Studio) removes the credit line completely and exports at 3850 pixels with an optional transparent background.", "/4k-tier-list-export"],
  ["rows", "Can I rename tier row labels or change row colors?", "Yes. Select Edit beside any row (or click its label) to rename tiers and switch color swatches. You can add up to 12 custom rows, reorder rows up or down and undo changes at any time — free on every board.", "/tier-list-template"],
  ["teams", "What benefits are in Creator Lifetime vs Team / Streamer Studio?", "Creator Lifetime ($49 one-time) covers solo creators with unlimited 3850 px watermark-free exports, custom brand headers and cloud saves forever. Team / Streamer Studio ($149 one-time) adds commercial broadcast overlays, multi-seat receipt access and live audience voting boards.", "/pricing#team_lifetime"],
  ["payment", "Are paid plans a subscription, or will I be charged for trying the maker?", "Never. Trying the maker, sharing links and downloading 1400 px PNGs are 100% free with no card required. Paid export packs ($19, $49 or $149) are single one-time USD payments that never auto-renew.", "/pricing"],
  ["start", "How do I start a tier list?", "Choose a topic, tap an item, then tap a tier. On desktop you can also drag. Save when you want a share link.", "/tier-list-maker"],
  ["free", "What can I use for free?", "Browse boards, edit a roster, upload images, vote, save a share link and download a 1400-pixel PNG. PNG export does not require an account.", "/tier-list-maker"],
  ["account", "Do I have to register before trying it?", "No. Make and export your first board without signing in. Sign in when you want future saved boards associated with your account.", "/login?next=/tier-list-maker"],
  ["mobile", "How do I rank items on my phone?", "Tap an item once to select it. Then tap the destination row. Tap the item again to clear the selection. Dragging is optional.", "/tier-list-maker"],
  ["images", "Can I use my own pictures?", "Yes. Choose Add images. JPEG, PNG, WebP and GIF files up to 5 MB each are accepted. Use pictures you have permission to publish; uploads start when you select them.", "/tier-list-maker"],
  ["save", "Is my board public after I save it?", "Saving creates a link anyone with the URL can open. Shared boards are excluded from search indexing. Do not put confidential information in a shared board.", "/privacy"],
  ["edit", "Can I edit an anonymous saved board later?", "Keep the same browser: it stores the edit key locally. The public share URL is not an edit key. Clearing browser storage can remove anonymous editing access.", "/tier-list-maker"],
  ["share", "How do I share without making friends sign in?", "Choose Save, then Copy link. Friends can view the board without signing in. Download PNG for a chat, presentation or social post.", "/tier-list-maker"],
  ["tiers", "What does S tier mean?", "S is the highest recommendation band. A is excellent and B is solid. Define your criterion first: personal preference, beginner value and competitive strength are different rankings.", "/blog/s-tier-meaning"],
  ["roster", "Where can I find a ready-made roster?", "Browse Templates or Tier Lists. Every published topic has at least 10 named items. Some are deliberately unranked selection sets, not a current competitive ranking.", "/templates"],
  ["official", "Are these official game rankings?", "No. Starter boards, unranked rosters and community votes are labelled separately. Check the page scope and source links before using a board for a specific game version.", "/tier-lists"],
  ["votes", "When does a community tier appear?", "An item needs at least three votes before it receives a community tier. A vote changes the community result, not your saved personal board.", "/tier-lists"],
  ["updates", "Does a trend refresh change a ranking?", "No. Scheduled trend checks update search observations and candidate topics. A source review is separate from a trend check, and each has its own date.", "/trending"],
  ["alignment", "Can I make a two-axis alignment chart?", "Yes. The alignment maker puts items in a nine-cell grid. Use it when two dimensions, such as quality and rewatch value, explain your opinion better than one grade.", "/alignment-chart-maker"],
  ["privacy", "What happens to the question I type here?", "This help search runs in your browser against a fixed answer list. Your search text is not sent to an AI provider or included in product-event analytics.", "/privacy"],
  ["problem", "Something failed. What should I do?", "Keep your board open and use Feedback to describe the action and error. Never include passwords, payment card details or an edit key. A failed save does not mean a share link exists.", "/contact"],
].map(([id, question, answer, href]) =>
  Object.freeze({
    id,
    question,
    answer,
    href,
    presale: PRESALE_FAQ_IDS.includes(id),
  }),
);

export const PRESALE_FAQS = Object.freeze(HELP_ANSWERS.filter((entry) => entry.presale));

export function searchHelpAnswers(query = "", { presaleOnly = false, answers = HELP_ANSWERS } = {}) {
  const words = String(query || "")
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  return answers.filter((entry) => {
    if (presaleOnly && !entry.presale) return false;
    if (!words.length) return true;
    const haystack = `${entry.question} ${entry.answer} ${entry.id}`.toLowerCase();
    return words.every((word) => haystack.includes(word));
  });
}
