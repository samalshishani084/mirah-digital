# Handover — MIRAH-PILOT-SYNAPTO-01

**Date:** 2026-12-03 (EST) · **Pilot branch:** `pilot/synapto-muse`
**Base:** `feat/premium-evolution-project-brief` @ `1c78234db49d280d3aba85794e2308a6e2bd69b2`
(PR #7, open/draft/unmerged) · **Previous Netlify production:** `mirah-digital.netlify.app/samples/technology/synapto/`
**Preview:** Muse web artifact `synapto-mirah-pilot-redesign` (in-app card; not
publicly shared — share only on explicit request)

## Creative decisions

1. **Concept — "The Aperture Lattice".** Two interlocking chevron aperture
   blades around a vermilion diamond; negative space suggests an S. Intelligence
   as attention (an aperture focuses and admits signal), machined precision +
   warm human centre = "Human insight. Intelligent craft."
2. **Palette break.** Pine ink + warm paper + vermilion/chartreuse/peach
   replaces the previous midnight blue-violet. Accents ≤5% of any view.
3. **Type break.** Fraunces (editorial serif display) / Inter (text) /
   IBM Plex Mono (data, eyebrows) replaces Manrope/DM Sans.
4. **Composition break.** Editorial full-bleed bands, one idea per section,
   hairline dividers, square corners. No card grids, no two-column hero.
5. **Hero as the system.** A living Canvas lattice is the first screen and the
   brand object itself — pointer/touch reactive, with travelling signal pulses.
6. **Signal Router** as the signature interaction: a real, inspectable routing
   model (3 signals, 3 stages, telemetry), always ending in a required human
   check. Not a video, not a fake AI demo.
7. **Disclosure preserved.** Fictional-concept labelling throughout; no
   fabricated customers, metrics, or results. Example-only contacts
   (`hello@synapto.example`). The unverified phone +1 (973) 370-4413 from the
   previous version is **not** repeated.

## What was verified

- **Baseline:** `git ls-remote` + fresh clone agree the feature-branch tip is
  `1c78234…`; the `fb98acff…` in PR #7's description text is stale. The
  previous Synapto directory on that branch contains only `index.html`
  (35,176 bytes) plus shared `/assets` (favicon, showcase-technology.webp,
  synapto-preview.webp). Notion links in the brief both return HTTP 404 —
  contents unknown, not used. The quoted Netlify deploy ID `6b11fd58…`
  matches no git object or deploy named in PR #7 — not cited.
- **Audit corrections:** the audit's flagged mobile-nav gaps were
  text-extraction artifacts — the raw file has proper 960px/640px collapse
  rules and a working `.mobile-nav.open` state. The stale `.git/shallow.lock`
  is gone; no fetches running.
- **Reference research:** 8 named references (United Carriers, SharpLink,
  Shift5, Terminal Industries, TypeSafe AI, Why Zero, Lusion v3, Basement
  Studio) — principles only, nothing copied. See `docs/REFERENCES.md`.
- **Builder probe (artifact):** two audit passes, zero console errors, zero
  broken assets, no horizontal overflow at 390px, no clipped content. Signal
  Router driven live (SIG·B): progress filled, readout + telemetry updated,
  "ROUTE COMPLETE — HUMAN CHECK PENDING". One content fix applied (vermilion
  usage rule vs CTAs) and re-verified.
- **Independent source QA (Rio, exported build, 59,533 bytes):** exact palette
  hexes present; no blue-violet, no Manrope/DM Sans, no rounded-card radii;
  all 8 sections present; Canvas lattice with `no-canvas` fallback and
  `prefers-reduced-motion` handling; 3 router signals with distinct telemetry;
  `overflow-x:hidden`; fictional contacts only. Google Fonts load on the
  published page (they fail only inside the builder's egress lockdown).

## Before / after captures

- **Before:** live-browser desktop (~1440px) + mobile (~390px) captures of the
  previous Netlify page — requested; results to be filed here when the browser
  run returns.
- **After:** builder probe captures (desktop + mobile hero) passed; rendered
  after-captures from the live browser run to be filed alongside the before
  set. Pointer-reactivity and scroll-fill were verified in code, not yet
  exercised frame-by-frame in a live browser — see remaining tasks.

## Resource ledger (honest, no revenue recorded)

- Elapsed wall time for the pilot so far: ~10 minutes from brief to built
  preview (three specialist agents in parallel + one artifact build).
- Agent work: 1 audit agent, 1 reference-research agent, 1 brand-identity
  agent, 1 artifact build (with 2 probe audits). No paid tools, credits,
  subscriptions, or hosting purchased. No income recorded; the earlier
  hypothetical $60,000 quotation is not a contract or market price and is not
  repeated as one.
- Revisions: 1 (vermilion usage-rule wording, by the builder, re-verified).

## Known limitations / remaining tasks

1. **No `og:image`** on the redesign page (carried over from the old page,
   audit M-10). Needs a rendered hero capture hosted as an image asset.
2. **Before/after rendered captures** pending from the live-browser run;
   file them under `docs/` when received.
3. **Pointer-reactivity + scroll-fill** need a frame-by-frame live-browser
   exercise (implemented in code; builder probe could not exercise them).
4. **No Lighthouse scores claimed.** Targets were 90+ performance / 95+
   accessibility, but no real measurement has been run yet — do not cite
   scores until measured on the deployed pilot URL.
5. **Print files are concept renders + specs**, not press-ready PDFs. Print-
   ready PDFs/proofs are the next step after acceptance.
6. **Trademark:** preliminary similarity screening only. No legal clearance
   claimed; full clearance search required before commercial use.
7. **Not pushed yet.** Branch exists locally in the pilot worktree; push to
   `origin` and open a draft PR only when Sam approves.

## Acceptance status

**Not accepted.** Awaiting Sam's review of the rendered preview. No merge into
`main`, no replacement of the public Synapto page, no production change of any
kind until he approves.

## Before-capture update (live browser, 2026-12-03 20:11–20:12 EST, Env 1)
- **Desktop before-state captured and verified visually:** two-column hero,
  "Intelligence, connected." (white + blue-violet gradient), constellation with
  central "CENTRAL CORE / Synapse" node linked to six pill nodes (01 INPUT
  Signal, 02 CORE Intelligence, 03 SURFACE Product, 04 CONTEXT People,
  05 OUTPUT Insight, 06 MESH Systems), three capability cards, identity
  section (node/cube mark in gradient rounded square, palette names without
  hex values, Manrope/DM Sans), footer showing BOTH +1 (973) 370-4413
  (unverified) and Sam's +1 (973) 330-7727. No clipping/overflow at desktop
  widths. "Powered by Netlify" badge fixed bottom-right in every shot.
- **Mobile before-state NOT verified in Env 1:** the browser offered no
  viewport-resize control and DevTools emulation did not open, so no 390px
  captures. Re-attempt in progress in Env 2. Mobile findings here are still
  code-level only (raw file has 960px/640px collapse rules).

## Before-capture update 2 (live browser, Env 2, 2026-12-03 20:12–20:13 EST)
- Mobile 390px check failed in Env 2 as well: no viewport-resize control,
  DevTools/device emulation did not open, zoom only scales (does not trigger
  the mobile layout). Desktop state re-confirmed (1920px hero, two-column,
  constellation, no clipping). No mobile screenshots exist.
- **Status:** rendered mobile before-captures remain unverified. Code-level
  verification stands (960px/640px rules in the raw file). To close this, the
  page must be opened in a real narrow browser (e.g. Sam's phone) or via the
  live-browser takeover.
- The AFTER page's 390px check does not share this gap: the artifact builder's
  probe verified no horizontal overflow and no clipped content at 390px.

## Mobile-nav fix — verified (2026-12-03 ~20:23 EST)
- **Finding:** at ≤760px the redesign's section nav was `display:none` with no
  replacement — no mobile navigation at all.
- **Fix:** 44×44px `#navToggle` button in the topbar (chartreuse focus
  outline, `aria-expanded`/`aria-controls="sectionNav"`), toggling the same
  five links as a vertical menu; closes on link tap, on Escape (focus
  returns to the button), and on breakpoint change; icon motion disabled
  under reduced-motion. Desktop unchanged.
- **Independent verification (Playwright, 390×844, local render):**
  toggle visible 44×44 at (326,20); `aria-expanded` false→true on tap; menu
  visible with MANIFESTO / CAPABILITIES / SIGNAL ROUTER / IDENTITY / PRINT;
  Escape closes, focus returns to `navToggle`; scrollWidth 390, no
  horizontal overflow. Screenshot `docs/qa/after-mobile-fixed-menu-open.png`.
- **Before-mobile verdict (same probe):** the old page at 390px is competent
  — single column, working hamburger, no overflow. The brief's mobile-layout
  complaint does not reproduce at 390px in this render.

## Management confirmations (master brief, 2026-12-03)
- Company contact +1 (973) 370-4413 is official — the earlier "unverified
  phone" flag (audit M-7) is resolved by management's statement; display it
  as given, alongside Sam's +1 (973) 330-7727.
- Current verified Netlify production deployment is `6b11fd58c4afb05accd1ad8d`
  per management; the different deploy IDs named in PR #7 are earlier deploys.
- Synapto candidate status: **complete** pending Sam's acceptance. Next:
  integrate into the broader corporate evolution (master brief).
