# MIRAH Master Creative Evolution — Handover (in progress)

**Base:** `feat/premium-evolution-project-brief` @ `1c78234…` (PR #7 draft/unmerged)
**Evolution branch (local):** `pilot/mirah-evolution` in `~/workspace/mirah-pilot-clone`
**Synapto pilot branch (local, complete):** `pilot/synapto-muse` (commits d867ad4, 9969037, b9b5b70)
**Preview artifacts:** `synapto-mirah-pilot-redesign` (Synapto, done), `mirah-digital-homepage-evolution` (homepage, building)

## Audit findings (2026-12-03, full file: audit/CORPORATE-AUDIT.md)
- 11 public routes: homepage + 4 service pages + 6 samples. Sitemap 11/11, canonicals correct.
- Brand & Digital Identity, Website Care & Support, Printing/Fabrication have NO pages (homepage anchors only).
- **Inquiry flow is REAL, not a demo:** brief form POSTs to /api/contact → Netlify function → Resend to info@mirahdigital.com, with honest failure paths (503/502). Env vars + live test unverified. The repo evolution MUST preserve this flow; only the static preview artifact labels its form a demonstration (it cannot submit).
- MIRAH Assistant is real (pinned NVIDIA free model via Vercel AI Gateway) with honest keyword fallback; "free" claim doc-asserted 2026-12-02, not re-verified.
- **Fix in evolution:** 8 hotlinked Unsplash photos, zero photographer credits (strategy doc requires credits) — replace with owned/generated assets or add credits.
- No og:image on any page. Build is a ~50-line copy script to dist/, no minification/hashing. Recorded Lighthouse home 94/100/96/100 (desktop+mobile final) — re-measure, do not cite blindly.
- Deploy ID 6b11fd58… (management-stated current production) matches no git object and could not be verified from the repo; PR #7 names different deploy IDs. Recorded as management-stated.

## Creative direction (files: creative/HOMEPAGE-BRIEF.md, creative/PORTFOLIO-BRIEFS.md)
- Homepage hero: "The Gradient Loom" — visitor drags gradient threads around the M; services as "The Transformation Thread" (one connected journey, six stations).
- Portfolio: M5 "The Night Run", Precision "The Transparent Bay", AutoFix Pro "The Stage" (black/orange kept), Luma "A Calmer Way to Care", Sorella "The Shared Table", Synapto preserved (Aperture Lattice).
- All five existing samples share Manrope/DM Sans + the same hero/card skeleton — the sameness the evolution must break.

## Synapto status: COMPLETE (awaiting Sam's acceptance)
- Aperture Lattice identity, living lattice hero, Signal Router, mobile nav fix verified at 390px (Playwright probe), before/after evidence in pilot branch docs/qa.
- Management confirmations recorded: +1 (973) 370-4413 is the official company number; production deploy 6b11fd58… per management.

## Rules for the evolution
- No merge into main, no production publish, no DNS/email changes, no paid tools, no fabricated customers/testimonials/metrics, no data collection in demos.
- Preserve: gradient-M identity, light foundation, real Resend inquiry flow, both contact channels (clearly separated), canonical URLs, sitemap, accessibility standard.

## Final QA outcome (2026-12-03, independent Playwright probes)
- Report: mirah-evolution/qa/EVOLUTION-QA.md (53 screenshots, measurements.json) + qa/FIX-REPROBE.md.
- Verdict: 10/10 pages PASS after fix. One real defect found and fixed: homepage capability tab panels overflowed mobile (innerWidth 441 at 390px) — pill width:max-content; fixed with minmax(0,1fr) grid + min-width:0; independently re-probed 8/8 tab×viewport combinations PASS (innerWidth == scrollWidth == 360/390, no clipped text).
- All signature interactions driven and observed: homepage loom M-tap/thread-drag + tabs + mobile nav; M5 scrubber/telemetry; Precision advisor + pins; AutoFix turntable + bay light + mobile menu toggle; Luma navigator 3/3; Sorella stepper + mid-scroll pan; Brand lockup explorer; Care plan tabs; Printing material tabs; Synapto mobile nav (still holds post-merge).
- Both contact channels verified in every footer. Zero fabricated claims. Zero broken images (after full scroll).
- Honest gaps: no Lighthouse scores; Google Fonts never loaded in sandbox (fallback fonts only); no real-device check; no full keyboard-only pass; no end-to-end form submission test. Preview artifacts carry no og:image (standalone previews); repo pages all have og:image (og-image.png 2192×1152).

## Release recommendation
- Previews are ready for Sam's review. Do NOT merge pilot/mirah-evolution into main, do NOT publish to production, do NOT touch DNS/email, until Sam gives final acceptance.
- Remaining known work for a production release (not done): real Lighthouse measurement, real-device check, live Netlify env-var verification for the Resend inquiry flow, replacing the 8 hotlinked Unsplash photos with owned/credited assets (flagged by audit; previews use generated images instead).

## Performance fix (2026-12-03, commit 82ab3156)
- Loom canvas: sleeps after 3s idle, pauses off-screen (IntersectionObserver), DPR cap 1.5.
- Independent verification (qa/PERF-FIX-VERIFY.md): 11/11 checks PASS. Pixel checksums prove sleep (identical frames at t=6s and t=8s idle) and wake (pointer move + M-tap braid restart the loop); off-screen return renders; zero overflow at 390/1440.
- Lighthouse re-measured: desktop Performance 100 (was 68-91), TBT 10ms (was 340-5,590ms), LCP 0.5s (was 1.8-1.9s), A11y 97, BP 96, SEO 100; mobile Performance 97, TBT 0ms, LCP 2.4s.
- New ZIP: ~/workspace/your_files/mirah-digital-pilot-mirah-evolution-82ab3156.zip (248 files).
