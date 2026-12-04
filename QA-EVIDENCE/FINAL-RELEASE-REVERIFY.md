# FINAL RELEASE RE-VERIFICATION — MIRAH Digital (release/final)

**Verdict: PASS — D1 is fixed at both 390px and 360px, no regression, tests 35/35.**

- **Date:** 2026-12-03 ~23:35 EST (local renders; see Method)
- **Branch:** `release/final` in `~/workspace/mirah-pilot-clone`
- **HEAD:** `069f323edfaa2237508020fef1f8cf3b2a33c8e7`
- **Prior QA:** `~/workspace/mirah-evolution/qa/FINAL-RELEASE-QA.md` — CONDITIONAL FAIL, single blocking defect D1 (Luma Family Clinic 20px horizontal overflow at 390px).
- **This report:** re-verification of the D1 fix only, plus the regression spot-checks and test run named in the task. All other FINAL-RELEASE-QA results stand as measured there.

## Method (read before trusting any number)

- Served `dist/` (rebuilt after the fix) with `python3 -m http.server` on `127.0.0.1:8933`; probed with Playwright (Python, `/tmp/pw-venv`) driving Chromium headless shell `~/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell`.
- **Local Chromium cannot reach live sites (sandbox egress proxy). All checks are LOCAL renders, labelled as such.** Google-Fonts tunnel failures (`ERR_TUNNEL_CONNECTION_FAILED`) are environmental, not site defects, and are excluded from the "zero page JS errors" count, exactly as in the prior QA. Zero genuine `pageerror` events were observed on any probed page.
- Screenshots: `~/workspace/mirah-evolution/qa/FINAL-RELEASE-REVERIFY-shots/` (`luma-390.png`, `luma-360.png`, `luma-390-nav-open.png`, `home-390.png`, `m5-390.png`).

## 1. D1 re-check — Luma Family Clinic — PASS (fixed)

| Measurement | 390px | 360px | Required |
|---|---|---|---|
| `window.innerWidth` | 390 | 360 | — |
| `documentElement.scrollWidth` | **390** | **360** | = innerWidth |
| `document.body.scrollWidth` | 390 | 360 | = innerWidth |
| Elements with a rect wider than the viewport | **0** | **0** | 0 |
| Page JS errors (`pageerror` events) | **0** | **0** | 0 |

Was: `scrollWidth` 410 vs `innerWidth` 390 (20px overflow). Now: equal at both widths.

### Nav toggle geometry (the root cause)

| Measurement | 390px | 360px | Before fix (390px) |
|---|---|---|---|
| `#navToggle` `clientWidth` | 103 | 103 | 46 |
| `#navToggle` `scrollWidth` | 103 | 103 | 87 |
| Bounding-rect width | 104.5 | 104.5 | 48 |
| Bounding-rect right edge | 370 | 340 | past viewport edge |
| Computed `min-width` | `max-content` | `max-content` | `48px` |
| Computed `flex-shrink` | `0` | `0` | (default) |
| Visible text | **"☰ Menu" — full, unclipped** | **"☰ Menu" — full, unclipped** | "☰ Me…" clipped |

`clientWidth == scrollWidth` (103 == 103) proves the label is not clipped horizontally. Visual confirmation: `luma-390.png` and `luma-360.png` both show the complete "☰ Menu" pill at the top-right, fully inside the viewport. At 360px the brand lockup wraps its title onto two lines ("Luma Family / Clinic") — a clean reflow, not an overflow.

## 2. Fix minimality — PASS

`git diff` on the Luma file is exactly **1 line changed, 1 file**:

```diff
--- a/samples/healthcare/luma-family-clinic/index.html
+++ b/samples/healthcare/luma-family-clinic/index.html
@@ -87,7 +87,7 @@
  .nav-toggle{
-  display:none;align-items:center;gap:.5rem;min-height:48px;min-width:48px;
+  display:none;align-items:center;gap:.5rem;min-height:48px;min-width:max-content;flex-shrink:0;
   padding:.6rem 1rem;border:1px solid var(--line);border-radius:999px;
```

No other content, layout, or markup change in that file. The fix is present in the built `dist/` copy (`dist/samples/healthcare/luma-family-clinic/index.html`, line 90 — `min-width:max-content;flex-shrink:0`).

### Nothing else changed since the QA report — PASS

`git diff --stat` shows the same working-tree set the QA report described (restored `index.html`, regenerated `qa-artifacts/home-*.png`, modified `tests/portfolio.test.js` + `tests/release-integrity.test.js`) **plus only the one-line Luma fix above**. No other file differs from the QA-time tree.

## 3. Regression spot-check — PASS

| Check | Result |
|---|---|
| Homepage at 390px | `innerWidth` 390 = `scrollWidth` 390, 0 page JS errors |
| M5 sample at 390px | `innerWidth` 390 = `scrollWidth` 390, 0 page JS errors |
| Luma mobile nav — click `#navToggle` | Opens: `aria-expanded="true"`, nav `display: flex`, visible (`luma-390-nav-open.png`) |
| Luma mobile nav — Escape | Closes: `aria-expanded="false"`, nav `display: none` |

## 4. Test suite — PASS

`node --test` from the repo root: **35 tests, 35 pass, 0 fail**, 0 cancelled, 0 skipped (duration ~928ms). Same counts as the prior QA run.

## Verdict

**PASS — the release is cleared on the items this re-verification covers.** D1 is fixed at 390px and 360px with measured equality of `innerWidth` and `scrollWidth`, the toggle renders its full "☰ Menu" label unclipped, the fix is a single CSS-rule change, and the homepage/M5 spot-checks plus the full test suite show no regression.

**Remaining caveat (carried over from the prior QA, not re-measured here):** the release candidate is still an uncommitted working tree on `release/final` — commit it and record the final commit SHA before handing to management. The live Netlify/Resend success path for the brief form remains unverified from this environment, as before.
