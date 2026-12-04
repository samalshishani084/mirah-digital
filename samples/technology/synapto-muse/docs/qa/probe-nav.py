"""Verify the mobile nav fix on the redesigned Synapto page (390x844).

Loads the local render, checks the hamburger is visible, opens it, verifies
the menu + aria state, closes with Escape, verifies focus returns.
Usage: probe-nav.py <url> <out_prefix>
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

URL, PREFIX = sys.argv[1], sys.argv[2]
_proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
proxy = {"server": _proxy, "bypass": "localhost,127.0.0.1"} if _proxy else None

with sync_playwright() as p:
    browser = p.chromium.launch(proxy=proxy)
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844},
        device_scale_factor=2,
        is_mobile=True,
        has_touch=True,
        ignore_https_errors=True,
    )
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(2000)
    r = {}
    r["toggleVisible"] = page.locator("#navToggle").is_visible()
    r["toggleBox"] = page.locator("#navToggle").bounding_box()
    r["ariaExpandedBefore"] = page.locator("#navToggle").get_attribute("aria-expanded")
    r["navVisibleBefore"] = page.locator("#sectionNav").is_visible()
    page.locator("#navToggle").tap()
    page.wait_for_timeout(500)
    r["ariaExpandedAfterTap"] = page.locator("#navToggle").get_attribute("aria-expanded")
    r["navVisibleAfterTap"] = page.locator("#sectionNav").is_visible()
    r["menuLinks"] = page.locator("#sectionNav a").all_inner_texts()
    page.screenshot(path=f"{PREFIX}-menu-open.png")
    page.keyboard.press("Escape")
    page.wait_for_timeout(400)
    r["navVisibleAfterEscape"] = page.locator("#sectionNav").is_visible()
    r["focusAfterEscape"] = page.evaluate("document.activeElement && document.activeElement.id")
    # Full re-probe measurements
    m = page.evaluate(
        "({innerWidth: window.innerWidth, scrollWidth: document.documentElement.scrollWidth})"
    )
    r.update(m)
    r["horizontalOverflow"] = m["scrollWidth"] > m["innerWidth"]
    page.screenshot(path=f"{PREFIX}-hero.png")
    page.screenshot(path=f"{PREFIX}-full.png", full_page=True)
    with open(f"{PREFIX}-nav-check.json", "w") as f:
        json.dump(r, f, indent=2)
    print(json.dumps(r, indent=2))
    browser.close()
