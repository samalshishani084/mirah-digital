# INTEGRATION QA — MIRAH Digital built site (dist/, branch `pilot/mirah-evolution`)

**Verdict: PASS with 4 minor defects.** All 14 canonical routes + the preserved original Synapto smoke check load, render, and drive their signature interactions at both 390×844 mobile (DPR 2, touch) and 1440×900 desktop. No horizontal overflow anywhere, no page JS errors, no 404s, no broken images after normal scrolling, both contact channels in every footer. The defects are small: a dialog focus escape, a redundant button on the brief form's review step, a bare failure message, and Lighthouse colour-contrast flags.

## Method & environment

- Rebuilt from source first: `node scripts/build-public.mjs` on branch `pilot/mirah-evolution`, then served `dist/` at `http://127.0.0.1:8133` (`python3 -m http.server 8133`).
- Playwright Chromium headless (`/tmp/pw-venv`, later rebuilt as `/tmp/pw2` after a VM restart wiped `/tmp`; browser binaries in `~/.cache/ms-playwright` survived). Probes: `probe_integration.py`, `probe_followup_integration.py`.
- **Environmental note:** local Chromium cannot reach the live internet (proxy blocks egress), so every Google Fonts request fails with `net::ERR_TUNNEL_CONNECTION_FAILED` — exactly one console error per page on every route. That is environmental, not a page defect. Typography was checked with fallback fonts and renders cleanly (see screenshots). Lighthouse numbers below are therefore measured with fonts failing; the render-blocking Fonts request is still called out separately.
- No repo files were edited. QA only.

## Per-route verdicts

| # | Route | Mobile 390 | Desktop 1440 | Interaction driven | Verdict |
|---|-------|-----------|--------------|--------------------|---------|
| 1 | `/` (Gradient Loom) | No overflow, 0 JS errors | No overflow, 0 JS errors | Nav, M tap, thread drag, tab 2, showcase dialog | **PASS** (D1, D2, D3) |
| 2 | `/services/website-design/` | No overflow | No overflow | Renders, footer contacts | **PASS** |
| 3 | `/services/website-improvement/` | No overflow | No overflow | Renders, footer contacts | **PASS** |
| 4 | `/services/local-seo/` | No overflow | No overflow | Renders, footer contacts | **PASS** |
| 5 | `/services/ai-workflow-automation/` | No overflow | No overflow | Renders, footer contacts | **PASS** |
| 6 | `/services/brand-digital-identity/` | No overflow | No overflow | Lockup explorer + magenta swatch | **PASS** |
| 7 | `/services/website-care-support/` | No overflow | No overflow | Standard plan tab | **PASS** |
| 8 | `/services/printing-fabrication/` | No overflow | No overflow | Vinyl material tab | **PASS** |
| 9 | `/samples/automotive/m5-unleashed/` | No overflow | No overflow | Phase button + arrow-key scrub | **PASS** (D4) |
| 10 | `/samples/automotive/precision-auto-care/` | No overflow | No overflow | "Noise" symptom → estimate | **PASS** |
| 11 | `/samples/automotive/autofix-pro/` | No overflow | No overflow | Turntable rotate + Brakes bay | **PASS** |
| 12 | `/samples/healthcare/luma-family-clinic/` | No overflow | No overflow | Navigator 3/3 → visit plan | **PASS** |
| 13 | `/samples/hospitality/sorella-table/` | No overflow | No overflow | Stepper 4→6 + hero pan | **PASS** |
| 14 | `/samples/technology/synapto-muse/` | No overflow | No overflow | Signal Router + mobile nav | **PASS** |
| 15 | `/samples/technology/synapto/` (original, smoke only) | No overflow | No overflow | Loads, no errors | **PASS** |

"0 JS errors" = no `pageerror` and no console error other than the environmental Google Fonts failure.

## Interaction results (observed, not assumed)

- **Homepage mobile:** burger opens menu (`#mobileMenu` visible, `aria-expanded=true`); tap on `#loomM` registers without error (the braid is JS-only — `braidUntil = now + 2000` — so there is no DOM state change to assert; the loom canvas animates); thread drag on `#loomCanvas` completes without error.
- **Homepage desktop:** capability tab 2 switches (`aria-selected=true`, panel 2 visible, "Found by the people nearby…"); brand showcase dialog opens on the Technology thumb (img `/assets/images/showcase-technology.webp`, caption "Technology — product and identity branding") and closes on Escape.
- **M5:** phase button "03 Exit" → phase `EXIT`, `03 / 04`, telemetry 176 km/h, gear 5, 0.74 G, button `aria-pressed=true`. ArrowRight on the `#lineTrack` slider → `DETAIL`, `04 / 04`, 000 km/h, gear —; ArrowLeft → back to `EXIT` 176 km/h. Works on mobile and desktop. (First probe attempt clicked `[data-phase="2"]`, which is a `<figure>` covered by the `.drive-bottom` overlay — the figures are not controls; the real controls are the `[data-goto]` buttons. Probe error, not a page defect.)
- **Precision:** "noise" symptom → 4 estimate rows, total `$281.00`, empty state hidden (both viewports). Pin 1 click: readout already showed PIN 01 (default selection), no change — expected.
- **AutoFix:** rotate → `VIEW 2 / 4 — THREE-QUARTER`; Brakes bay → side `02 — BRAKES`, form value `brakes`. All 7 showroom images load (`ok: true`), including both showroom images. Mobile menu opens (`aria-expanded=true`).
- **Luma:** navigator 3/3 (checkup / child / this week) → `3 OF 3 ANSWERED`, plan "Your visit plan for your child", "A routine check-up visit.", plan visible (both viewports).
- **Sorella:** stepper 4→6 → `≈ $47 per guest`, total `$284`. Mid-scroll hero pan confirmed (track transform `translateX(-1579px)` mobile / `(-1008px)` desktop). `#heroProgress` has no text content — appears to be a visual bar by design.
- **Brand page:** typing "Alshishani Bakery" updates all 3 lockup marks; magenta swatch (`#df39a7`) changes lockup mark colour `rgb(16,22,45)` → `rgb(223,57,167)`, `aria-pressed=true` (both viewports).
- **Care page:** Standard tab → panel "Standard — keep it current.", 4 items, `aria-pressed=true` (both viewports).
- **Printing page:** Vinyl tab → stage "OPEN · 9–6 / Window vinyl · bold at a distance", detail "Vinyl & signage…", `aria-pressed=true` (both viewports).
- **Synapto-muse desktop:** pick signal 1 → Route → state `IDLE` → `ROUTED`, readout "A system flags an anomaly". (Reading `#routeCaption`/`#routeProgress` via `inner_text` errors because they are SVG nodes — probe limitation, not a page defect.)
- **Synapto-muse mobile:** nav toggle opens the full 5-link menu (MANIFESTO / CAPABILITIES / SIGNAL ROUTER / IDENTITY / PRINT, plus Home / Portfolio / Contact), `aria-expanded=true`; Escape closes it (`aria-expanded=false`). Screenshot confirms the open menu visually.
- **Original services (4):** each renders its H1 and footer with both contact channels; no errors, no overflow.

## Homepage brief form — the important observation

The form POSTs to `/api/contact`; there is no functions server locally, so the fetch fails. The page handles it **honestly — no fake success**:

- **Empty submit:** blocked. Stays on `STEP 1 OF 2`, review screen never appears, native validation focuses the first invalid field (`#name`). `#formStatus` stays empty — the only cue is the native browser validation bubble/focus ring (the bubble itself does not render in headless screenshots, but `reportValidity()` firing and focus moving to `#name` were observed). No inline error text is set for the empty case.
- **Filled submit (test data: QA Test Person / qa-test@example.com / QA Test Bakery / "New website"):** review step appears (`STEP 2 OF 2`, summary "Business: QA Test Bakery | Contact: QA Test Person · qa-test@example.com | Goals and service details: QA probe…"). On Confirm, the status shows **"Your enquiry could not be sent right now."** in a red error box (`#formStatus.error`), the review screen stays open, the button reverts to "Confirm & send enquiry", and no success message appears. No page errors. No real enquiry was submitted anywhere.
- Code check (`assets/js/project-brief.js`): on `!response.ok` it throws `result.error || "Your enquiry could not be sent right now."`, and the catch sets that as the status text. The friendlier fallback ("…or email info@mirahdigital.com or sam@mirahdigital.com") only appears when `error.message` is empty, which never happens on this path — see defect D3.

## Link / asset check

- Crawl of every internal `href`/`src` across all `dist/` HTML: **48 unique internal URLs, 48 × 200, 0 × 404.** Sitemap: all 15 `<loc>` entries resolve 200 locally.
- **Images:** an initial at-load check flagged several `loading="lazy"` images as not-yet-loaded (below-fold images before scrolling). After a normal scroll-into-view pass, **zero broken images on all 15 routes** — verified directly for the six homepage showcase images (all `complete`, `naturalWidth` 1000/1200) and by full-page scroll for the rest (M5 `cockpit.webp`, Luma `hands-card.webp`, Sorella dish images all load). Files exist in `dist/` and return 200. The first reading was a measurement artifact, not a defect.
- **External references:** no Unsplash/Pexels/hotlinked photos remain in `dist/` (the 8 flagged in the handover are resolved — all imagery is local). Only external hosts are Google Fonts and canonical `mirahdigital.com` links.
- **Footer contacts:** `+1 (973) 370-4413` / `info@mirahdigital.com` **and** `+1 (973) 330-7727` / `sam@mirahdigital.com` present in the body text of **every route, both viewports** (15/15).

## Lighthouse (real runs)

Ran via `npx lighthouse` with `CHROME_PATH` pointed at Playwright's Chromium (`--headless=new --no-sandbox`). Two homepage runs, one M5 run. Full JSON saved alongside this report.

| Page | Performance | Accessibility | Best practices | SEO | FCP / LCP | TBT | CLS |
|------|------------|---------------|----------------|-----|-----------|-----|-----|
| `/` (run 1) | 68 | 97 | 96 | 100 | 1.9 s / 1.9 s | 5,590 ms | 0 |
| `/` (run 2) | 91 | 97 | 96 | 100 | 1.8 s / 1.8 s | 340 ms | 0 |
| M5 (run 1) | 100 | 97 | 96 | 100 | 1.5 s / 1.5 s | 0 ms | 0 |

- Homepage performance varies run to run (68–91, TBT 340 ms–5,590 ms); the main-thread work is dominated by "Other" + Rendering, consistent with the always-on loom `requestAnimationFrame` loop. Worth a look, not a blocker.
- Failing audits on both pages: `errors-in-console` (the environmental Google Fonts failure only), `color-contrast` (small muted text — homepage: header "DIGITAL" small, "EXPLORE" cue, swatch labels; M5: unselected phase buttons, kicker paragraphs), `label-content-name-mismatch` (brand link `aria-label` doesn't match visible text "MIRAH DIGITAL" / "M5 UNLEASHED"), and render-blocking requests — Google Fonts CSS flagged with 780 ms wasted (environmental here since the request fails, but the request is render-blocking by design) plus `navigation-accessibility.css` (~152 ms).

## Measured basics (local server; not production timings)

| Route | Load (mobile / desktop) | Total transferred | Requests | Largest asset |
|-------|------------------------|-------------------|----------|---------------|
| `/` | 0.77 s / 0.39 s | 302 KB / 275 KB | 8 / 7 | showcase-automotive.webp 119 KB |
| Services (each of 7) | ~0.1 s | 3 KB | 2–3 | navigation-accessibility.css 3 KB |
| M5 | 0.17 s / 0.13 s | 2,374 KB | 8 | detail.webp 642 KB |
| Precision | 0.18 s / 0.13 s | 769 KB | 4 | technician-tablet.webp 397 KB |
| AutoFix | 0.17 s / 0.21 s | 1,329 KB | 9–10 | workshop-night.webp 346 KB |
| Luma | 0.28 s / 0.21 s | 816 KB | 4 | waiting-room.webp 580 KB |
| Sorella | 0.38 s / 0.41 s | 2,487 KB | 5–7 | hero-tabletop.webp 749 KB |
| Synapto-muse | 0.17 s / 0.23 s | 3 KB | 2–3 | navigation-accessibility.css 3 KB |
| Synapto (orig) | 0.18 s / 0.23 s | 88 KB | 4–5 | showcase-technology.webp 59 KB |

Note: M5 (2.4 MB) and Sorella (2.5 MB) are image-heavy; the single largest files are 749 KB / 642 KB webp. Load times are local-server only.

## Accessibility spot-checks

- **Keyboard (homepage desktop):** Tab order is logical — skip link → brand → Services / Work / Process / Contact → CTAs → `#loomM` → tabs. Every stop shows a visible 3 px solid focus outline. No traps in the main flow.
- **Reduced motion:** homepage loom canvas is pixel-identical 2.5 s apart under `prefers-reduced-motion: reduce` (JS draws a single static frame; CSS `@media (prefers-reduced-motion: reduce)` disables ticker, reveal, gradient and thread animations). Synapto-muse lattice is also static. Content fully visible in both cases.
- **Dialog focus — see defect D1.**

## Defects

### D1 — Minor — Showcase dialog focus escapes the modal (homepage)
The dialog uses `showModal()` (`:modal` confirmed true) and focus lands on the Close button on open, but pressing Tab moves focus to `<body id="top">` — outside the dialog — then back to the button, alternating indefinitely. Reproduced in two separate sessions (mouse-open and keyboard-open, 8 Tabs each). Focus is not contained in the modal. Keyboard users lose the visible focus indicator on every other Tab. Likely related to the dialog having a single focusable element.

### D2 — Minor — "Review your project brief" button stays visible on step 2 (homepage form)
After advancing to the review step, `#reviewBrief` gets `hidden=true`, but `.btn{display:inline-flex}` (`index.html:139`) overrides the UA `[hidden]{display:none}` rule, so the button renders under "Confirm & send enquiry" (computed display `inline-flex`, `offsetParent` non-null — verified). Clicking it is harmless (it just rebuilds the same review screen), but it is a redundant, confusing second primary button. Fix: add `[hidden]{display:none !important}` or use a class-based hide.

### D3 — Minor — Failed-submit message gives no next step (homepage form)
On a failed send the only text is "Your enquiry could not be sent right now." — no retry guidance and no pointer to the direct channels that sit right beside the form. The friendlier fallback in `project-brief.js` ("…or email info@mirahdigital.com or sam@mirahdigital.com") is unreachable on this path because the thrown error always carries a message. Same text would show on the real Netlify deployment for any fetch failure.

### D4 — Minor — Lighthouse colour-contrast + accessible-name mismatches
`color-contrast` fails on small muted text (homepage header "DIGITAL", "EXPLORE" cue, swatch labels; M5 unselected phase buttons and kicker paragraphs) and `label-content-name-mismatch` on the brand links. Lighthouse accessibility 97 on both pages measured.

## Cosmetic notes (not defects)

- AutoFix mobile: the giant background "PRO" wordmark bleeds off the right edge (`SPAN.pro` right=448 at 390 px) — intentional bleed inside an overflow-hidden container; no horizontal scroll results.
- Homepage: the fixed "Ask MIRAH" assistant button overlaps the ticker / loom area at the bottom-left on mobile — a floating widget overlapping decorative content.
- Homepage wide elements (`DIV.ticker-track`, Sorella hero-track `IMG`) extend past the viewport by design; `scrollWidth == innerWidth` on every route, so no page-level horizontal overflow.
- The "Ask MIRAH" assistant itself was not tested (out of scope).

## What I could NOT verify

- **Real-world performance/typography with Google Fonts loading** — fonts are blocked in this sandbox; Lighthouse FCP/LCP/TBT and the visual type are measured with fallback fonts. Re-check on a network where `fonts.googleapis.com` is reachable.
- **The live `/api/contact` path** — no functions server exists locally, so only the failure path was observed (honest failure, see above). The success path ("Thank you — your project brief has been sent…") is code-reviewed only, not executed.
- **The M-tap braid snap visually** — the tap registers and the loom animates, but the 2-second braid effect has no DOM state to assert and was not frame-compared in this pass (earlier follow-up QA captured loom before/after screenshots).
- **Lighthouse on the other 12 routes** — only homepage and M5 were run (task scope: homepage + one sample).

## Evidence

- This report: [INTEGRATION-QA.md](sandbox://workspace/mirah-evolution/qa/INTEGRATION-QA.md)
- Raw measurements: [integration-measurements.json](sandbox://workspace/mirah-evolution/qa/integration-measurements.json), [integration-followup.json](sandbox://workspace/mirah-evolution/qa/integration-followup.json)
- Lighthouse JSON: [lighthouse-home.json](sandbox://workspace/mirah-evolution/qa/lighthouse-home.json), [lighthouse-m5.json](sandbox://workspace/mirah-evolution/qa/lighthouse-m5.json)
- Probes: [probe_integration.py](sandbox://workspace/mirah-evolution/qa/probe_integration.py), [probe_followup_integration.py](sandbox://workspace/mirah-evolution/qa/probe_followup_integration.py)
- Screenshots (hero + full page per route/viewport, plus interaction shots): `~/workspace/mirah-evolution/qa/` — e.g. [homepage-desktop-hero.png](sandbox://workspace/mirah-evolution/qa/homepage-desktop-hero.png), [homepage-mobile-hero.png](sandbox://workspace/mirah-evolution/qa/homepage-mobile-hero.png), [m5-desktop-after-exit.png](sandbox://workspace/mirah-evolution/qa/m5-desktop-after-exit.png), [form-after-submit.png](sandbox://workspace/mirah-evolution/qa/form-after-submit.png), [form-empty-submit.png](sandbox://workspace/mirah-evolution/qa/form-empty-submit.png), [synapto-mobile-nav-open.png](sandbox://workspace/mirah-evolution/qa/synapto-mobile-nav-open.png), [autofix-mobile-hero.png](sandbox://workspace/mirah-evolution/qa/autofix-mobile-hero.png)
