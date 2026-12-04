# FINAL RELEASE QA — MIRAH Digital (release/final)

**Verdict: CONDITIONAL FAIL — 1 real defect (D1) blocks release. Everything else PASS.**

- **Date:** 2026-12-03 ~23:30 EST (local renders; see Method)
- **Branch:** `release/final` in `~/workspace/mirah-pilot-clone`
- **HEAD:** `069f323edfaa2237508020fef1f8cf3b2a33c8e7` ("Restore official MIRAH logo…; fix M5 hero door-handle light…")
- **Working tree (the actual candidate): UNCOMMITTED changes on top of HEAD** — `index.html` restored from baseline, `qa-artifacts/home-*.png` regenerated, `tests/portfolio.test.js` + `tests/release-integrity.test.js` modified. The release candidate is the working tree, not a commit — commit it before handing to management.
- **Build:** `node scripts/build-public.mjs` — PASS (staged `dist/`, 15 routes).
- **Tests:** `node --test` — **35/35 pass, 0 fail**.

## Method (read before trusting any number)

- Served `dist/` with `python3 -m http.server` on `127.0.0.1:8931`; probed with Playwright (Python, `/tmp/pw-venv`) driving Chromium headless shell `~/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`.
- **Local Chromium cannot reach live sites (sandbox egress proxy). All checks are LOCAL renders, labelled as such.** Two classes of console noise are environmental, not site defects, and are excluded from the "zero page JS errors" count:
  1. `Failed to load resource: net::ERR_TUNNEL_CONNECTION_FAILED` — Google Fonts (fonts.googleapis.com / fonts.gstatic.com) blocked by the sandbox proxy. 1–2 per page on every page, including the baseline. Pages render with fallback fonts locally; real font loading is unverified here.
  2. One `501 (Unsupported method ('POST'))` on the homepage during the brief-form submit test — the Python dev server refuses POST. The form handled it honestly (see §3). In production the Netlify function answers instead; the live success path remains unverified (as in prior QA).
- **Zero genuine `pageerror` events on any route at any viewport.** All "errors=1" counts in the raw probe logs are the font tunnel failures above.
- Raw probe data: `~/workspace/mirah-evolution/qa/FINAL-RELEASE-QA-shots/final_qa_results.json`, `final_qa_results2.json`, `final_qa_results3.json`, `final_qa_results4.json`. Screenshots in the same folder. Lighthouse JSONs: `lh-home-desktop.json`, `lh-home-mobile.json`, `lh-m5-desktop.json`.

---

## 1. Homepage identity — PASS

Byte-level diff of `dist/index.html` against the GitHub baseline `1c78234db49d280d3aba85794e2308a6e2bd69b2:index.html` is **exactly 18 lines** — only the authorized changes:

| Change | Status |
|---|---|
| `og:image` added (`https://mirahdigital.com/assets/images/og-image.png`) | ✅ present, line 14 |
| `twitter:card` `summary` → `summary_large_image` | ✅ |
| Synapto portfolio card → `/samples/technology/synapto-muse/` | ✅ link text "Explore Synapto ↗" (verified after clicking the Technology showcase tab) |
| Brand Identity service card → `/services/brand-digital-identity/` | ✅ link text "Explore brand identity" |
| Website Care card → `/services/website-care-support/` | ✅ link text "Explore care & support" |
| New link in Print pillar (02 · Print) → `/services/printing-fabrication/` | ✅ link text "Explore printing & fabrication ↗" |
| Old targets gone | ✅ 0× `a[href="/samples/technology/synapto/"]`; 0× `a[href="#brand-print"]` on any service card (the single remaining `#brand-print` anchor is the header nav item "Brand & Print" pointing at the on-page `#brand-print` section — legitimate); 0× `a[href="#contact"]` on the care card |

- Hero is the ORIGINAL baseline: browser-mockup hero visual (7 `[class*="hero-visual"]` elements), slogan **"We Transform Businesses for the Digital Age."**, hero copy **"We help businesses build stronger digital experiences and put practical AI to work — improving customer service, simplifying everyday tasks, and creating more time for what matters."** — both byte-identical to baseline.
- **NO** loom canvas (`canvas#loom` / `#loom`: 0), **NO** aurora (0 matches), **NO** logo-lockup / logo-reveal / `.logo-word` (0 matches).
- Official flowing-ribbon M logo: inline SVG path `M7 50 C18 18 26 5 37 13 C45 19 49 42 59 42 C69 42 76 7 88 10 C98 12 100 26 101 34`, gradient `fluid` (`#258eea → #7046ed → #df39a7 → #ff8a32`), orange dot `cx=102 cy=49 r=5` — **1 occurrence, at the same line (430 vs baseline 429, shifted by the og:image line) as the baseline**. No blocky geometric M anywhere.
- Footer contacts (after scrolling to trigger reveals): **both channels present** — `+1 (973) 370-4413` / `info@mirahdigital.com` and `+1 (973) 330-7727` / `sam@mirahdigital.com`.
- **Probe caveat (resolved, not a defect):** the homepage uses scroll-reveal; `innerText` returns `""` for below-fold unrevealed elements. First-pass checks that read `innerText` without scrolling therefore reported empty footer/link text. After a step-by-step scroll to the bottom, all texts read correctly. This is expected behaviour of the original baseline, not a regression.

## 2. All 15 routes × 390px / 1440px — 29/30 PASS, 1 FAIL (D1)

| Route | 390px overflow | 1440px overflow | Page JS errors | Footer contacts (both channels) |
|---|---|---|---|---|
| `/` (home) | ✅ 390=390 | ✅ 1440=1440 | 0 | ✅ (after scroll; see §1) |
| `/services/website-design/` | ✅ | ✅ | 0 | ✅ |
| `/services/website-improvement/` | ✅ | ✅ | 0 | ✅ |
| `/services/local-seo/` | ✅ | ✅ | 0 | ✅ |
| `/services/ai-workflow-automation/` | ✅ | ✅ | 0 | ✅ |
| `/services/brand-digital-identity/` | ✅ | ✅ | 0 | ✅ |
| `/services/website-care-support/` | ✅ | ✅ | 0 | ✅ |
| `/services/printing-fabrication/` | ✅ | ✅ | 0 | ✅ |
| `/samples/automotive/m5-unleashed/` | ✅ | ✅ | 0 | ✅ |
| `/samples/automotive/precision-auto-care/` | ✅ | ✅ | 0 | ✅ |
| `/samples/automotive/autofix-pro/` | ✅ | ✅ | 0 | ✅ |
| `/samples/healthcare/luma-family-clinic/` | ❌ **410 vs 390 — D1** | ✅ | 0 | ✅ |
| `/samples/hospitality/sorella-table/` | ✅ | ✅ | 0 | ✅ |
| `/samples/technology/synapto-muse/` | ✅ | ✅ | 0 | ✅ |
| `/samples/technology/synapto/` (baseline) | ✅ | ✅ | 0 | ✅ |

Screenshots (fresh, this run): `~/workspace/mirah-evolution/qa/FINAL-RELEASE-QA-shots/<slug>-390.png` and `<slug>-1440.png` for every route.

### D1 (HIGH — blocks release): Luma Family Clinic overflows horizontally at 390px

- **Measured:** `window.innerWidth` 390, `document.documentElement.scrollWidth` **410**, `document.body.scrollWidth` 410. Page is horizontally scrollable by 20px at 390px.
- **File:** `samples/healthcare/luma-family-clinic/index.html` (source; same in `dist/`).
- **Root cause (measured, not guessed):** the mobile nav toggle button overflows its own box and pushes the header wider than the viewport.
  - Markup: `<button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="mainNav"><span aria-hidden="true">☰</span> Menu</button>`
  - CSS: `.nav-toggle{ display:none; align-items:center; gap:.5rem; min-height:48px; min-width:48px; padding:.6rem 1rem; border:1px solid var(--line); border-radius:999px; … }` with a mobile media query setting `display:inline-flex`.
  - Measured geometry at 390px: button `clientWidth` **46**, `scrollWidth` **87**, bounding rect width **48**. The "☰ Menu" text needs ~87px but the button is squeezed to 46–48px (the brand lockup takes the rest of the flex row; `min-width:48px` lets the flex item shrink below its content size). Text spills ~20px past the right viewport edge.
  - Overflow chain (elements whose `scrollWidth > clientWidth`): `BUTTON.nav-toggle` (46→87) → `DIV.wrap.header-in` (390→410) → `HEADER.site` (390→410) → `BODY` → `HTML` (390→410). No other element on the page has a rect wider than the viewport.
- **Visual proof:** `FINAL-RELEASE-QA-shots/sample-luma-family-clinic-390-overflow.png` — the toggle at top-right renders as a clipped pill showing "☰ Me…" cut off at the viewport edge.
- **Comparison:** the other samples' toggles do not do this — M5's is icon-only (`aria-label="Open menu"`, no visible text), Precision's is "☰" only, AutoFix's "Menu ▤" button sizes to content and passes at 390px (scrollWidth 390).
- **Suggested fix (do not apply without builder decision):** give the Luma toggle `flex-shrink: 0` (and/or `white-space: nowrap; min-width: max-content`), or make it icon-only below ~480px like M5/Precision. Re-verify at 390px (and 360px) after the fix; `innerWidth` must equal `scrollWidth`.
- **Not measured:** behaviour at 360px (likely worse); not claimed.

## 3. Brief form (homepage) — PASS

- **Empty submit blocked by native validation:** clicking `#reviewBrief` with empty fields → `form.checkValidity()` false, first invalid field `#name`, review screen stays hidden. ✅
- **Filled submit → review screen:** filled name / email / business / need / goal → review visible with correct summary: *"Business: QA Test Business | Contact: QA Tester · qa@example.com | Goals and service details: QA test brief for final release verification."* ✅
- **Submit from review → honest failure, no fake success:** `#formStatus` reads **"We couldn't send your brief. Please try again, or email info@mirahdigital.com or sam@mirahdigital.com."** — names **both** emails, visible. ✅ (The local dev server answered the POST with 501, which the form handled honestly; the live Netlify/Resend success path is still unverified from this environment, as in prior QA.)

## 4. Signature interactions — all driven, all PASS

| Interaction | Evidence |
|---|---|
| Homepage hero mode tabs | "01 Web" → "02 Brand": `#heroStageTitle` changed "Your business, clearly presented." → "One voice across every channel." ✅ |
| Homepage experience tabs | `data-exp="systems"`: panel changed "THE FIRST IMPRESSION / Make every visit feel effortless." → "THE SMARTER WORKFLOW / Let technology take care of the repeatable." ✅ |
| Homepage showcase tabs | `data-collection="technology"`: panel shows "COLLECTION B · TECHNOLOGY IDENTITY — Synapto — Connected Digital & Print Suite", link "Explore Synapto ↗". ✅ |
| MIRAH Assistant | Launch opens panel; message "What services do you offer?" answered by keyword fallback naming both contacts and both emails; close hides panel. ✅ |
| Brand identity — lockup explorer | Swatch `#df39a7` and `#49b99a` clicks set `aria-pressed="true"`; `#bizname` accepts input ("QA Studio"). ✅ |
| Website Care — plan tabs | `data-plan="plus"` → panel "Standard + Improvements — keep it growing…"; `data-plan="standard"` → "Standard — keep it current…". ✅ |
| Printing — materials explorer | `data-mat="vinyl"` → "Vinyl & signage. Window vinyl, wall graphics, and signs…"; `data-mat="threed"` → "3D pieces. Layered letters and dimensional signs…". ✅ |
| M5 — gallery | `data-goto="2"` → `aria-pressed="true"`, phase "EXIT"; `data-goto="3"` pressed. ✅ |
| M5 — enquiry form | Filled + submitted → `#formOk` visible: "Demonstration only — your enquiry was not sent and nothing was stored. To reach MIRAH Digital, use the contact details below." ✅ |
| Precision — inspection pins | `#pin3` → readout "PIN 03 · BATTERY — PASS · Holds 12.6 V under load test…"; `#pin5` → "PIN 05 · EXHAUST MOUNT — NEEDS ATTENTION · Rear rubber mount split…". ✅ |
| Precision — estimate builder | "＋ Wiper blades (pair) — $22.00" extra button adds a row (`WPR-BLD / Wiper blades (pair) / $22.00`), `#estTotal` **$22.00**, empty-state hidden. ✅ |
| Precision — booking form | Filled name + day 2026-12-20 → `#confirmText`: "QA Tester — Bay 02 held for 2026-12-20, drop-off morning — 08:00 to 09:30, to look at: a noise." ✅ |
| AutoFix — turntable + bays | `#rotNext` → "VIEW 2 / 4 — THREE-QUARTER"; `#rotPrev` → "VIEW 1 / 4 — FRONT"; bay click → "01 — DIAGNOSTICS". ✅ |
| AutoFix — demo form | Filled + submitted → "Thanks, QA Tester. In a live build, this request would reach the service desk with 02 — Brakes pre-selected (illustrative turnaround ≈ 3 hrs). Here, nothing was sent, saved or shared." ✅ |
| Luma — visit planner | Radios need=checkup, who=child, when=thisweek → live plan: "Your visit plan for your child", "You chose: this week…", service "A routine check-up visit.", bring/happens/time all populated. No submit button exists by design — the plan updates live on radio change. ✅ |
| Sorella — party + reservation | `partyPlus` ×2 → "6 guests", suggestion list re-quantified; reservation submit → "QA Tester, imagine it: a table for 6 on Sunday, December 20 at 7:30 PM, set the way you built it above." ✅ |
| Synapto-muse — Signal Router | Signal B selected, `#routeBtn` → state **"ROUTED"**, telemetry "ROUTE SIG·B → INSIGHT / HOPS 04 / HUMAN CHECK REQUIRED — ON-CALL / STATUS ROUTED ✓"; node A click → readout "A system flags an anomaly". ✅ |
| Synapto baseline — node buttons | 6 `.sys-node` buttons; idx 1 → "Intelligence: Organizes messy requests into structured summaries with human review in control."; idx 4 → "Insight: Surfaces clear next steps so teams respond faster with less repetitive admin." ✅ (Canvas itself has no click handler — pointermove only; node buttons are the interaction, by design.) |
| Synapto baseline — mobile nav | `.menu-toggle` at 390px opens (`aria-expanded="true"`, label "Close navigation", `#mobileNav.open` visible); Escape closes with focus behaviour wired. ✅ |
| Mobile nav toggles (M5, Synapto-muse) | Click at 390px → `aria-expanded="true"`. ✅ |
| Original service pages (×4) | 0 `<button>`, 0 `<details>` — FAQ blocks are static visible text (5 items each, all `display !== none`, real Q&A copy). Nothing to drive; nothing broken. ✅ |

**Not exercised (gaps, not defects):** M5 "Drive the line" slider drag (gallery buttons driven instead); homepage showcase zoom dialog open/close (`#showcaseZoomBtn` / `#showcaseDialogClose`); reduced-motion rendering (verified for the evolution candidate in prior QA; not re-run on the restored homepage); real-device check; full keyboard-only pass beyond the baseline Escape test.

## 5. Internal links — PASS (0×404)

Crawled every internal `href` (21 unique) and `src` (9 unique) across all 15 HTML files in `dist/` against the local server, plus every `#fragment` target:

- **Non-200: NONE.** All internal links and assets return 200.
- **Missing anchors: NONE.**
- Sitemap: 15 entries (14 routes + preserved original Synapto at `/samples/technology/synapto/`). Note: no HTML page links to the baseline Synapto — it is reachable only via the sitemap, which matches the brief (homepage links to `synapto-muse`; baseline preserved, not promoted).
- `robots.txt` allows all, points at `https://mirahdigital.com/sitemap.xml`.

## 6. Lighthouse — PASS (real runs, npx, Playwright Chromium, local render)

| Run | Performance | Accessibility | Best Practices | SEO | FCP | LCP | TBT | CLS | SI |
|---|---|---|---|---|---|---|---|---|---|
| Homepage desktop | **100** | **100** | 96 | 100 | 0.3s | 0.3s | 10ms | 0.028 | 0.4s |
| Homepage mobile | **97** | **100** | 96 | 100 | 1.2s | 1.2s | 190ms | 0 | 1.2s |
| M5 desktop | **100** | 97 | 96 | 100 | 0.4s | 0.4s | 0ms | 0 | 0.4s |

JSONs: `FINAL-RELEASE-QA-shots/lh-home-desktop.json`, `lh-home-mobile.json`, `lh-m5-desktop.json`. (Best Practices 96 on all three runs; Accessibility 97 on M5 is the pre-existing small-muted-text contrast nits noted in prior QA — palette out of scope.)

## 7. Regenerated homepage screenshots — PASS

- `~/workspace/mirah-pilot-clone/qa-artifacts/home-1440.png` (sha256 `767ea21d…`) and `home-360.png` (sha256 `ed8b904e…`): both depict the **RESTORED original homepage** — official ribbon-M header, "Make your next digital move count." headline, slogan, browser-mockup hero visual with 01 Web / 02 Brand / 03 Print & 3D tabs, "Ask MIRAH" button, "Human insight. Intelligent craft." section. No loom canvas, no aurora, no logo reveal. Mobile 360px stacks cleanly with a hamburger menu and no visible overflow.

## 8. Corrected M5 hero image — PASS

- `FINAL-RELEASE-QA-shots/sample-m5-unleashed-1440.png` (fresh render, this run): the hero shows the fictional sedan at night on a wet mountain road. **No light beam comes from the door handle** — the door area is dark bodywork with normal reflections only. The only strong light sources are the **front headlight beam** (bright wash on the wet road at the front-left) and the exhaust flames at the rear (intentional). File: `samples/automotive/m5-unleashed/assets/hero.webp` (2640w), alt: "Fictional performance sedan at speed on a wet mountain road at night, headlights cutting the dark". ✅

## Defects summary

| ID | Severity | Defect | Location |
|---|---|---|---|
| D1 | **HIGH — blocks release** | 20px horizontal overflow at 390px: nav-toggle "☰ Menu" text (needs ~87px) squeezed into a 46px pill, spilling past the right viewport edge; `documentElement.scrollWidth` 410 vs `innerWidth` 390 | `samples/healthcare/luma-family-clinic/index.html` — `<button class="nav-toggle" id="navToggle">`, CSS `.nav-toggle{…min-width:48px…}` |

No other defects found. No D2s. All other acceptance items measured PASS.

## Required before release

1. Fix D1 (suggested: `flex-shrink: 0` / `min-width: max-content` on the Luma toggle, or icon-only below ~480px), then re-probe Luma at 390px (and 360px) until `innerWidth == scrollWidth`.
2. Commit the working-tree release candidate on `release/final` (it is currently uncommitted) and record the final commit SHA.
3. Re-run `node --test` (35/35) and the build after the D1 fix; no other re-verification needed — every other item above is measured PASS on this exact tree.
