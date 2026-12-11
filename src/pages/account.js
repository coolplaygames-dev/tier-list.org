import { pageMeta } from "../seo/meta.js";
import { breadcrumbs, emptyState, sectionHead } from "../ui/components.js";
import { escapeHtml } from "../ui/escape.js";

export function renderAccount({ site, viewer, lists }) {
  const meta = pageMeta({
    site,
    title: "Your account",
    description: "Your saved tier lists, sign-in address and account controls.",
    path: "/account",
    robots: "noindex,nofollow",
  });
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Account", href: "/account" },
  ])}
  <p class="eyebrow">Signed in</p>
  <h1>Your account</h1>
  <p class="lede">${escapeHtml(viewer.email)}</p>
  <div class="row">
    <a class="btn btn-primary" href="/tier-list-maker">Make a tier list</a>
    <a class="btn" href="/tier-lists">Browse boards</a>
  </div>
</div>

<section class="section-tight"><div class="wrap">
  ${sectionHead({
    eyebrow: "Saved lists",
    title: "Your boards",
    description: "Lists saved while signed in are attached to this address. Anonymous lists stay in the browser that created them.",
  })}
  ${
    lists.length
      ? `<div class="table-wrap"><table>
          <thead><tr><th>Title</th><th>Updated</th><th>Actions</th></tr></thead>
          <tbody>${lists
            .map(
              (list) => `<tr>
                <td><a href="/t/${escapeHtml(list.id)}">${escapeHtml(list.title)}</a></td>
                <td class="num">${escapeHtml(String(list.updated_at || "").slice(0, 10))}</td>
                <td><div class="row"><a class="btn btn-sm" href="/tier-list-maker?edit=${encodeURIComponent(list.id)}">Edit</a><a class="btn btn-sm" href="/t/${escapeHtml(list.id)}">Open</a><a class="btn btn-sm" href="/embed/t/${escapeHtml(list.id)}" target="_blank" rel="noopener">Embed</a><a class="btn btn-sm" href="/tier-list-maker?remix=${encodeURIComponent(list.id)}">Remix</a><button class="btn btn-sm" type="button" data-list-delete data-id="${escapeHtml(list.id)}">Delete</button></div></td>
              </tr>`,
            )
            .join("")}</tbody>
        </table></div>`
      : emptyState("No saved lists yet. A saved list gets a public link you can share without an account.")
  }
</div></section>

<section class="section-tight"><div class="wrap detail-grid">
  <div class="stack">
    <div class="card">
      <p class="card-kicker">How sign-in works</p>
      <h3>Email code, no password</h3>
      <p class="small muted">Every sign-in sends a six-digit code that expires in five minutes. There is no password to reset. Signing out ends the server-side session immediately.</p>
      <div class="row">
        <button class="btn btn-sm" type="button" data-logout>Sign out</button>
        <button class="btn btn-sm" type="button" data-install-app hidden>Install app</button>
      </div>
    </div>
  </div>
  <aside class="detail-aside">
    <div class="card">
      <p class="card-kicker">Data</p>
      <p class="small muted">Your email is used for sign-in and for identifying saved lists. Votes are stored with a hashed network identifier, not your email. Deleting the account removes the email and detaches saved lists.</p>
      <a class="btn btn-sm" href="/privacy">Privacy policy</a>
    </div>
    <div class="card">
      <p class="card-kicker">Danger zone</p>
      <p class="small muted">Deleting the account cannot be undone. Saved lists stay public but become unowned; votes remain without an identity.</p>
      <button class="btn btn-sm btn-danger" type="button" data-delete-account>Delete account</button>
    </div>
  </aside>
</div></section>
`;
  return { meta, schema: [], body, includeMaker: false };
}
