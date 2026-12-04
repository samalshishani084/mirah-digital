"""MIRAH-PILOT-SYNAPTO-01 mobile probe (Playwright, explicit 390x844 CSS viewport).

Usage: probe.py <url> <out_prefix>
Writes <prefix>-hero.png, <prefix>-full.png, <prefix>-measurements.json
"""
import json
import os
import sys
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

URL, PREFIX = sys.argv[1], sys.argv[2]

# Egress proxy comes from the environment (never hard-coded here).
_proxy = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
_proxy_cfg = None
if _proxy:
    # Pass the proxy URL verbatim (credentials included) — Chromium sends
    # Proxy-Authorization for CONNECT from the URL itself.
    _proxy_cfg = {"server": _proxy, "bypass": "localhost,127.0.0.1"}

with sync_playwright() as p:
    browser = p.chromium.launch(proxy=_proxy_cfg)
    ctx = browser.new_context(
        viewport={"width": 390, "height": 844},
        device_scale_factor=2,
        is_mobile=True,
        has_touch=True,
        ignore_https_errors=True,  # egress proxy does TLS interception
    )
    page = ctx.new_page()
    page.goto(URL, wait_until="networkidle", timeout=60000)
    page.wait_for_timeout(3000)  # fonts, canvas, JS settle
    m = page.evaluate(
        """() => ({
            url: location.href,
            innerWidth: window.innerWidth,
            innerHeight: window.innerHeight,
            devicePixelRatio: window.devicePixelRatio,
            scrollWidth: document.documentElement.scrollWidth,
            scrollHeight: document.documentElement.scrollHeight,
            clientWidth: document.documentElement.clientWidth,
            bodyScrollWidth: document.body ? document.body.scrollWidth : null,
            title: document.title,
            heroHeading: (document.querySelector('h1') || {}).innerText || null,
            hasHamburger: !!document.querySelector('.menu-toggle, button[aria-label*="avigation" i]'),
            desktopNavDisplay: (() => { const n = document.querySelector('nav.links'); return n ? getComputedStyle(n).display : null; })(),
            canvasPresent: !!document.querySelector('canvas'),
            routerPresent: !!document.querySelector('#router'),
            overflowX: [...document.querySelectorAll('*')].filter(el => el.getBoundingClientRect().right > 391).slice(0, 5).map(el => el.tagName + '.' + (el.className && el.className.baseVal === undefined ? String(el.className).split(' ')[0] : '')),
        })"""
    )
    m["horizontalOverflow"] = m["scrollWidth"] > m["innerWidth"]
    page.screenshot(path=f"{PREFIX}-hero.png")
    page.screenshot(path=f"{PREFIX}-full.png", full_page=True)
    with open(f"{PREFIX}-measurements.json", "w") as f:
        json.dump(m, f, indent=2)
    print(json.dumps(m, indent=2))
    browser.close()
