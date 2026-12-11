import { pageMeta } from "../seo/meta.js";
import { breadcrumbs } from "../ui/components.js";
import { escapeHtml } from "../ui/escape.js";

export function renderLogin({ site, next, viewer }) {
  const meta = pageMeta({
    site,
    title: "Sign in with an email code",
    description:
      "Sign in to Tier List with a six-digit code. No password to remember, no social account required. Codes expire after five minutes.",
    path: "/login",
    robots: "noindex,nofollow",
  });
  const body = `
<div class="wrap page-head">
  ${breadcrumbs([
    { label: "Home", href: "/" },
    { label: "Sign in", href: "/login" },
  ])}
  <p class="eyebrow">Email code</p>
  <h1>Sign in</h1>
  <p class="lede">Enter your email and we will send a six-digit code. No password. The code expires after five minutes and can only be used once.</p>
</div>

<section class="section-tight"><div class="wrap detail-grid">
  <div class="stack">
    <form class="form card" data-auth-request>
      <div class="field">
        <label for="login-email">Email address</label>
        <input class="input" id="login-email" name="email" type="email" required autocomplete="email" inputmode="email" placeholder="you@example.com">
      </div>
      <div class="hp" aria-hidden="true">
        <label for="login-website">Website</label>
        <input id="login-website" name="website" type="text" tabindex="-1" autocomplete="off">
      </div>
      <button class="btn btn-primary" type="submit">Send code</button>
      <p class="form-error" data-auth-error role="alert"></p>
      <p class="form-note">One request per minute per address. We do not reveal whether an address already has an account.</p>
    </form>

    <form class="form card" data-auth-verify data-next="${escapeHtml(next)}" hidden>
      <input type="hidden" name="email">
      <div class="field">
        <label for="login-code">Six-digit code</label>
        <input class="input input-code" id="login-code" name="code" inputmode="numeric" pattern="[0-9]{6}" maxlength="6" required autocomplete="one-time-code" placeholder="000000">
      </div>
      <button class="btn btn-primary" type="submit">Sign in</button>
      <button class="btn btn-sm" type="button" data-auth-resend>Resend code</button>
      <p class="form-error" data-auth-error role="alert"></p>
      <p class="form-note">The code was sent to the address you entered. Check the spam folder before requesting another.</p>
    </form>
  </div>

  <aside class="detail-aside" aria-label="Sign-in notes">
    <div class="card">
      <p class="card-kicker">Why email only</p>
      <p class="small muted">A code removes password reuse and does not require a social account. The same address keeps your saved lists across devices; it is never shown on a public board.</p>
    </div>
    <div class="card">
      <p class="card-kicker">No account yet?</p>
      <p class="small muted">Signing in creates an account automatically. You can delete it from the account page at any time.</p>
      <a class="btn btn-sm" href="/tier-list-maker">Make a list without signing in</a>
    </div>
    <div class="card">
      <p class="card-kicker">Trouble?</p>
      <p class="small muted">If no code arrives, the email channel may be temporarily unavailable. Try again later or use the maker without an account.</p>
      <a class="btn btn-sm" href="mailto:${escapeHtml(site.supportEmail)}">Email support</a>
    </div>
  </aside>
</div></section>
`;
  return { meta, schema: [], body, includeMaker: false };
}
