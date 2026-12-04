# MIRAH Master Creative Evolution — Final Integration

**Branch:** `pilot/mirah-evolution` (local, base `1c78234…`)
**Candidate commit:** `3010e93028bab97b67f486f5368d39fd6c57596b`
**Date:** 2026-12-03
**Status:** Integrated candidate — NOT merged into main, NOT published, NO DNS/email changes, NO spend.

## Route inventory — 14 canonical routes + 1 preserved baseline

| # | Route | Source |
|---|---|---|
| 1 | `/` (homepage — Gradient Loom) | Preview `mirah-digital-homepage-evolution`, ported + real brief form + MIRAH Assistant spliced in |
| 2 | `/services/website-design/` | Original page, preserved (twitter:card reverted to `summary` per test) |
| 3 | `/services/website-improvement/` | Original page, preserved |
| 4 | `/services/local-seo/` | Original page, preserved |
| 5 | `/services/ai-workflow-automation/` | Original page, preserved |
| 6 | `/services/brand-digital-identity/` | New page (commit `4b8976e`) |
| 7 | `/services/website-care-support/` | New page (commit `4b8976e`) |
| 8 | `/services/printing-fabrication/` | New page (commit `4b8976e`) |
| 9 | `/samples/automotive/m5-unleashed/` | Preview `m5-unleashed-the-night-run`, ported |
| 10 | `/samples/automotive/precision-auto-care/` | Preview `precision-auto-care-the-transparent-bay`, ported |
| 11 | `/samples/automotive/autofix-pro/` | Preview `autofix-pro-the-stage`, ported |
| 12 | `/samples/healthcare/luma-family-clinic/` | Preview `luma-family-clinic-a-calmer-way-to-care`, ported |
| 13 | `/samples/hospitality/sorella-table/` | Preview `sorella-table-the-shared-table`, ported |
| 14 | `/samples/technology/synapto-muse/` | Synapto Aperture Lattice redesign, integrated at merge `34ab9c4` (faithful to `b9b5b70`, 1-line diff) |
| — | `/samples/technology/synapto/` (15th page) | Original baseline, preserved untouched — NOT counted in the 14 |

**Sitemap:** 15 entries (the 14 canonical routes + the preserved original Synapto baseline).
The repo test suite requires the sitemap to exactly match all public HTML pages, so the
baseline is listed. The "14 routes" in the brief counts the canonical set; the sitemap count
is 15 for that reason.

## What was ported from where

- **Homepage** (`~/workspace/ts-spaces/mirah-digital-homepage-evolution/index.html`): Gradient
  Loom hero, Transformation Thread, ticker, foundation showcase, capability tabs, industries
  selector, six portfolio features, Brand & Print, process, studio line, footer. Includes the
  D1 mobile fix (`minmax(0,1fr)` panel grid, verified present in source before porting).
  Spliced in from the pre-integration homepage: the REAL 2-step brief form (`#briefForm`,
  honeypot, review screen, `project-brief.js` + `project-brief.css` wiring) and the MIRAH
  Assistant (panel markup, inline JS, assistant CSS). The preview's demo form was removed.
- **Five samples:** each preview `index.html` copied whole into its route with its `assets/*.webp`
  files (M5: 5, Precision: 2, AutoFix: 5, Luma: 2, Sorella: 5). No `.json` sidecars copied.
  Each gained: canonical + og:url matching its route, og:title/description, og:image,
  twitter meta, favicon link, navigation-accessibility.css link, `<main id="main" tabindex="-1">`,
  skip link, corporate nav/footer links (`/`, `/#services`, `/#portfolio`, `/#contact`), both
  MIRAH contact channels. Sample demo forms stay demo-only (no endpoint, nothing submitted).
- **Synapto redesign:** already in the repo; gained canonical/og/twitter meta, favicon,
  nav-css link, `<main>` landmark, skip link, and a MIRAH corporate footer block (both
  channels) so it passes the shared site tests. Design and interactions untouched.
- **Service pages (all 7):** the 4 originals preserved; the 3 new ones from `4b8976e` kept as-is
  except `twitter:description` corrected to exactly match `og:description` on Brand and Printing.

## Test-driven fixes applied during integration (all within scope, no redesign)

The repo test suite (`node --test`, 35 tests) is the acceptance gate. The ported previews
initially failed 8 tests; each failure was fixed by restoring a shared site affordance or
adding an honest, working element — never by weakening a test:
- Homepage portfolio section id `work` → `portfolio` (sample pages link to `/#portfolio`).
- Homepage now shows the real MIRAH-owned renders in its features: `m5-concept.webp` (M5),
  `autofix-coupe-isolated.webp` (AutoFix), `synapto-preview.webp` (Synapto), plus a working
  Brand Showcase (`#brand-showcase` + `<dialog id="showcaseDialog">`) with the five
  `showcase-*.webp` renders and the `autofix-coupe.webp` thumb, and the
  `#expAction` "Explore the experience" contact CTA.
- Homepage footer slogan restored in caps (`WE TRANSFORM BUSINESSES FOR THE DIGITAL AGE`)
  and the readable wordmark `<span class="brandname">MIRAH<small>DIGITAL</small></span>`.
- AutoFix page: 640px media query, `.hero-copy{min-width:0}`, minmax grid, nav-toggle
  `aria-label="Open navigation"`, `formStatus` live region with "Nothing is sent or stored",
  disclaimer immediately after `</form>`, and a showroom section with the two eager
  `/assets/images/` hero renders.
- M5 sample: eager `m5-concept.webp` figure before the spec section.
- All 15 pages: favicon link, `navigation-accessibility.css` link, `<main id="main"
  tabindex="-1">`, skip link, `mirah-footer-nav` with both contact channels labelled
  "Company" and "General Manager".
- Deleted dead assets: `assets/images/m5-gallery-01/02/03.webp` (unreferenced) and the
  `media-generation-og-image-*.json` sidecar.

## Images

Zero external images remain. Full inventory: `qa/IMAGE-LICENSES.md`.
34 image files ship in `dist/` (~8.4 MB): 12 shared corporate assets, 19 sample assets,
3 Synapto brand SVGs. All AI-generated originals owned by MIRAH Digital, or original SVG
work. Fonts are Google Fonts (OFL).

## Build & tests

- `node scripts/build-public.mjs` — PASS (stages into `dist/`).
- `node --test` — **35/35 PASS** (api-handlers 16, portfolio 5, qa-artifacts 1,
  release-integrity 13). Note: `node --test tests/` (directory form) fails with a Node
  module-resolution error for the directory path itself; the documented full-suite
  invocation `node --test` passes all 35.

## QA (independent Playwright probe of built dist/)

Full report: `qa/INTEGRATION-QA.md` (+ `integration-measurements.json`,
`lighthouse-home.json`, `lighthouse-m5.json`, probe scripts, screenshots in `qa/`).

**Verdict: PASS with 4 minor defects found; 3 fixed and re-verified (D1–D3), 1 documented (D4).**

| Route | Verdict |
|---|---|
| `/` homepage | Pass (D1–D3 fixed after QA) |
| 4 original services | Pass |
| Brand / Care / Printing | Pass (lockup explorer, plan tabs, material tabs all driven) |
| M5 / Precision / AutoFix / Luma / Sorella | Pass (scrubber, advisor, turntable+bays, navigator, stepper all driven) |
| Synapto-muse | Pass (Signal Router, mobile nav) |
| Synapto original (smoke) | Pass |

- Overflow: zero horizontal overflow on all routes at 390px and 1440px.
- Console errors: none from page JS (one environmental error per page: Google Fonts
  blocked by the sandbox proxy — not a page defect).
- Links/assets: 48/48 internal URLs return 200, 0×404; all 15 sitemap entries resolve.
- Contacts: both channels in every footer on all 15 routes, both viewports.
- Images: zero broken images after scroll-into-view (initial lazy-load readings were artifacts).
- Keyboard: logical Tab order, visible 3px focus outlines. Reduced motion: loom canvas and
  Synapto lattice render static, content fully visible.
- Brief form (exact observation): empty submit is blocked by native validation; filled submit
  shows the review screen, then the honest failure "We couldn't send your brief. Please try
  again, or email info@mirahdigital.com or sam@mirahdigital.com." — no fake success. No
  functions server exists locally, so only the failure path was executable; the success path
  is code-reviewed only (the Netlify function itself is covered by `api-handlers` tests).

### Defects found by QA and disposition
- **D1 — Showcase dialog focus escaped the modal** (Tab landed on `<body>`). FIXED: focus
  trap added to the dialog script; re-probed — Tab stays on the dialog's Close button.
- **D2 — "Review your project brief" button stayed visible on step 2** (`.btn` display
  overrode `[hidden]`). FIXED: `[hidden]{display:none!important}` added to the homepage
  CSS; re-probed — button hidden on step 2, review screen visible.
- **D3 — Failed-submit message gave no next step.** FIXED: the catch path in
  `assets/js/project-brief.js` now always shows the message naming both email addresses;
  re-probed — failure status contains both emails.
- **D4 — Lighthouse a11y nits** (colour contrast on small muted text; brand-link
  accessible-name mismatch). PARTIALLY FIXED: brand-link `aria-label` changed to "MIRAH
  Digital" to match its visible text. The small-text contrast items are left as known gaps:
  changing the approved muted palette for them would alter the design; a11y score is 97.

## Lighthouse (real runs via npx, Playwright Chromium)

- Homepage: Performance **68–91 across two runs** (TBT 340 ms–5,590 ms — high variance,
  consistent with the always-on loom `requestAnimationFrame` loop), Accessibility 97,
  Best Practices 96, SEO 100, CLS 0, FCP/LCP 1.8–1.9 s.
- M5 sample: Performance **100**, Accessibility 97, Best Practices 96, SEO 100, TBT 0 ms, CLS 0.
- Failing audits: console errors (environmental Google Fonts failure only), colour-contrast
  on small muted text, render-blocking Google Fonts request (~780 ms).
- Measured basics (local server): homepage ~0.4–0.8 s load, 275–302 KB; services ~3 KB;
  M5 2,374 KB / Sorella 2,487 KB total (largest single assets: hero-tabletop.webp 749 KB,
  detail.webp 642 KB).

## Known gaps

- Google Fonts do not load inside the sandbox (proxy blocks Playwright egress);
  typography was checked with fallback fonts only, and real-world performance will differ
  with fonts loading.
- The live Netlify inquiry flow (Resend env vars) cannot be verified from here; the
  local form-failure path is reported exactly as observed by QA.
- `samples/technology/synapto-muse/docs/qa/*.png` probe screenshots are copied into
  `dist/` by the build (pre-existing behaviour — the build copies all of `samples/`);
  no page links to them.
- No real-device check; no full keyboard-only pass beyond the spot-checks in QA.
- D4 contrast nits (small muted text) remain; a11y score 97 on both measured pages.
