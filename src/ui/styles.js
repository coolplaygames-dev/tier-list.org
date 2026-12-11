// One stylesheet, no build step. Tier colours are data (--tier), so a custom
// row and a starter row use the same markup. Light mode is a token swap, not a
// second design.

export function siteCss() {
  return `
:root{
  color-scheme:dark;
  --bg:#0a0b0f; --bg-2:#0e1016; --surface:#12141c; --surface-2:#171a23;
  --border:#262a36; --border-strong:#353b4b;
  --fg:#f3f5f9; --muted:#9aa3b4; --muted-2:#828c9d; --ink:#0a0b0f;
  --accent:#c8f751; --accent-2:#a8e02f; --accent-ink:#0a0b0f; --link:var(--accent);
  --s:#ff5a5f; --a:#ff9f43; --b:#ffd93d; --c:#4cd97b; --d:#4aa8ff; --f:#8b93a7;
  --radius:14px; --radius-sm:9px;
  --shadow:0 18px 50px rgba(0,0,0,.38);
  --font:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,Inter,Arial,sans-serif;
  --mono:ui-monospace,SFMono-Regular,Menlo,Consolas,"Liberation Mono",monospace;
}
@media (prefers-color-scheme:light){
  :root{
    color-scheme:light;
    --bg:#f5f4ef; --bg-2:#eeede7; --surface:#ffffff; --surface-2:#f8f7f2;
    --border:#dcd9d0; --border-strong:#c3bfb2;
    --fg:#15171d; --muted:#5d6473; --muted-2:#666d7a; --ink:#0a0b0f;
    --accent:#c8f751; --accent-2:#b6e63c; --accent-ink:#0a0b0f; --link:var(--fg);
    --shadow:0 18px 45px rgba(35,31,20,.12);
  }
}
@media (prefers-contrast:more){
  :root{
    --bg:#050608; --bg-2:#0a0c10; --surface:#0e1117; --surface-2:#12161f;
    --border:#5a6378; --border-strong:#8792ab;
    --fg:#ffffff; --muted:#d6dce8; --muted-2:#bfc7d6; --ink:#050608;
    --accent:#d8ff66; --accent-2:#c8f751; --accent-ink:#050608; --link:#d8ff66;
  }
}
@media (prefers-color-scheme:light) and (prefers-contrast:more){
  :root{
    --bg:#ffffff; --bg-2:#f5f5f2; --surface:#ffffff; --surface-2:#f2f2ee;
    --border:#5c6270; --border-strong:#363b47;
    --fg:#050608; --muted:#242833; --muted-2:#343946; --ink:#050608;
    --accent:#c8f751; --accent-2:#b6e63c; --accent-ink:#050608; --link:#0b2d8a;
  }
}
*,*::before,*::after{box-sizing:border-box}
[hidden]{display:none!important}
dialog.help-dialog{width:min(600px,calc(100% - 24px));max-height:85dvh;overflow:auto;padding:24px;border:1px solid var(--border-strong);border-radius:var(--radius);background:var(--surface);color:var(--fg);box-shadow:var(--shadow)}
.help-dialog::backdrop{background:color-mix(in srgb,var(--bg) 75%,transparent)}
.help-dialog h2{font-size:1.5rem}
.help-dialog .input{width:100%;margin:8px 0 16px}
.help-dialog select.input{width:auto;margin:0}
.help-filters{margin:10px 0 14px}
.help-filters button.chip{cursor:pointer;font-family:inherit}
.help-filters button.chip[aria-pressed="true"]{border-color:var(--accent);color:var(--fg);background:var(--surface-2)}
.help-answers details{border-top:1px solid var(--border);padding:12px 0}
.help-answers summary{cursor:pointer;font-weight:700}
.help-answers p{margin:12px 0 8px}
.help-actions{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:16px;padding-top:12px;border-top:1px solid var(--border)}
.reading-bar{position:sticky;top:67px;z-index:30;background:var(--surface);border-bottom:1px solid var(--border);padding:6px 20px;display:flex;gap:16px;align-items:center;justify-content:center;font-size:13px}
.reading-bar progress{width:min(32vw,300px);height:5px;accent-color:var(--link)}
.article-outcome{border-left:4px solid var(--accent);padding:14px 18px;background:var(--surface-2);margin:18px 0;max-width:72ch;line-height:1.7}
.article-outcome span{display:block;color:var(--muted);font-size:14px;margin-top:8px}
.article-section{scroll-margin-top:120px;padding:22px 0;border-bottom:1px solid var(--border)}
.article-section h2{scroll-margin-top:120px}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}*,*::before,*::after{transition:none!important;animation:none!important}}
html{scroll-behavior:smooth}
body{
  margin:0;background:var(--bg);color:var(--fg);font-family:var(--font);
  font-size:16px;line-height:1.6;-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility;
}
img,svg{display:block;max-width:100%}
a{color:var(--link);text-decoration:none;text-underline-offset:3px}
a:hover{text-decoration:underline}
button,.input{font:inherit}
button{color:inherit}
::selection{background:var(--accent);color:var(--ink)}
:focus-visible{outline:2px solid var(--link);outline-offset:3px;border-radius:4px}
.skip-link{position:absolute;left:-9999px;top:8px;background:var(--accent);color:var(--ink);padding:10px 14px;border-radius:8px;z-index:100}
.skip-link:focus{left:12px}
.wrap{width:min(calc(100% - 40px),1180px);margin:0 auto}
.narrow{width:min(calc(100% - 40px),820px);margin:0 auto}
.section{padding:clamp(44px,7vw,88px) 0}
.section-tight{padding:clamp(28px,4vw,48px) 0}
.mono{font-family:var(--mono);font-variant-numeric:tabular-nums}
.eyebrow{
  display:inline-flex;align-items:center;gap:8px;margin:0 0 12px;
  font-size:12px;font-weight:750;letter-spacing:.14em;text-transform:uppercase;color:var(--link)
}
.eyebrow::before{content:"";width:18px;height:2px;background:currentColor;display:inline-block}
h1,h2,h3,h4{margin:0;line-height:1.08;letter-spacing:-.035em;font-weight:800}
h1{font-size:clamp(2.5rem,6vw,4.6rem)}
h2{font-size:clamp(1.65rem,3.4vw,2.55rem);letter-spacing:-.03em}
h3{font-size:1.18rem;letter-spacing:-.015em;line-height:1.25}
p{margin:0 0 1em}
.lede{font-size:clamp(1.05rem,1.5vw,1.22rem);color:var(--muted);max-width:62ch;line-height:1.6}
.muted{color:var(--muted)}
.small{font-size:13px}
.tiny{font-size:12px}
.center{text-align:center}
.nowrap{white-space:nowrap}
.stack{display:grid;gap:16px}
.stack-sm{display:grid;gap:8px}
.stack>*,.stack-sm>*,.grid>*,.plan{min-width:0}
.row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}
.between{display:flex;gap:16px;align-items:center;justify-content:space-between;flex-wrap:wrap}
.grid{display:grid;gap:16px}
.cols-2{grid-template-columns:repeat(auto-fit,minmax(280px,1fr))}
.cols-3{grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
.cols-4{grid-template-columns:repeat(auto-fit,minmax(200px,1fr))}
.cols-5{grid-template-columns:repeat(auto-fit,minmax(160px,1fr))}
.divider{height:1px;background:var(--border);border:0;margin:0}

.site-head{
  position:sticky;top:0;z-index:40;background:color-mix(in srgb,var(--bg) 86%,transparent);
  backdrop-filter:blur(14px);border-bottom:1px solid var(--border)
}
.head-inner{display:flex;align-items:center;gap:22px;min-height:66px}
.brand{display:inline-flex;align-items:center;gap:10px;color:var(--fg);font-weight:850;letter-spacing:-.02em;text-decoration:none}
.brand:hover{text-decoration:none}
.brand-mark{display:grid;gap:2px;width:26px}
.brand-mark i{display:block;height:6px;border-radius:2px;background:var(--accent)}
.brand-mark i:nth-child(2){width:74%;background:var(--a)}
.brand-mark i:nth-child(3){width:48%;background:var(--c)}
.brand small{display:block;font-size:10px;letter-spacing:.18em;color:var(--muted);font-weight:700;text-transform:uppercase}
.nav{display:flex;gap:4px;align-items:center;margin-left:6px}
.nav a{padding:8px 10px;border-radius:8px;color:var(--muted);font-size:14px;font-weight:600}
.nav a:hover,.nav a[aria-current="page"]{color:var(--fg);background:var(--surface-2);text-decoration:none}
.head-actions{margin-left:auto;display:flex;gap:8px;align-items:center}
.nav-toggle{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.menu-toggle{display:none;margin-left:auto;cursor:pointer;padding:9px 12px;border:1px solid var(--border);border-radius:9px;font-size:13px;font-weight:700;user-select:none}
@media(max-width:860px){
  .head-inner{position:relative;flex-wrap:wrap}
  .menu-toggle{display:inline-flex;align-items:center}
  .nav{display:none;position:absolute;right:0;top:62px;width:220px;flex-direction:column;align-items:stretch;background:var(--surface);border:1px solid var(--border);border-radius:12px;padding:8px;box-shadow:var(--shadow);margin-left:0;z-index:50}
  .nav a{display:block;padding:10px 12px;border-radius:8px;color:var(--fg)}
  .nav-toggle:checked ~ .nav{display:flex}
  .head-actions{display:none}
}

.btn{
  display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:44px;
  padding:11px 17px;border-radius:10px;border:1px solid var(--border);background:var(--surface);
  color:var(--fg);font-weight:700;font-size:14px;cursor:pointer;text-decoration:none;
  transition:transform .12s ease,border-color .12s ease,background .12s ease
}
.btn:hover{border-color:var(--border-strong);text-decoration:none;transform:translateY(-1px)}
.btn:active{transform:translateY(0)}
.btn-primary{background:var(--accent);border-color:var(--accent);color:var(--accent-ink)}
.btn-primary:hover{background:var(--accent-2);border-color:var(--accent-2)}
.btn-ghost{background:transparent}
.btn-sm{min-height:36px;padding:7px 12px;font-size:13px;border-radius:8px}
.btn-danger{border-color:#7a2b2f;background:#2a1416;color:#ffb3b6}
.btn[disabled]{opacity:.55;cursor:not-allowed;transform:none}
.btn-block{width:100%}

.badge{
  display:inline-flex;align-items:center;gap:6px;padding:4px 9px;border-radius:999px;
  border:1px solid var(--border);background:var(--surface-2);color:var(--muted);
  font-size:11px;font-weight:750;letter-spacing:.06em;text-transform:uppercase
}
.badge-live{color:var(--link);border-color:color-mix(in srgb,var(--accent) 40%,var(--border))}
.dot{width:6px;height:6px;border-radius:50%;background:currentColor;display:inline-block}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{
  display:inline-flex;align-items:center;gap:7px;padding:7px 11px;border-radius:999px;
  border:1px solid var(--border);background:var(--surface);color:var(--muted);font-size:13px;font-weight:600
}
.chip:hover{border-color:var(--border-strong);color:var(--fg);text-decoration:none}
.chip a{color:inherit}
.btn a{color:inherit}.btn .n{font-family:var(--mono);font-size:11px;opacity:.7}
.chip .n{font-family:var(--mono);font-size:11px;color:var(--muted-2)}
.maker-tags{margin:8px 0 6px}
.maker-tags button.chip{cursor:pointer;font-family:inherit}
.maker-tags button.chip[aria-pressed="true"]{border-color:var(--accent);color:var(--fg);background:var(--surface-2)}
.item.item-dim{opacity:.38}

.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:22px}
.card-hover:hover{border-color:var(--border-strong);transform:translateY(-2px);transition:transform .15s ease,border-color .15s ease}
.card h3{margin-bottom:8px}
.card p:last-child{margin-bottom:0}
.card-kicker{font-size:11px;font-weight:750;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-2);margin-bottom:10px}
.panel{background:var(--bg-2);border:1px solid var(--border);border-radius:var(--radius);padding:clamp(20px,4vw,36px)}
.hero{padding:clamp(44px,7vw,92px) 0 clamp(28px,5vw,60px)}
.hero-grid{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:clamp(24px,5vw,64px);align-items:center}
.hero .lede{margin:18px 0 26px}
.hero-actions{display:flex;gap:10px;flex-wrap:wrap;margin-bottom:22px}
.hero-proof{display:flex;gap:18px;flex-wrap:wrap;color:var(--muted);font-size:13px}
.hero-proof span{display:inline-flex;gap:6px;align-items:center}
.hero-proof b{color:var(--fg);font-family:var(--mono);font-weight:650}
@media(max-width:900px){.hero-grid{grid-template-columns:1fr}}

.section-head{display:flex;align-items:end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin-bottom:26px}
.section-head p{margin:8px 0 0;color:var(--muted);max-width:62ch}

.board{display:grid;gap:5px;background:var(--border);border:1px solid var(--border);border-radius:16px;overflow:hidden}
.board.compact .tier{min-height:56px}
.tier{display:grid;grid-template-columns:74px minmax(0,1fr);background:var(--surface);min-height:66px}
.tier-label{
  display:flex;align-items:center;justify-content:center;background:var(--tier,#8b93a7);
  color:#0a0b0f;font-weight:900;font-size:24px;line-height:1;letter-spacing:-.04em
}
.tier-items{display:flex;flex-wrap:wrap;gap:6px;padding:9px;align-content:flex-start;min-height:56px}
.tier-items:empty::after{content:"Drop something here";color:var(--muted-2);font-size:12px;padding:8px}
.t-s{--tier:var(--s)}.t-a{--tier:var(--a)}.t-b{--tier:var(--b)}
.t-c{--tier:var(--c)}.t-d{--tier:var(--d)}.t-f{--tier:var(--f)}
.t-none{--tier:var(--border-strong)}
.tier-label.t-queue{--tier:#3a4152;font-size:12px;letter-spacing:.04em;color:#dfe4ee;text-transform:uppercase}
.tier-tag{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;padding:0 4px;border-radius:5px;background:var(--tier,#8b93a7);color:#0a0b0f;font-size:11px;font-weight:900;line-height:1;vertical-align:1px}
.item{
  display:inline-flex;align-items:center;gap:7px;max-width:100%;padding:6px 9px 6px 6px;
  border:1px solid var(--border);border-radius:8px;background:var(--surface-2);
  font-size:13px;font-weight:600;line-height:1.2;cursor:default
}
.item-img{width:28px;height:28px;flex:0 0 28px;object-fit:cover;border-radius:5px;background:var(--surface)}
.item .mono-badge{
  display:grid;place-items:center;width:22px;height:22px;flex:0 0 22px;border-radius:5px;
  background:color-mix(in srgb,var(--tier,#8b93a7) 24%,var(--surface));
  color:var(--fg);font-family:var(--mono);font-size:11px;font-weight:800
}
.item .n{font-family:var(--mono);font-size:10px;color:var(--muted-2);margin-left:2px}
.item button{all:unset;cursor:pointer}
.board-legend{display:flex;gap:14px;flex-wrap:wrap;margin-top:12px;color:var(--muted-2);font-size:11px}
.legend-swatch{display:inline-block;width:8px;height:8px;border-radius:2px;margin-right:4px;background:var(--sw)}

.score{display:inline-flex;align-items:center;gap:8px;font-family:var(--mono);font-size:12px;color:var(--muted)}
progress.meter{
  appearance:none;-webkit-appearance:none;border:0;width:64px;height:4px;border-radius:99px;
  background:var(--border);overflow:hidden;display:inline-block;vertical-align:middle
}
progress.meter::-webkit-progress-bar{background:var(--border);border-radius:99px}
progress.meter::-webkit-progress-value{background:var(--accent);border-radius:99px}
progress.meter::-moz-progress-bar{background:var(--accent);border-radius:99px}

.kpi{display:grid;gap:4px;padding:16px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}
.kpi b{font-size:28px;letter-spacing:-.04em;font-family:var(--mono)}
.kpi span{font-size:11px;text-transform:uppercase;letter-spacing:.1em;color:var(--muted-2);font-weight:700}

.list{display:grid;gap:0;border-top:1px solid var(--border)}
.list-item{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:center;padding:14px 0;border-bottom:1px solid var(--border)}
.list-item a{color:var(--fg);font-weight:700}
.list-item p{margin:3px 0 0;color:var(--muted);font-size:13px}

.steps{counter-reset:step;display:grid;gap:14px}
.steps-spaced{margin-top:22px}
.step{display:grid;grid-template-columns:38px minmax(0,1fr);gap:14px;align-items:start}
.step::before{counter-increment:step;content:counter(step);display:grid;place-items:center;width:34px;height:34px;border-radius:9px;background:var(--accent);color:var(--ink);font-family:var(--mono);font-weight:800}
.step h3{font-size:16px;margin-bottom:3px}
.step p{margin:0;color:var(--muted);font-size:14px}

/* Cards stretch to the tallest one so the four actions sit on one line. A row
   of buttons at four different heights reads as a broken layout, not a menu. */
.plans{display:grid;gap:16px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-bottom:18px}
.plan{
  display:flex;flex-direction:column;gap:10px;
  background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:22px
}
.plan-featured{border-color:var(--border-strong);box-shadow:var(--shadow)}
.plan-kicker{font-size:11px;font-weight:750;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-2);margin:0}
.plan-name{font-size:1.3rem;letter-spacing:-.02em;margin:0}
.plan-price{display:flex;align-items:baseline;gap:6px;margin:0}
.plan-price span{font-size:clamp(2rem,4vw,2.5rem);font-weight:800;letter-spacing:-.035em;font-variant-numeric:tabular-nums}
.plan-price small{color:var(--muted-2);font-size:.95rem;font-weight:600}
.plan-tagline{color:var(--muted);margin:0;font-size:.95rem}
.plan-list{list-style:none;padding:0;margin:4px 0 0;display:grid;gap:8px}
.plan-list li{display:grid;grid-template-columns:16px 1fr;gap:8px;font-size:.92rem;color:var(--muted);line-height:1.5}
.plan-list li::before{content:"✓";color:var(--muted-2);font-weight:800}
.plan-action{margin-top:auto;display:grid;gap:8px;padding-top:10px}
.plan-action .btn{margin-top:2px}
.plan-unlocked{color:var(--fg);font-size:.9rem;font-weight:700;margin:0 0 4px}
.field-label{font-size:13px;font-weight:700}

.faq{border-top:1px solid var(--border)}
.faq details{border-bottom:1px solid var(--border)}
.faq summary{cursor:pointer;list-style:none;padding:16px 30px 16px 0;position:relative;font-weight:700;line-height:1.4}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";position:absolute;right:4px;top:13px;font-family:var(--mono);font-size:18px;color:var(--muted)}
.faq details[open] summary::after{content:"–"}
.faq .answer{padding:0 0 18px;color:var(--muted);max-width:74ch}
.faq .answer p:last-child{margin-bottom:0}

.prose{max-width:70ch}
.prose h2{margin:38px 0 12px;font-size:1.55rem}
.prose h3{margin:26px 0 8px}
.prose p,.prose li{color:var(--muted)}
.prose li{margin-bottom:6px}
.prose ul,.prose ol{padding-left:22px}
.prose strong{color:var(--fg)}

/* A self-contained paragraph that answer engines can lift whole. Same accent
   rail as .start-strip so it reads as a summary, not as another card grid. */
.answer-block{max-width:70ch;padding:16px 18px;border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:12px;background:var(--surface-2)}
.answer-block .eyebrow{margin-bottom:8px}
.answer-block p:last-child{margin-bottom:0;color:var(--fg);line-height:1.65}

/* Unranked boards used to open on a 60-row table, so the first thing a visitor
   got was a wall instead of an action. This strip sits under the board and
   hands them the smallest useful task. */
.start-strip{margin-top:16px;padding:16px 18px;border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:12px;background:var(--surface-2)}
.start-strip p{margin-bottom:10px;max-width:66ch}
.start-strip .card-kicker{margin-bottom:6px}
/* A 79-row roster is useful and also a wall. Bound the scroll so the next
   section stays reachable; the sticky header keeps the columns legible. */
.table-bounded{max-height:min(68vh,560px);overflow:auto}
.table-bounded table{min-width:640px}

.table-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch;border:1px solid var(--border);border-radius:12px;background:var(--surface)}
table{border-collapse:collapse;width:100%;min-width:640px;font-size:14px}
th,td{text-align:left;padding:11px 12px;border-bottom:1px solid var(--border);vertical-align:top}
th{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:var(--muted-2);background:var(--surface-2);position:sticky;top:0}
/* A row header labels a feature, it is not a column title: no sticky band, no
   shout. Only the real column headers get the uppercase treatment above. */
tbody th{position:static;background:transparent;font-size:14px;font-weight:650;letter-spacing:0;text-transform:none;color:var(--fg)}
/* A table wider than the phone scrolls inside .table-wrap, and nothing on
   screen says so. The hint only exists at the width where that happens. */
.table-hint{display:none;font-size:12px;color:var(--muted-2);margin:8px 0 0}
@media(max-width:760px){.table-hint{display:block}}
tr:last-child td{border-bottom:0}
td.num{font-family:var(--mono);white-space:nowrap}
.tier-pill{display:inline-grid;place-items:center;min-width:26px;height:24px;padding:0 7px;border-radius:6px;background:var(--tier);color:#0a0b0f;font-weight:850;font-size:12px}

.cta-band{
  background:var(--accent);color:var(--ink);border-radius:18px;padding:clamp(26px,5vw,52px);
  display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap
}
.cta-band h2{color:var(--ink);max-width:18ch}
.cta-band p{color:color-mix(in srgb,var(--ink) 78%,transparent);margin:8px 0 0}
.cta-band .btn{border-color:var(--ink);background:var(--ink);color:#fff}
.cta-band .btn-ghost{background:transparent;color:var(--ink)}

.site-foot{border-top:1px solid var(--border);padding:44px 0 30px;margin-top:40px}
.foot-grid{display:grid;grid-template-columns:1.4fr repeat(3,minmax(0,1fr));gap:28px}
.foot-grid h3{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--muted-2);margin-bottom:10px;font-weight:700}
.foot-grid a{display:block;color:var(--muted);font-size:13px;padding:3px 0}
.foot-grid a:hover{color:var(--fg)}
.foot-copy{margin-top:14px;max-width:34ch}
.foot-note{display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-top:34px;padding-top:18px;border-top:1px solid var(--border);color:var(--muted-2);font-size:12px}
@media(max-width:760px){.foot-grid{grid-template-columns:1fr 1fr}}

.form{display:grid;gap:14px;max-width:440px}
.field{display:grid;gap:6px}
.field label{font-size:13px;font-weight:700}
.input{
  width:100%;min-height:46px;padding:11px 13px;border-radius:9px;border:1px solid var(--border-strong);
  background:var(--bg-2);color:var(--fg);font-size:15px
}
.input:focus{border-color:var(--accent);outline:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--accent) 18%,transparent)}
.input-code{font-family:var(--mono);font-size:22px;letter-spacing:.35em;text-align:center}
.form-note{font-size:12px;color:var(--muted-2)}
.form-error{color:#ff9a9e;font-size:13px;min-height:20px}
.form-success{color:var(--link);font-size:13px}
.hp,.sr-only{position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden}
.contact-heading{font-size:1.18rem;letter-spacing:-.015em;line-height:1.25;margin-bottom:8px}

.maker-shell{display:grid;gap:14px}
.maker-toolbar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;justify-content:space-between}
.maker-toolbar .row{gap:7px}
.maker-title{
  width:100%;background:transparent;border:0;border-bottom:1px dashed var(--border);
  color:var(--fg);font-family:var(--font);font-size:clamp(1.5rem,3vw,2.1rem);font-weight:800;
  letter-spacing:-.03em;padding:4px 0 8px;margin-bottom:8px
}
.maker-title:focus{outline:none;border-color:var(--accent)}
.maker-board{display:grid;gap:5px;background:var(--border);border:1px solid var(--border);border-radius:14px;overflow:hidden}
.maker-row{display:grid;grid-template-columns:78px minmax(0,1fr) auto;background:var(--surface);min-height:76px}
.maker-row.drag-over{outline:2px solid var(--accent);outline-offset:-2px}
.maker-row .tier-label{position:relative;font-size:22px;cursor:pointer;border:0}
.maker-row .tier-label span{pointer-events:none}
.maker-row .tier-label input{width:58px;background:#fff;color:#0a0b0f;border:0;border-radius:4px;font:inherit;font-size:16px;text-align:center;text-transform:uppercase}
.maker-items{display:flex;flex-wrap:wrap;gap:6px;padding:9px;align-content:flex-start;min-height:66px}
.maker-items:empty::after{content:"Pick a chip below, or click here to place the first";color:var(--muted-2);font-size:12px;padding:10px}
.maker-items .item{cursor:grab;user-select:none;touch-action:manipulation}
.maker-items .item.selected{outline:2px solid var(--accent);outline-offset:1px}
.maker-items .item:active{cursor:grabbing}
.maker-pool{border:1px dashed var(--border-strong);border-radius:12px;padding:12px;background:var(--surface)}
.maker-pool h3{font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-2);margin-bottom:8px}
/* A 79-name roster in one flex wrap is a wall that pushes the tiers off screen.
   Bound the tray so the board stays in view; short trays never reach the cap. */
.maker-pool .items{display:flex;flex-wrap:wrap;gap:6px;min-height:40px;max-height:min(40vh,320px);overflow:auto}
.maker-filter{margin-bottom:8px;max-width:320px}
.maker-pool .item{cursor:pointer}
.maker-pool .item:hover{border-color:var(--accent)}
.maker-pool.attention{outline:3px solid var(--accent);outline-offset:3px}
.maker-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.maker-status{font-size:12px;color:var(--muted-2);min-height:18px}
.maker-selection-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:0 0 10px}
.maker-selection-bar[hidden]{display:none}
.maker-selection{margin:0;padding:10px 12px;border:1px solid var(--accent);border-radius:8px;background:var(--surface-2);font-size:13px;color:var(--fg);flex:1;min-width:220px}
.maker-items .item.selected,[data-maker-pool] .item.selected{outline:3px solid var(--accent);outline-offset:2px}
.maker-share{display:none;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px}
.maker-share.visible{display:flex}
.maker-share input{min-width:220px;flex:1;font-family:var(--mono);font-size:12px}
.maker-row-tools{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;padding:6px;align-content:center}
.maker-tool{min-width:36px;min-height:26px;padding:0 6px;border:1px solid var(--border);border-radius:6px;background:var(--surface-2);color:var(--muted);font:inherit;font-size:11px;font-weight:700;cursor:pointer}
.maker-tool:hover{border-color:var(--accent);color:var(--fg)}
.maker-tool[data-row-delete]:hover{border-color:var(--s);color:var(--s)}
.maker-toggle{display:inline-flex;align-items:center;gap:5px;font-size:12px;color:var(--muted)}
.maker-toggle input{accent-color:var(--accent)}
.maker-hide-names .maker-items .item span:not(.mono-badge),.maker-hide-names [data-maker-pool] .item span:not(.mono-badge){display:none}
.maker-compact .maker-items .item,.maker-compact [data-maker-pool] .item{padding:3px 6px;font-size:11px}
.maker-compact .item-img{width:20px;height:20px;flex-basis:20px}
.maker-signup{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--accent);border-radius:10px;background:var(--surface-2);font-size:13px}
.maker-coach{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 12px;padding:12px 14px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);font-size:14px}
.maker-coach p{margin:0}
/* Offered the first time a name lands in a tier: the visitor has something
   worth keeping, and nothing else on the page says so. Fixed so it never
   shifts the board (CLS) and never blocks a drag. */
.maker-next{position:fixed;left:18px;right:104px;bottom:18px;z-index:65;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;max-width:560px;padding:12px 14px;border:1px solid var(--accent);border-radius:12px;background:var(--surface);box-shadow:var(--shadow);font-size:14px}
.maker-next[hidden]{display:none}
.maker-next p{margin:0;flex:1;min-width:220px}
.maker-next .row{gap:8px;flex-wrap:nowrap}
.maker-next-close{border:0;background:transparent;color:var(--muted);font-size:20px;line-height:1;cursor:pointer;padding:4px 6px;border-radius:6px}
.maker-next-close:hover,.maker-next-close:focus-visible{color:var(--fg);background:var(--surface-2)}
/* Offered only after a free PNG has finished downloading: that is the one
   moment the paid export has a concrete file to be compared against. It sits in
   the flow beside the status line instead of in a dialog, so it never covers
   the board and never shifts the layout while a drag is in progress. */
.maker-upsell{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 12px;padding:12px 14px;border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:10px;background:var(--surface-2);font-size:14px}
.maker-upsell[hidden]{display:none}
.maker-upsell p{margin:0;flex:1;min-width:220px}
.maker-upsell strong{font-weight:600}
.maker-upsell .row{gap:8px;flex-wrap:nowrap}
.maker-draft-hint{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0;padding:12px 14px;border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:10px;background:var(--surface-2);font-size:13px}
.maker-draft-hint[hidden]{display:none}
.maker-draft-hint p{margin:0;flex:1 1 220px;min-width:0}
.maker-draft-hint .row{gap:8px;flex-wrap:wrap}
.maker-pro-link{border-color:color-mix(in srgb,var(--accent) 45%,var(--border))}
/* On phones the feedback button owns the bottom-right corner, so the bar sits
   above it instead of under it — otherwise "Download PNG" and the close button
   end up behind the FAB. */
@media (max-width:640px){.maker-next{left:12px;right:12px;bottom:74px}.maker-next .row{flex-wrap:wrap}}
.maker-signup[hidden]{display:none}
.maker-signup span{flex:1;min-width:200px}
.maker-signup-close{border:0;background:transparent;color:var(--muted);font-size:18px;cursor:pointer;line-height:1}
.maker-language{width:auto;max-width:130px;min-height:36px;padding:5px 9px}
.maker-dialog{border:1px solid var(--border-strong);border-radius:14px;padding:0;background:var(--surface);color:var(--fg);width:min(440px,calc(100vw - 32px));box-shadow:var(--shadow)}
.maker-dialog::backdrop{background:color-mix(in srgb,var(--ink) 55%,transparent)}
.maker-dialog-panel{display:grid;gap:12px;padding:18px}
.maker-dialog h2{margin:0;font-size:20px}
.maker-dialog-close{border:0;background:transparent;color:var(--muted);font-size:22px;cursor:pointer;line-height:1}
.maker-fieldset{border:0;padding:0;margin:0;display:grid;gap:8px}
.maker-fieldset legend{font-size:13px;font-weight:700;margin-bottom:2px}
.maker-swatches{display:flex;flex-wrap:wrap;gap:6px}
.maker-swatch{display:inline-flex;align-items:center;gap:4px;padding:5px 8px;border:1px solid var(--border);border-radius:8px;cursor:pointer;font-size:12px;background:var(--surface-2)}
.maker-swatch:has(input:checked){border-color:var(--accent);background:var(--surface)}
.maker-swatch input{accent-color:var(--accent)}
.maker-swatch::before{content:"";width:10px;height:10px;border-radius:3px;background:var(--tier)}
.maker-add{display:flex;gap:8px;max-width:420px}
.maker-add input{flex:1}
.maker-tip{font-size:12px;color:var(--muted-2)}
@media(max-width:620px){
  .maker-row{grid-template-columns:56px minmax(0,1fr) auto}
  .maker-row .tier-label{font-size:18px}
  .maker-items{padding:7px;gap:5px}
  .maker-toolbar{align-items:flex-start}
  .maker-row-tools{grid-template-columns:repeat(2,minmax(0,1fr));padding:4px}
  .maker-tool{min-width:30px;min-height:24px;font-size:10px;padding:0 4px}
  .maker-dialog{width:calc(100vw - 20px)}
}

.floating-dock{
  position:fixed;right:18px;bottom:18px;z-index:70;display:flex;flex-direction:column;align-items:flex-end;gap:8px
}
.back-to-top{
  min-height:38px;padding:7px 13px;border:1px solid var(--border-strong);border-radius:999px;
  background:var(--surface);color:var(--fg);font:inherit;font-size:12px;font-weight:750;
  cursor:pointer;box-shadow:var(--shadow)
}
.back-to-top::before{content:"↑ "}
.back-to-top:hover{border-color:var(--link);color:var(--link)}
.feedback-fab{
  min-height:42px;padding:9px 14px;
  border:1px solid var(--border-strong);border-radius:999px;background:var(--surface);
  color:var(--fg);font:inherit;font-size:13px;font-weight:750;cursor:pointer;box-shadow:var(--shadow)
}
.feedback-fab:hover{border-color:var(--link);color:var(--link)}
.feedback-modal{position:fixed;inset:0;z-index:90;display:grid;place-items:end;padding:18px}
.feedback-modal[hidden]{display:none}
.feedback-backdrop{position:absolute;inset:0;background:rgba(0,0,0,.58)}
.feedback-panel{
  position:relative;width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 36px);overflow:auto;
  background:var(--surface);border:1px solid var(--border-strong);border-radius:16px;
  padding:22px;box-shadow:var(--shadow)
}
.feedback-panel h2{font-size:1.45rem;margin-bottom:4px}
.feedback-panel form{margin-top:16px;display:grid;gap:12px}
.feedback-panel textarea{min-height:120px;resize:vertical}
.feedback-close{
  position:absolute;right:12px;top:10px;width:36px;height:36px;border:0;border-radius:8px;
  background:transparent;color:var(--muted);font-size:24px;line-height:1;cursor:pointer
}
.feedback-close:hover{background:var(--surface-2);color:var(--fg)}
@media(max-width:620px){
  .floating-dock{right:12px;bottom:12px}
  .feedback-modal{padding:8px}
  .feedback-panel{width:100%;max-height:calc(100vh - 16px);border-radius:14px}
}
.toast-region{position:fixed;right:18px;bottom:76px;z-index:80;display:grid;gap:8px;max-width:min(380px,calc(100vw - 36px))}
.toast{
  background:var(--surface);border:1px solid var(--border-strong);border-left:4px solid var(--accent);
  border-radius:10px;padding:12px 14px;box-shadow:var(--shadow);font-size:13px;line-height:1.5
}
.toast[data-kind="error"]{border-left-color:#ff5a5f}
.toast strong{display:block;margin-bottom:2px}
@media(max-width:620px){.toast-region{left:12px;right:12px;bottom:12px;max-width:none}}

.admin-shell{display:grid;gap:22px}
.admin-top{display:flex;justify-content:space-between;gap:16px;align-items:center;flex-wrap:wrap}
.admin-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.admin-table table{min-width:760px}
.admin-table td form{display:inline}
.status{display:inline-flex;padding:3px 8px;border-radius:999px;font-size:11px;font-weight:750;letter-spacing:.05em;text-transform:uppercase}
.status-pending{background:#3a2e12;color:#ffd27a}
.status-approved{background:#14301f;color:#7ee2a1}
.status-rejected{background:#321a1c;color:#ff9a9e}
.status-ok{background:#14301f;color:#7ee2a1}
.status-error{background:#321a1c;color:#ff9a9e}
@media(prefers-color-scheme:light){
  .status-pending{background:#fff1cc;color:#6b4a00}
  .status-approved{background:#dff5e6;color:#125c2c}
  .status-rejected{background:#ffe1e3;color:#7a171b}
  .status-ok{background:#dff5e6;color:#125c2c}
  .status-error{background:#ffe1e3;color:#7a171b}
  .btn-danger{background:#fff0f0;color:#8a1f24;border-color:#e6b4b6}
}

.detail-grid{display:grid;grid-template-columns:minmax(0,1fr) 320px;gap:28px;align-items:start}
.detail-grid>*{min-width:0}
.article-head h1,.article-prose,.breadcrumbs{overflow-wrap:anywhere}
.detail-aside{position:sticky;top:90px;display:grid;gap:14px}
@media(max-width:900px){.detail-grid{grid-template-columns:1fr}.detail-aside{position:static}}
.toc{display:grid;gap:6px}
.toc a{color:var(--muted);font-size:13px;padding:4px 0}
.toc a:hover{color:var(--fg)}
/* Once .detail-grid collapses, the aside — and its TOC — lands after the whole
   article, which is useless to someone on a phone. The inline copy sits above
   the first section instead, collapsed so it costs one line until opened. */
.toc-inline{display:none;margin-top:18px}
.toc-inline summary{list-style:none;cursor:pointer;margin:0}
.toc-inline summary::-webkit-details-marker{display:none}
.toc-inline summary::after{content:" ▾"}
.toc-inline[open] summary::after{content:" ▴"}
.toc-inline .toc{margin-top:10px}
@media(max-width:900px){.toc-inline{display:block}}
.page-head{padding:clamp(30px,5vw,56px) 0 0}
.page-head h1{font-size:clamp(2rem,4.6vw,3.4rem);overflow-wrap:anywhere}
.meta-row{display:flex;gap:12px;flex-wrap:wrap;align-items:center;color:var(--muted-2);font-size:12px;margin-top:14px}
.breadcrumbs{display:flex;gap:7px;flex-wrap:wrap;color:var(--muted-2);font-size:12px;margin-bottom:18px}
.breadcrumbs a{color:var(--muted)}
.breadcrumbs span{color:var(--muted-2)}
.vote-table td{vertical-align:middle}
@media(max-width:720px){
  /* A wrapped "·" lands alone at the start of a line and reads like a bullet
     for nothing. On phones the items stack and the separators drop out. */
  .meta-row{flex-direction:column;align-items:flex-start;gap:2px}
  .meta-sep{display:none}
  .vote-table{min-width:0;width:100%}
  .vote-table thead{display:none}
  .vote-table tbody,.vote-table tr,.vote-table td{display:block;width:100%}
  .vote-table tr{padding:12px 0;border-bottom:1px solid var(--border)}
  .vote-table td{border:0;padding:2px 12px}
  .vote-table td:nth-child(1){font-size:15px;margin-bottom:2px}
  .vote-table td:nth-child(2),.vote-table td:nth-child(3),.vote-table td:nth-child(4){
    display:inline-flex;width:auto;align-items:center;gap:6px;margin:2px 12px 2px 0
  }
  .vote-table td:nth-child(2)::before{content:"Starter";color:var(--muted-2);font-size:10px;text-transform:uppercase;letter-spacing:.08em}
  .vote-table td:nth-child(3)::before{content:"Community";color:var(--muted-2);font-size:10px;text-transform:uppercase;letter-spacing:.08em}
  .vote-table td:nth-child(4)::before{content:"Votes";color:var(--muted-2);font-size:10px;text-transform:uppercase;letter-spacing:.08em}
  .vote-table td:nth-child(5){margin-top:6px}
  .vote-table .table-wrap{overflow:visible}
}
.vote-buttons{display:flex;gap:3px;flex-wrap:wrap}
.vote-btn{
  min-width:28px;height:28px;padding:0 6px;border-radius:5px;border:1px solid var(--border);
  background:var(--surface-2);color:var(--muted);font-family:var(--mono);font-size:11px;font-weight:800;cursor:pointer
}
.vote-btn:hover{border-color:var(--tier);color:var(--fg)}
.vote-btn[aria-pressed="true"]{background:var(--tier);border-color:var(--tier);color:#0a0b0f}
.empty{padding:24px;border:1px dashed var(--border-strong);border-radius:12px;color:var(--muted);font-size:14px;text-align:center}
.notice{padding:14px 16px;border-radius:10px;border:1px solid var(--border);background:var(--surface-2);font-size:13px;color:var(--muted)}
.notice strong{color:var(--fg)}
.notice-spaced{margin-top:18px}
.template-card{display:flex;flex-direction:column;padding:0;overflow:hidden;text-decoration:none}
.template-cover{position:relative;padding:0;background:var(--surface-2);border-bottom:1px solid var(--border);overflow:hidden}
.template-art{display:block;width:100%;height:auto}
.template-art.cover-grid{display:grid;grid-template-columns:1fr 1fr;grid-auto-rows:80px;gap:2px;background:var(--border)}
.cover-grid img{display:block;width:100%;height:100%;object-fit:cover;background:var(--surface-2)}
.cover-bg{fill:var(--surface-2)}
.cover-accent{fill:var(--accent)}
.cover-kicker{fill:var(--muted);font-family:var(--font);font-size:9px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.cover-count{fill:var(--muted-2);font-family:var(--mono);font-size:9px}
.cover-title{fill:var(--fg);font-family:var(--font);font-size:15px;font-weight:800;letter-spacing:-.02em}
.cover-tier{fill:var(--ink);font-family:var(--font);font-size:10px;font-weight:800}
.cover-item{fill:var(--fg);font-family:var(--font);font-size:10px;font-weight:600}
.cover-band.cover-s{fill:var(--s)}
.cover-band.cover-a{fill:var(--a)}
.cover-band.cover-b{fill:var(--b)}
.cover-band.cover-c{fill:var(--c)}
.cover-band.cover-d{fill:var(--d)}
.cover-band.cover-f{fill:var(--f)}
.cover-band.cover-none{fill:var(--border-strong)}
.template-copy{display:flex;flex-direction:column;gap:8px;padding:16px 18px 18px}
.template-copy h3{margin:0;font-size:1.05rem}
.template-copy p{flex:1}
.blog-feature{display:block;padding:28px;text-decoration:none;position:relative;overflow:hidden;background:linear-gradient(135deg,var(--surface),var(--surface-2))}
.article-summary{max-width:76ch;margin:24px 0;padding:22px;border:1px solid var(--border);border-left:4px solid var(--link);border-radius:var(--radius);background:var(--surface)}
.article-summary .prose p{margin:10px 0 18px}
.article-summary>.small{margin:12px 0 0}
.answer-verdict{font-size:1.0625rem;line-height:1.7;color:var(--fg)}
.answer-facts{display:grid;grid-template-columns:max-content 1fr;gap:6px 16px;margin:0 0 6px;padding:14px 0 0;border-top:1px solid var(--border);font-size:.875rem;line-height:1.5}
.answer-facts dt{color:var(--muted);font-weight:600}
.answer-facts dd{margin:0;color:var(--fg)}
@media(max-width:560px){.answer-facts{grid-template-columns:1fr;gap:2px}.answer-facts dd{margin:0 0 10px}}
/* A 1,000-word guide needs a scannable answer before it asks for a scroll.
   These lines restate the article's own claims, so the box can be read alone
   without becoming a second, competing version of the piece. */
.article-points{max-width:76ch;margin:0 0 22px;padding:18px 20px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface-2)}
.article-points ul{margin:8px 0 0;padding-left:20px;display:grid;gap:8px}
.article-points li{font-size:15px;line-height:1.6}
.article-points li::marker{color:var(--accent)}
@media(max-width:640px){.article-points{padding:14px 16px}}
/* The facts a reader uses to decide whether to trust a ranking: who wrote it,
   how long it is, when it was checked. A list, because it gets skimmed. */
.fact-list{list-style:none;margin:4px 0 12px;padding:0;display:grid;gap:8px}
.fact-list li{position:relative;padding-left:14px;font-size:13px;line-height:1.55;color:var(--muted)}
.fact-list li::before{content:"";position:absolute;left:0;top:.6em;width:5px;height:5px;border-radius:50%;background:var(--muted-2)}
/* The prose already links these boards; the list gives a reader who finished
   the article one obvious next click instead of a dead end. */
.article-boards{margin-top:10px;padding-top:14px;border-top:1px solid var(--border)}
.article-boards h2{margin:6px 0 10px;font-size:clamp(1.3rem,1.8vw,1.55rem)}
.article-boards p{margin-bottom:14px;max-width:72ch}
.blog-feature::after{content:"";position:absolute;inset:auto -20% -55% auto;width:360px;height:360px;border-radius:50%;background:radial-gradient(circle,var(--accent) 0%,transparent 68%);opacity:.10;pointer-events:none}
.blog-feature h2,.blog-feature p,.blog-feature .row,.blog-feature .text-link{position:relative;z-index:1}
.blog-feature h2{margin:14px 0 8px;font-size:clamp(1.7rem,3vw,2.4rem);letter-spacing:-.03em}
.blog-feature p{max-width:70ch;color:var(--muted)}
.blog-feature:hover{border-color:var(--border-strong)}
.blog-card{display:flex;flex-direction:column;gap:10px;text-decoration:none;min-height:100%;transition:transform .18s ease,border-color .18s ease}
.blog-card:hover{transform:translateY(-2px);border-color:var(--border-strong)}
.blog-card .text-link,.blog-feature .text-link{color:var(--link);font-weight:700}
.blog-card h3{margin:2px 0 0;font-size:1.08rem;line-height:1.3}
.blog-card p{flex:1}
.article-prose{max-width:68ch}
.article-prose p{font-size:16px;line-height:1.78}
.article-prose a{color:var(--link);text-decoration:underline;text-underline-offset:3px}
/* Reading rhythm: a guide is skimmed first and read second, so the h2 owns the
   space above it and the paragraph owns the space below. Markers take the muted
   token rather than the accent — an accent-green bullet on the light theme is
   the one thing on the page a low-vision reader cannot see. */
.article-prose h2{scroll-margin-top:90px;margin:46px 0 14px;font-size:clamp(1.35rem,1.9vw,1.62rem);line-height:1.24;letter-spacing:-.022em}
.article-prose h3{margin:30px 0 10px;font-size:1.13rem;line-height:1.3}
.article-prose p{margin:0 0 18px}
.article-prose ul,.article-prose ol{padding-left:24px}
.article-prose li{margin-bottom:9px;line-height:1.7}
.article-prose li::marker{color:var(--muted-2)}
.article-prose code{font-family:var(--mono);font-size:.9em;padding:2px 6px;border-radius:6px;background:var(--surface-2);border:1px solid var(--border);color:var(--fg)}
.article-prose .table-wrap{margin:18px 0 6px;max-width:100%}
.cmp-table th.cmp-win,.cmp-table td.cmp-win{background:color-mix(in srgb,var(--accent) 9%,var(--surface))}
.cmp-table th.cmp-win{color:var(--fg);border-bottom:2px solid var(--accent)}
.cmp-table td.cmp-win strong{color:var(--fg)}
.blog-filters{margin-top:20px}
.blog-filters button.chip{cursor:pointer;font-family:inherit}
.blog-filters button.chip[aria-pressed="true"]{border-color:var(--accent);color:var(--fg);background:var(--surface-2)}
.blog-geo-band{background:var(--bg-2);border-top:1px solid var(--border);border-bottom:1px solid var(--border)}
.blog-card-verdict{margin:0;padding:6px 10px;border-radius:8px;background:var(--surface-2);border:1px solid var(--border);color:var(--muted)}
.blog-card-verdict strong{color:var(--fg)}
.geo-verdict{max-width:76ch;margin:22px 0 0;padding:20px 22px;border:1px solid color-mix(in srgb,var(--accent) 45%,var(--border));border-radius:var(--radius);background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 7%,var(--surface)),var(--surface-2));box-shadow:var(--shadow)}
.geo-verdict-head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--border)}
.geo-verdict-winner{font-size:1.05rem;color:var(--fg);letter-spacing:-.015em}
.geo-verdict-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 20px;margin:0}
.geo-verdict-grid dt{font-size:11px;font-weight:750;letter-spacing:.1em;text-transform:uppercase;color:var(--muted-2);margin-bottom:4px}
.geo-verdict-grid dd{margin:0;font-size:14px;line-height:1.55;color:var(--fg)}
@media(max-width:640px){.geo-verdict{padding:16px}.geo-verdict-grid{grid-template-columns:1fr}}
.article-tool-band{margin:28px 0;padding:22px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}
.article-faq{margin-top:12px;padding-top:18px;border-top:1px solid var(--border)}
.article-faq h2{margin:6px 0 10px;font-size:clamp(1.3rem,1.8vw,1.55rem)}
.keep-ranking-strip{margin-top:14px;padding:22px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface-2)}
.keep-ranking-strip .section-head{margin-bottom:16px}
.keep-ranking-strip h2{font-size:clamp(1.25rem,1.8vw,1.5rem)}
.keep-ranking-card{display:flex;flex-direction:column;gap:8px;padding:16px;text-decoration:none}
.keep-ranking-card h3{margin:2px 0 0;font-size:1.02rem;color:var(--fg)}
.keep-ranking-card .text-link{color:var(--link);font-size:13px;font-weight:700;margin-top:auto}
/* Post-export / post-save / 5-rank non-intrusive slide-up CRO & retention card.
   Never covers the board on load; sits clear of the bottom-right floating dock. */
.maker-nudge{position:fixed;left:18px;bottom:18px;z-index:75;width:min(430px,calc(100vw - 120px));padding:18px 20px;border:1px solid color-mix(in srgb,var(--accent) 55%,var(--border-strong));border-radius:var(--radius);background:var(--surface);color:var(--fg);box-shadow:var(--shadow);display:grid;gap:12px}
.maker-nudge[hidden]{display:none}
.maker-nudge-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
.maker-nudge-title{margin:4px 0 0;font-size:1.08rem;font-weight:800;line-height:1.25;letter-spacing:-.02em;color:var(--fg)}
.maker-nudge-list{display:grid;gap:8px}
.maker-nudge-item{padding:11px 12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);display:grid;gap:6px}
.maker-nudge-item-pro{border-color:color-mix(in srgb,var(--accent) 45%,var(--border))}
.maker-nudge-item p{margin:0;font-size:13px;line-height:1.45;color:var(--muted)}
.maker-nudge-item strong{color:var(--fg)}
.maker-nudge-actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
@media(max-width:680px){.maker-nudge{left:12px;right:12px;bottom:74px;width:auto;padding:15px 16px;max-height:72dvh;overflow:auto}}
.article-prose strong{color:var(--fg);font-weight:700}
.article-prose a{text-decoration-color:color-mix(in srgb,var(--link) 45%,transparent);text-decoration-thickness:1px}
.article-prose a:hover{text-decoration-color:var(--link)}
.article-section:last-child{border-bottom:0}

/* The finished board goes above the editor: the reader should see a result
   before being asked to operate anything. */
.export-preview{margin:0 0 22px}
.export-preview .card-kicker{margin:0 0 8px}
.export-frame{background:var(--surface-2);border:1px solid var(--border-strong);border-radius:16px;padding:12px;box-shadow:var(--shadow)}
.export-preview figcaption{margin:10px 0 0;font-size:13px;line-height:1.6;color:var(--muted);max-width:68ch}
/* The head of an article is the only full-bleed moment on the page; a wash
   behind it separates a guide from its own body without a second font. */
.article-head{position:relative;padding-top:34px}
/* Stays inside .wrap: a 100vw wash buys 20 px of extra width and costs a
   horizontal scrollbar on every desktop with a vertical one. */
.article-head::before{
  content:"";position:absolute;inset:-24px 0 auto 0;height:320px;z-index:-1;pointer-events:none;
  background:radial-gradient(58% 100% at 50% 0,color-mix(in srgb,var(--accent) 9%,transparent),transparent 72%)
}
.article-foot{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap;padding:22px 0;border-top:1px solid var(--border)}
.article-head .lede{max-width:75ch}
@media(max-width:640px){.blog-feature{padding:20px}.article-foot{align-items:flex-start;flex-direction:column}}
.alignment-editor{display:grid;gap:18px}
.alignment-meta{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr);gap:14px;align-items:start}
.alignment-meta-axes{display:grid;gap:10px}
.alignment-presets{align-items:center}
.alignment-board{display:grid;grid-template-columns:24px minmax(0,1fr);gap:10px;align-items:stretch}
.alignment-y-label{writing-mode:vertical-rl;transform:rotate(180deg);text-align:center;color:var(--muted);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;border-right:1px solid var(--border);padding-right:6px}
.alignment-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.alignment-cell{min-height:128px;border:1px solid var(--border);border-radius:12px;background:var(--surface);padding:10px;display:flex;flex-direction:column;gap:8px;transition:border-color .15s ease}
.alignment-cell:focus-within{border-color:var(--accent)}
.alignment-items{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:6px}
.alignment-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 7px;border-radius:999px;background:var(--surface-2);border:1px solid var(--border);font-size:12px;line-height:1.35;color:var(--fg);overflow-wrap:break-word;word-break:normal}
.alignment-chip button{border:0;background:transparent;color:var(--muted);cursor:pointer;font-size:15px;line-height:1;padding:0 1px}
.alignment-chip button:hover{color:var(--s)}
.alignment-add{width:100%;margin-top:auto;padding:7px 9px;font-size:12px;border-style:dashed;background:transparent}
.alignment-x-label{margin:8px 0 0 34px;text-align:center;color:var(--muted);font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.alignment-readonly .alignment-cell{min-height:150px}
.alignment-readonly .alignment-chip{border-color:var(--border-strong)}
@media(max-width:720px){
  .alignment-meta{grid-template-columns:1fr}
  .alignment-cell{min-height:96px;padding:6px}
  .alignment-items{flex-direction:column;align-items:stretch;gap:4px}
  .alignment-chip{width:100%;justify-content:space-between;font-size:10px;padding:3px 6px;gap:4px}
  .alignment-add{padding:5px 6px;font-size:10px}
  .alignment-y-label{font-size:10px}
}
.maker-agreement{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;padding:12px 15px;border:1px solid color-mix(in srgb,var(--accent) 45%,var(--border));border-radius:var(--radius-sm);background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 7%,var(--surface)),var(--surface-2))}
.maker-agreement[hidden]{display:none}
.maker-agreement-main{display:flex;align-items:center;gap:12px;flex-wrap:wrap;min-width:0;flex:1}
.maker-agreement-take{margin:0;font-size:14px;font-weight:600;color:var(--fg);line-height:1.45}
.maker-agreement-actions{display:flex;gap:8px;align-items:center;flex-shrink:0}
.blind-shell{display:grid;gap:16px}
.blind-toolbar{display:flex;align-items:flex-end;justify-content:space-between;gap:14px;flex-wrap:wrap;padding:16px 18px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}
.blind-picker{display:grid;gap:6px;min-width:min(320px,100%)}
.blind-select{min-height:42px;padding:8px 12px;border-radius:9px;border:1px solid var(--border);background:var(--surface-2);color:var(--fg);font-weight:600}
.blind-quick-topics .chip-active{border-color:var(--accent);color:var(--fg);background:var(--surface-2)}
.blind-stage{padding:22px 24px;border:1px solid color-mix(in srgb,var(--accent) 50%,var(--border-strong));border-radius:var(--radius);background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 8%,var(--surface)),var(--surface-2));box-shadow:var(--shadow);display:grid;gap:14px}
.blind-stage-meta{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.blind-stage-meta .card-kicker,.blind-stage-meta p{margin:0}
.blind-current{display:flex;align-items:center;gap:16px;padding:14px 16px;border:1px solid var(--border);border-radius:12px;background:var(--surface)}
.blind-avatar{width:54px;height:54px;border-radius:12px;background:var(--accent);color:var(--accent-ink);display:grid;place-items:center;font-size:1.5rem;font-weight:900;flex-shrink:0;overflow:hidden}
.blind-avatar-img{width:100%;height:100%;object-fit:cover;display:block}
.blind-current-copy{min-width:0}
.blind-current-name{margin:0;font-size:clamp(1.35rem,2.5vw,1.9rem);font-weight:850;letter-spacing:-.025em;line-height:1.15;color:var(--fg)}
.blind-current-copy .tiny{margin:4px 0 0}
.blind-result{padding:22px 24px;border:1px solid color-mix(in srgb,var(--accent) 55%,var(--border-strong));border-radius:var(--radius);background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 9%,var(--surface)),var(--surface-2));box-shadow:var(--shadow);display:grid;gap:16px}
.blind-result[hidden]{display:none}
.blind-result-head{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
.blind-result-score{margin:2px 0 6px;font-size:clamp(2.2rem,4.5vw,3.1rem);font-weight:900;letter-spacing:-.03em;line-height:1;color:var(--link)}
.blind-result-links{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding-top:12px;border-top:1px solid var(--border)}
.blind-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.blind-slot{display:flex;align-items:center;gap:12px;width:100%;padding:10px 14px;min-height:60px;border:1px solid var(--border);border-radius:12px;background:var(--surface);color:var(--fg);text-align:left;cursor:pointer;transition:border-color .14s ease,transform .12s ease,background .14s ease}
.blind-slot:hover:not([disabled]){border-color:var(--accent);background:var(--surface-2);transform:translateY(-1px)}
.blind-slot.is-filled{cursor:default;opacity:1;border-color:var(--border-strong);background:var(--surface-2)}
.blind-rank-num{display:inline-flex;align-items:center;justify-content:center;width:44px;height:38px;border-radius:9px;font-family:var(--mono);font-size:15px;font-weight:900;color:var(--ink);flex-shrink:0}
.blind-rank-num.t-s{background:var(--s)}.blind-rank-num.t-a{background:var(--a)}.blind-rank-num.t-b{background:var(--b)}.blind-rank-num.t-c{background:var(--c)}.blind-rank-num.t-d{background:var(--d)}.blind-rank-num.t-f{background:var(--f)}
.blind-slot-body{display:flex;align-items:center;gap:10px;min-width:0;flex:1}
.blind-slot-name{font-weight:700;font-size:15px;color:var(--fg);overflow-wrap:anywhere}
.blind-slot-placeholder{font-size:14px;color:var(--muted)}
.blind-slot-tag{flex-shrink:0;font-size:11px}
@media(max-width:720px){.blind-grid{grid-template-columns:1fr}.blind-stage,.blind-result{padding:16px}.blind-current{padding:12px}}
.dp-studio{display:grid;gap:16px}
.dp-presets{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}
.dp-preset-label{font-size:13px;font-weight:700;color:var(--muted);margin-right:4px}
.dp-presets .btn.is-active{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.dp-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(300px,0.9fr);gap:18px;align-items:start}
.dp-left{display:grid;gap:16px}
.dp-card{padding:18px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface);display:grid;gap:12px}
.dp-card h3{margin:0;font-size:1.05rem}
.dp-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.dp-toggle{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;cursor:pointer}
.dp-form-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.dp-code{font-family:var(--mono);font-size:12.5px;line-height:1.45;resize:vertical}
.dp-craft-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.dp-slot{font-family:var(--mono);font-size:12px;padding:8px}
.dp-sticky{position:sticky;top:76px}
.dp-actions{display:flex;flex-wrap:wrap;gap:8px}
.dp-tree{display:grid;gap:4px;max-height:220px;overflow:auto;padding:6px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)}
.dp-tree-item{text-align:left;font-family:var(--mono);font-size:12px;padding:6px 9px;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--fg);cursor:pointer;word-break:break-all}
.dp-tree-item:hover{background:var(--surface)}
.dp-tree-item.is-active{background:var(--accent);color:var(--accent-ink);font-weight:700}
.dp-preview-head{font-size:12px;color:var(--muted)}
.dp-preview-code{margin:0;padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);font-family:var(--mono);font-size:12px;line-height:1.45;overflow:auto;max-height:300px;white-space:pre-wrap;word-break:break-word}
.dp-table-wrap{overflow-x:auto}
.dp-table{width:100%;border-collapse:collapse;font-size:14px}
.dp-table th,.dp-table td{padding:10px 12px;border-bottom:1px solid var(--border);text-align:left}
.dp-table th{color:var(--muted);font-weight:700}
@media(max-width:900px){.dp-grid{grid-template-columns:1fr}.dp-sticky{position:static}.dp-craft-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.wf-app{display:grid;gap:16px}
.wf-banner{padding:14px 16px;border:1px solid color-mix(in srgb,var(--accent) 55%,var(--border-strong));border-radius:var(--radius);background:color-mix(in srgb,var(--accent) 10%,var(--surface));color:var(--fg);font-size:15px}
.wf-banner[hidden]{display:none}
.wf-presets{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}
.wf-preset-label{font-size:13px;font-weight:700;color:var(--muted);margin-right:4px}
.wf-presets .btn.is-active{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.wf-grid{display:grid;grid-template-columns:minmax(0,1.25fr) minmax(300px,0.85fr);gap:18px;align-items:start}
.wf-col{display:grid;gap:16px}
.wf-card{padding:18px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface);display:grid;gap:12px}
.wf-card h2,.wf-card h3{margin:0}
.wf-card-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.wf-tiers{display:grid;gap:8px}
.wf-tier-row{display:grid;grid-template-columns:56px minmax(0,1fr);border:1px solid var(--border);border-radius:10px;overflow:hidden;background:var(--surface-2)}
.wf-tier-label{display:flex;align-items:center;justify-content:center;font-weight:900;font-size:1.15rem;color:var(--ink);min-height:54px}
.wf-tier-label.t-s{background:var(--s)}.wf-tier-label.t-a{background:var(--a)}.wf-tier-label.t-b{background:var(--b)}.wf-tier-label.t-c{background:var(--c)}.wf-tier-label.t-d{background:var(--d)}.wf-tier-label.t-f{background:var(--f)}
.wf-tier-items{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px 10px;min-height:54px}
.wf-empty-slot{font-size:13px;color:var(--muted)}
.wf-chip{display:inline-flex;align-items:baseline;gap:4px;padding:5px 10px;border-radius:8px;border:1px solid var(--border-strong);background:var(--surface);color:var(--fg);font-size:13px;max-width:100%;overflow-wrap:anywhere}
.wf-chip small{color:var(--muted);font-size:12px}
.wf-notes-wrap{padding-top:10px;border-top:1px solid var(--border)}
.wf-notes-wrap[hidden]{display:none}
.wf-notes-list{margin:8px 0 0;padding-left:18px;display:grid;gap:6px;font-size:14px;color:var(--fg)}
.wf-form-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}
.wf-check{display:flex;align-items:flex-start;gap:8px;font-size:13.5px;color:var(--fg);cursor:pointer}
.wf-check input{margin-top:3px}
.wf-actions{display:flex;flex-wrap:wrap;gap:8px}
.wf-wide{width:100%}
.wf-sticky{position:sticky;top:76px}
.wf-code-pill{display:grid;gap:4px;padding:10px 12px;border:1px dashed var(--border-strong);border-radius:10px;background:var(--surface-2)}
.wf-code-value{font-family:var(--mono);font-size:12px;word-break:break-all;color:var(--fg)}
.wf-code-redeem{display:grid;gap:6px;padding-top:10px;border-top:1px solid var(--border)}
.wf-code-redeem label{font-size:13px;font-weight:700}
.wf-code-row{display:flex;gap:8px}
.wf-code-row .input{flex:1;min-width:0}
.wf-status,.wf-code-msg{margin:0;min-height:18px}
.wf-circle{display:grid;gap:8px;padding-top:10px;border-top:1px solid var(--border)}
.wf-circle[hidden]{display:none}
.wf-circle-list{display:grid;gap:6px}
.wf-circle-btn{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;padding:9px 12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);color:var(--fg);font-size:13px;cursor:pointer;text-align:left}
.wf-circle-btn:hover{border-color:var(--accent)}
.wf-steps{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}
.wf-bookmark,.wf-inapp{margin:0}
.wf-inapp[hidden]{display:none}
.tl-duel-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:12px 15px;margin-bottom:12px;border:1.5px solid var(--accent);border-radius:var(--radius);background:color-mix(in srgb,var(--accent) 14%,var(--surface));color:var(--fg);font-size:14px;line-height:1.45}
.tl-duel-banner strong{color:var(--fg)}
.tl-duel-bar{display:grid;gap:10px;margin-top:12px;padding:14px 16px;border:1.5px dashed color-mix(in srgb,var(--accent) 65%,var(--border-strong));border-radius:var(--radius);background:var(--surface)}
.tl-duel-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
.tl-duel-head strong{font-size:14.5px;color:var(--fg)}
.tl-duel-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.tl-duel-input{flex:0 1 180px;min-width:130px;padding:7px 10px;border:1px solid var(--border-strong);border-radius:8px;background:var(--surface-2);color:var(--fg);font-size:13.5px}
.tl-duel-status{margin:0;font-size:12.5px;color:var(--muted);min-height:1.1em}
.tl-story-modal{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(11,15,25,.82);backdrop-filter:blur(4px)}
.tl-story-sheet{width:min(420px,100%);max-height:92vh;overflow-y:auto;display:grid;gap:10px;padding:16px;border:1px solid var(--border-strong);border-radius:var(--radius);background:var(--surface);color:var(--fg);box-shadow:0 24px 60px rgba(0,0,0,.45)}
.tl-story-head{display:flex;align-items:center;justify-content:space-between;gap:8px}
.tl-story-hint{margin:0;font-size:12.5px;line-height:1.45;color:var(--muted)}
.tl-story-img{width:100%;max-height:60vh;object-fit:contain;border-radius:10px;border:1px solid var(--border);background:#0b0f19}
.tl-story-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
@media(max-width:900px){.wf-grid{grid-template-columns:1fr}.wf-sticky{position:static}.wf-tier-row{grid-template-columns:46px minmax(0,1fr)}}
.slg-app{display:grid;gap:16px}
.slg-readonly-banner{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border:1.5px solid var(--accent);border-radius:var(--radius);background:color-mix(in srgb,var(--accent) 12%,var(--surface));color:var(--fg)}
.slg-readonly-copy{display:grid;gap:4px;min-width:0;flex:1}
.slg-readonly-copy p{margin:0}
.slg-presets{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}
.slg-preset-label{font-size:13px;font-weight:700;color:var(--muted);margin-right:4px}
.slg-presets .btn.is-active{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.slg-preset-strip{display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 14px;border:1px solid var(--border);border-left:4px solid var(--accent);border-radius:10px;background:var(--surface-2)}
.slg-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.slg-kpi-alert{border-color:color-mix(in srgb,var(--s) 50%,var(--border))}
.slg-grid{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(300px,0.9fr);gap:18px;align-items:start}
.slg-main,.slg-side{display:grid;gap:16px;min-width:0}
.slg-card{padding:18px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface);display:grid;gap:12px;min-width:0}
.slg-card h2,.slg-card h3{margin:0}
.slg-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.slg-card-head p{margin:4px 0 0}
.slg-export-bar,.slg-actions{display:flex;flex-wrap:wrap;gap:8px}
.slg-status{margin:0;min-height:18px;color:var(--link);font-weight:600}
.slg-4k-note,.slg-formula-note{margin:0}
.slg-table-wrap{max-width:100%}
.slg-table{min-width:680px}
.slg-table tbody th{white-space:nowrap}
.slg-tier-pill{display:inline-flex;align-items:center;padding:4px 9px;border-radius:999px;font-size:12px;font-weight:800;letter-spacing:.02em;white-space:nowrap}
.slg-tier-s{background:var(--s);color:#0a0b0f}
.slg-tier-a{background:var(--a);color:#0a0b0f}
.slg-tier-b{background:var(--c);color:#0a0b0f}
.slg-tier-c{background:var(--b);color:#0a0b0f}
.slg-tier-kick{background:#c81e2b;color:#ffffff}
.slg-row-kick{background:color-mix(in srgb,#c81e2b 12%,var(--surface))}
.slg-row-warn{background:color-mix(in srgb,var(--b) 8%,var(--surface))}
.slg-del-btn{min-height:30px;padding:4px 9px;font-size:12px}
.slg-form-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.slg-form-3{grid-template-columns:repeat(3,minmax(0,1fr))}
.slg-paste{font-family:var(--mono);font-size:12.5px;line-height:1.45;resize:vertical}
.slg-add-form{display:grid;gap:12px}
.slg-discord-preview{border-top:1px solid var(--border);padding-top:10px}
.slg-discord-preview summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--fg)}
.slg-preview-code{margin:10px 0 0;padding:12px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2);font-family:var(--mono);font-size:12px;line-height:1.5;overflow:auto;max-height:280px;white-space:pre-wrap;word-break:break-word;color:var(--fg)}
@media(max-width:960px){.slg-grid{grid-template-columns:1fr}.slg-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:560px){.slg-kpis,.slg-form-row,.slg-form-3{grid-template-columns:1fr}.slg-card{padding:14px}}
.pz-app,.fgo-app{display:grid;gap:16px}
.pz-controls-bar{display:grid;gap:12px;padding:16px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}
.pz-filter-row{display:grid;grid-template-columns:minmax(0,1.4fr) minmax(0,1fr) minmax(0,.85fr) auto;gap:10px;align-items:end}
.pz-b42-toggle-wrap{display:flex;align-items:center;min-height:46px}
.pz-check-pill{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:7px 12px;border:1px solid var(--border-strong);border-radius:9px;background:var(--surface-2);color:var(--fg);font-size:13px;font-weight:700;cursor:pointer;white-space:nowrap}
.pz-check-pill input{accent-color:var(--accent);width:16px;height:16px;margin:0}
.pz-cat-chips{display:flex;flex-wrap:wrap;gap:8px}
.pz-cat-chips .btn.is-active,.pz-presets .btn.is-active,.fgo-presets .btn.is-active{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.pz-swatch{display:inline-block;width:9px;height:9px;border-radius:50%;flex-shrink:0}
.pz-sw-safehouse{background:#4cd97b}.pz-sw-guns{background:#ff5a5f}.pz-sw-books{background:#4aa8ff}
.pz-sw-medical{background:#f472b6}.pz-sw-tools{background:#ff9f43}.pz-sw-farming{background:#c8f751}
.pz-workbench-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(300px,.9fr);gap:18px;align-items:start}
.pz-map-card,.pz-card,.fgo-card{padding:18px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface);display:grid;gap:12px;min-width:0}
.pz-side{display:grid;gap:16px;min-width:0}
.pz-card h2,.pz-card h3,.fgo-card h2,.fgo-card h3{margin:0}
.pz-card h2,.fgo-card h2{font-size:clamp(1.25rem,2vw,1.5rem);line-height:1.2;letter-spacing:-.02em}
.fgo-kpis .kpi b{font-size:clamp(1.25rem,2vw,1.65rem);line-height:1.2}
.pz-card-head,.fgo-card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.pz-card-head p,.fgo-card-head p{margin:4px 0 0}
.pz-map-toolbar{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.pz-map-meta{display:grid;gap:2px}
.pz-zoom-group{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.pz-svg-stage{border:1px solid var(--border-strong);border-radius:12px;overflow:hidden;background:#0b1116;touch-action:none}
.pz-svg{width:100%;height:auto;display:block;cursor:grab;user-select:none}
.pz-svg.is-dragging{cursor:grabbing}
.pz-bg-rect{fill:#0c1318}
.pz-grid-lines line{stroke:#1c2934;stroke-width:1;stroke-dasharray:3 4}
.pz-axis-labels text{fill:#8da2b5;font-family:var(--mono);font-size:10px;font-weight:700}
.pz-river{fill:none;stroke:#1f6fa8;stroke-width:14;stroke-linecap:round;opacity:.85}
.pz-river-label{fill:#7cc4fa;font-family:var(--font);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}
.pz-highways path{fill:none;stroke:#947a46;stroke-width:3;stroke-linecap:round;stroke-linejoin:round;opacity:.75}
.pz-zone-ring{fill:rgba(148,163,184,.08);stroke:#475569;stroke-width:1.4;stroke-dasharray:4 4}
.pz-zone-b42 .pz-zone-ring{fill:rgba(200,247,81,.11);stroke:#c8f751;stroke-width:1.8}
.pz-zone-label{fill:#f3f5f9;font-family:var(--font);font-size:12px;font-weight:800;paint-order:stroke;stroke:#0b1116;stroke-width:3.5px;stroke-linejoin:round}
.pz-zone-b42 .pz-zone-label{fill:#d9ff66}
.pz-route-line{fill:none;stroke:#c8f751;stroke-width:2.6;stroke-dasharray:7 5;stroke-linecap:round;stroke-linejoin:round}
.pz-route-stop-badge circle{fill:#c8f751;stroke:#0a0b0f;stroke-width:1.5}
.pz-route-stop-badge text{fill:#0a0b0f;font-family:var(--mono);font-size:9px;font-weight:900}
.pz-pin{cursor:pointer;transition:opacity .12s ease}
.pz-pin.is-hidden{display:none}
.pz-pin-halo{fill:transparent;stroke:transparent;stroke-width:2}
.pz-pin.is-b42 .pz-pin-halo{stroke:#c8f751;stroke-opacity:.75}
.pz-pin.is-selected .pz-pin-halo{fill:rgba(255,255,255,.22);stroke:#ffffff;stroke-width:2.4}
.pz-pin-dot{stroke:#0a0b0f;stroke-width:1.6}
.pz-cat-safehouse .pz-pin-dot{fill:#4cd97b}.pz-cat-guns .pz-pin-dot{fill:#ff5a5f}
.pz-cat-books .pz-pin-dot{fill:#4aa8ff}.pz-cat-medical .pz-pin-dot{fill:#f472b6}
.pz-cat-tools .pz-pin-dot{fill:#ff9f43}.pz-cat-farming .pz-pin-dot{fill:#c8f751}
.pz-map-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--muted);align-items:center}
.pz-map-legend span{display:inline-flex;align-items:center;gap:5px}
.pz-coord-strip{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;padding:9px 12px;border:1px solid var(--border);border-radius:9px;background:var(--surface-2);font-size:13px}
.pz-attr-row,.pz-btn-group,.pz-presets,.pz-card-actions,.fgo-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.pz-detail-copy p{margin:0 0 8px}
.pz-detail-copy p:last-child{margin-bottom:0}
.pz-cmd-box{display:grid;gap:4px;padding:10px 12px;border:1px dashed var(--border-strong);border-radius:10px;background:var(--surface-2)}
.pz-cmd-box code{font-size:13px;color:var(--fg);overflow-wrap:anywhere}
.pz-status,.fgo-status{margin:0;min-height:18px;color:var(--link);font-weight:600}
.pz-route-list{list-style:none;margin:0;padding:0;display:grid;gap:6px;max-height:240px;overflow:auto}
.pz-route-item{display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid var(--border);border-radius:9px;background:var(--surface-2)}
.pz-route-item-main{flex:1;min-width:0;border:0;background:transparent;text-align:left;cursor:pointer;display:grid;gap:2px;padding:2px 4px;color:var(--fg)}
.pz-route-item-main strong{font-size:13px;overflow-wrap:anywhere}
.pz-route-rm{min-height:28px;padding:2px 9px}
.pz-route-empty{padding:8px 0}
.pz-list-section{display:grid;gap:14px}
.pz-loc-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.pz-loc-card{display:grid;gap:8px;padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--surface);min-width:0;align-content:start}
.pz-loc-card.is-selected{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 8%,var(--surface))}
.pz-loc-card h3{margin:0;font-size:1rem;line-height:1.3}
.pz-loc-card p{margin:0}
.pz-dens-low{background:#14301f;color:#86efac;border-color:#22543d}
.pz-dens-med{background:#3a2e12;color:#fde047;border-color:#713f12}
.pz-dens-high{background:#3d1f14;color:#fdba74;border-color:#7c2d12}
.pz-dens-ext{background:#3b1219;color:#fda4af;border-color:#881337}
.fgo-presets{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px;border:1px solid var(--border);border-radius:var(--radius);background:var(--surface)}
.fgo-preset-label{font-size:13px;font-weight:700;color:var(--muted);margin-right:4px}
.fgo-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.fgo-grid{display:grid;grid-template-columns:minmax(0,1.45fr) minmax(290px,.85fr);gap:18px;align-items:start}
.fgo-main,.fgo-side{display:grid;gap:16px;min-width:0}
.fgo-sticky{position:sticky;top:76px}
.fgo-queue-list{display:grid;gap:12px}
.fgo-q-item{display:grid;gap:10px;padding:14px;border:1px solid var(--border);border-radius:12px;background:var(--surface-2)}
.fgo-q-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}
.fgo-q-head h3{margin:0;font-size:1.05rem}
.fgo-q-controls{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px}
.fgo-range-pair{display:grid;gap:4px}
.fgo-pair-inputs{display:flex;align-items:center;gap:4px}
.fgo-mini-sel{min-height:34px;padding:4px 6px;font-size:13px}
.fgo-catalog{display:grid;gap:8px;max-height:420px;overflow:auto;padding-right:2px}
.fgo-cat-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 10px;border:1px solid var(--border);border-radius:10px;background:var(--surface-2)}
.fgo-cat-row>div{display:grid;gap:2px;min-width:0}
.fgo-cat-row strong{font-size:13px;overflow-wrap:anywhere}
.fgo-mat-table{min-width:660px}
.fgo-inv-input{width:84px;min-height:34px;padding:4px 8px;font-size:13px}
.fgo-def-miss{color:#ff8a8e;font-weight:800}
.fgo-def-ok{color:#4cd97b;font-weight:800}
.fgo-row-done{opacity:.65}
.fgo-rar-bronze{background:#342217;color:#f5cba7;border-color:#6e472b}
.fgo-rar-silver{background:#232833;color:#d6dce8;border-color:#4b5568}
.fgo-rar-gold{background:#3a2e12;color:#fde047;border-color:#785c1b}
@media(prefers-color-scheme:light){
  .pz-dens-low{background:#dcfce7;color:#14532d;border-color:#86efac}
  .pz-dens-med{background:#fef9c3;color:#713f12;border-color:#fde047}
  .pz-dens-high{background:#ffedd5;color:#7c2d12;border-color:#fdba74}
  .pz-dens-ext{background:#ffe4e6;color:#881337;border-color:#fda4af}
  .fgo-def-miss{color:#b91c1c}
  .fgo-def-ok{color:#15803d}
  .fgo-rar-bronze{background:#f8ede3;color:#6e3a16;border-color:#d8b89a}
  .fgo-rar-silver{background:#eef1f6;color:#334155;border-color:#cbd5e1}
  .fgo-rar-gold{background:#fef9c3;color:#713f12;border-color:#facc15}
}
@media(max-width:960px){
  .pz-filter-row{grid-template-columns:repeat(2,minmax(0,1fr))}
  .pz-workbench-grid,.fgo-grid{grid-template-columns:1fr}
  .fgo-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .fgo-sticky{position:static}
  .fgo-q-controls{grid-template-columns:repeat(2,minmax(0,1fr))}
}
@media(max-width:560px){
  .pz-filter-row,.fgo-kpis,.fgo-q-controls{grid-template-columns:1fr}
  .pz-map-card,.pz-card,.fgo-card{padding:14px}
}
@media(prefers-reduced-motion:reduce){
  *,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}
}
`;
}
