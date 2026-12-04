# Mobile probe — 390 × 844 CSS viewport (Playwright, CDP/Chromium)

**Tool:** Playwright + Chromium headless shell, explicit viewport 390×844,
DPR 2, mobile + touch. Script: `probe.py` (in this folder).
**Date:** 2026-12-03 ~20:21 EST.

## Live access failed — local render used (as authorised)

Local Chromium could not reach the live site: `ERR_TUNNEL_CONNECTION_FAILED`
in two proxy configurations (the sandbox egress proxy rejects Chromium's
CONNECT). `curl` and the text-fetch browser reach the site fine, so this is a
local-Chromium egress limitation, not a site outage.
Per the brief, the verified original commit was rendered locally instead:
`before-mobile-*` renders `samples/technology/synapto/index.html` at commit
`1c78234…` (SHA-256 verified identical to the downloaded baseline file).
The redesign was rendered from the same local server. **Label: local renders,
not live-site captures.** Webfonts may have fallen back to system serifs in
the local renders (Google Fonts unreachable from local Chromium); layout and
overflow measurements are unaffected.

## Results

| | Before (verified commit, local) | After (redesign, local) |
|---|---|---|
| innerWidth / innerHeight | 390 / 844 | 390 / 844 |
| document scrollWidth | 390 | 390 |
| document scrollHeight | 4289 | 12168 |
| Horizontal overflow | **none** | **none** |
| Overflowing elements | none | none |
| Hero heading | "Intelligence, connected." | "Intelligence, focused." |
| Hamburger at 390px | yes (`.menu-toggle`), desktop nav hidden | **NO — nav hidden ≤760px with no replacement (QA finding, fix requested)** |
| Canvas present | yes | yes |
| Signal Router present | no (expected) | yes |

## Visual reading of the hero screenshots

- **Before:** genuinely competent at 390px — single column, readable headline,
  hamburger top-right, constellation nodes in a 2-column grid, detail card
  below. The brief's "mobile telemetry layout problems" claim is **not
  reproduced** at 390px in this render; the old page's mobile hero works.
  Minor: the "SYNAPTO / SPATIAL INTELLIGENCE CORE — INTERACTIVE
  CONSTELLATION" label wraps awkwardly.
- **After:** the lattice hero is the strongest screen in the set — Fraunces
  headline, vermilion "focused.", chartreuse FICTIONAL CONCEPT tag, vermilion
  "TRY THE SIGNAL ROUTER" CTA, all readable with no clipping. The missing
  mobile nav is the one material defect found in this probe.

## Files

- `before-mobile-hero.png` / `before-mobile-full.png` (+ measurements JSON)
- `after-mobile-hero.png` / `after-mobile-full.png` (+ measurements JSON)
- `probe.py` — the probe used for both renders
