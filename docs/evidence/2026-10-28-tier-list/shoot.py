from playwright.sync_api import sync_playwright
import json, pathlib

OUT = pathlib.Path("/tmp/tl-shots-20261028")
TARGETS = [
    ("genshin", "https://tier-list.org/tier-list/genshin-impact"),
    ("typed-301", "https://tier-list.org/tier-list/valorant-tier-list"),
    ("order-missing", "https://tier-list.org/order/success?session_id=cs_nope"),
]
VIEWS = [("desktop", 1440, 900), ("mobile", 390, 844)]
report = []
with sync_playwright() as p:
    browser = p.chromium.launch()
    for name, url in TARGETS:
        for label, w, h in VIEWS:
            ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=1)
            page = ctx.new_page()
            errors = []
            page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
            page.on("pageerror", lambda e: errors.append(str(e)))
            resp = page.goto(url, wait_until="domcontentloaded", timeout=45000)
            page.wait_for_timeout(1200)
            metrics = page.evaluate("""() => ({
              scrollWidth: document.documentElement.scrollWidth,
              clientWidth: document.documentElement.clientWidth,
              h1: document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : null,
              robots: (document.querySelector('meta[name=robots]')||{}).content || null,
              lead: (document.querySelector('.lede')||{}).textContent || null,
            })""")
            path = OUT / f"{name}-{label}.png"
            page.screenshot(path=str(path), full_page=False)
            report.append({"page": name, "url": page.url, "view": label, "status": resp.status if resp else None,
                           "viewport": f"{w}x{h}", **metrics, "console_errors": errors[:5], "shot": str(path)})
            ctx.close()
    browser.close()
print(json.dumps(report, ensure_ascii=False, indent=1))
