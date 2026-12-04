# MIRAH Digital — FINAL RELEASE

Branch: `release/final`
Commit: `e37d722ee08f6e6f1ad330fe1920928073681d61`
Built: 2026-12-03 (America/New_York). Nothing merged into main, nothing deployed.

## What this release is
- **Homepage: the ORIGINAL corporate homepage**, restored from GitHub baseline commit `1c78234db49d280d3aba85794e2308a6e2bd69b2` — original logo, visual identity, hero, layout and functionality. The original homepage design and metadata are preserved. Its only structural updates are four links to the redesigned Synapto sample and the three new service pages, plus the required founder-title correction in contact copy.
- **All six approved redesigned portfolio samples** integrated (M5 with corrected hero imagery, Precision Auto Care, AutoFix Pro, Luma Family Clinic, Sorella Table, Synapto Aperture Lattice). The old Synapto URL redirects to the redesigned `/samples/technology/synapto-muse/` page; its source remains in the repository but is excluded from the public build.
- **All seven service pages** (website design, website improvement, local SEO, AI workflow automation, brand & digital identity, website care & support, printing & fabrication).
- Working inquiry form (`/api/contact` → Netlify function → Resend) and MIRAH Assistant preserved. SEO, accessibility and responsive behavior preserved.

## Verification (all local renders; see QA-EVIDENCE/)
- Tests: **35/35 pass** (`node --test`); build passes (`node scripts/build-public.mjs`).
- Independent final QA (FINAL-RELEASE-QA.md): 29/30 checks passed; the one defect (Luma mobile nav overflow at 390px) was fixed and independently re-verified (FINAL-RELEASE-REVERIFY.md) — 390px and 360px, zero overflow, zero JS errors.
- Lighthouse (real runs): homepage desktop Performance 100 / Accessibility 100 / Best Practices 96 / SEO 100; homepage mobile Performance 97; M5 desktop Performance 100.
- 14 canonical HTML routes plus one legacy Synapto redirect, 0×404, both contact channels in every footer.

## Deploy (management)
- Publish directory: `dist/` (built by `node scripts/build-public.mjs`; Netlify config in `netlify.toml`).
- Required env vars (names only — no secrets in this package): `RESEND_API_KEY`, `MIRAH_FROM_EMAIL`.
- Known gaps (not defects): the live Netlify/Resend brief-form success path could not be verified from the build sandbox — send one real test enquiry after deploy; real-device check and full keyboard-only pass still open.

## Shelved, not lost
- Aurora hero experiment: branch `pilot/aurora-hero`.
- Animated logo reveal example: branch `pilot/logo-reveal-example`.
Neither is part of this release.
