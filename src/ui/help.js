import { HELP_ANSWERS } from "../content/help.js";
import { escapeHtml } from "./escape.js";

function serializeHelpData() {
  return JSON.stringify(HELP_ANSWERS)
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function renderHelp({ nonce = "" } = {}) {
  const nonceAttr = nonce ? ` nonce="${escapeHtml(nonce)}"` : "";
  return `<div class="floating-dock" data-floating-dock>
  <button class="back-to-top" type="button" data-back-to-top aria-label="Back to top" hidden>Top</button>
  <button class="feedback-fab" type="button" data-help-open aria-haspopup="dialog">Quick help</button>
</div>
<dialog class="help-dialog" data-help-dialog aria-labelledby="help-title">
  <div class="between"><h2 id="help-title">Quick help &amp; FAQ</h2><button class="btn btn-sm" type="button" data-help-close aria-label="Close help">×</button></div>
  <p class="small muted">Instant answers on 4K exports, custom rows, team plans and pricing — searched locally on your device with zero cookies.</p>
  <div class="chips help-filters" role="group" aria-label="Filter FAQ topics">
    <button class="chip" type="button" data-help-filter="presale" aria-pressed="true">Pre-sale &amp; Pro</button>
    <button class="chip" type="button" data-help-filter="all" aria-pressed="false">All topics</button>
  </div>
  <label for="help-search" class="small">Find an answer</label>
  <input class="input" id="help-search" data-help-search placeholder="Try: 4K, watermark, rows, team, pricing" type="search" autocomplete="off">
  <div class="help-answers" data-help-answers></div>
  <script type="application/json" data-help-data${nonceAttr}>${serializeHelpData()}</script>
  <p class="small" data-help-empty hidden>No matching answer. Try another word or send feedback.</p>
  <div class="help-actions">
    <a class="btn btn-primary btn-sm" href="/pricing#creator_lifetime" data-help-plans data-track="help:see-plans">See Plans →</a>
    <button class="btn btn-sm" type="button" data-feedback-open data-help-feedback>Send feedback</button>
  </div>
</dialog>`;
}
