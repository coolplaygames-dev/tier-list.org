import { pageMeta } from "../seo/meta.js";

export function renderDecisionResult({ site, ok, title, message, link = "/admin", linkLabel = "Open admin" }) {
  const meta = pageMeta({
    site,
    title: ok ? "Decision recorded" : "Decision link expired",
    description: message,
    path: "/d",
    robots: "noindex,nofollow",
  });
  const body = `<div class="wrap page-head">
  <p class="eyebrow">${ok ? "Done" : "Expired"}</p>
  <h1>${escapeHtml(title)}</h1>
  <p class="lede">${escapeHtml(message)}</p>
  <div class="hero-actions">
    <a class="btn btn-primary" href="${escapeHtml(link)}">${escapeHtml(linkLabel)}</a>
    <a class="btn" href="/">Home</a>
  </div>
</div>`;
  return { meta, schema: [], body, includeMaker: false };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
