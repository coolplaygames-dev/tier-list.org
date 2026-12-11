import { pageMeta } from "../seo/meta.js";
import { escapeHtml } from "../ui/escape.js";

// Where a buyer lands after the payment sheet confirms. The ledger, not the
// query string, decides what this page says: an order id that was never paid
// must not be able to claim a purchase by being typed into the address bar.
export function renderOrderSuccess({ site, order }) {
  const paid = order?.status === "paid";
  const refunded = order?.status === "refunded" || order?.status === "partially_refunded";
  const meta = pageMeta({
    site,
    title: paid ? "Payment received" : "Order status",
    description: "The status of a recent order on this site.",
    path: "/order/success",
    robots: "noindex,nofollow",
  });

  const heading = refunded
    ? "This order was refunded"
    : paid
      ? "Payment received"
      : order
        ? "Payment is still being confirmed"
        : "We could not find that order";

  const text = refunded
    ? "The payment was returned to the card it came from. A refund can take a few business days to appear on a statement."
    : paid
      ? `Thank you. ${amount(order)} was charged and the order is recorded. The receipt goes to the address used at checkout, and support answers at ${site.supportEmail}.`
      : order
        ? "The payment has not reached the ledger yet. This page reads the same record the confirmation email does, so reloading it in a minute is safe — nothing is charged twice."
        : `Nothing in the ledger matches that reference. If you were charged, email ${site.supportEmail} with the receipt and it will be traced by payment reference.`;

  const unlock = paid
    ? `<p class="form-success"><strong>Pro Export is unlocked in this browser.</strong> The maker now exports at 3850 px, can drop the background, and leaves the credit line off the image. The unlock follows this browser — on a phone or a second computer, open this page from the receipt link and it is applied there too.</p>`
    : "";

  return {
    meta,
    schema: [],
    status: 200,
    includeMaker: false,
    body: `<div class="wrap page-head">
  <p class="eyebrow">${paid ? "✅ Order" : refunded ? "↩️ Refund" : "⏳ Order"}</p>
  <h1>${escapeHtml(heading)}</h1>
  <p class="lede">${escapeHtml(text)}</p>
  ${unlock}
  <div class="hero-actions">
    <a class="btn btn-primary" href="/tier-list-maker">Open the maker</a>
    <a class="btn" href="/pricing">Back to pricing</a>
    <a class="btn" href="/contact">Contact support</a>
  </div>
</div>`,
  };
}

function amount(order) {
  const cents = Number(order?.amount_cents || 0);
  const currency = String(order?.currency || "usd").toUpperCase();
  if (!cents) return "your payment";
  return `${(cents / 100).toFixed(2)} ${currency}`;
}
