# MIRAH-PILOT-SYNAPTO-01 — Independent Audit (Muse)
**Auditor:** Audit Agent (read-only; nothing edited, merged, pushed, or published)
**Date:** 2026-12-04 (checks run ~01:00–01:10 UTC / 2026-12-03 ~20:00–20:10 EST)
**Baseline:** GitHub branch `feat/premium-evolution-project-brief`, commit `1c78234db49d280d3aba85794e2308a6e2bd69b2`, file `samples/technology/synapto/index.html`, PR #7 (open, draft, unmerged into `main`)
**Method:** `git ls-remote` (worked), GitHub web text fetch of the branch file (476 lines, read in full), text fetch of the live Netlify page, text fetch of the GitHub repo root and PR #7 page, local read of `~/workspace/mirah-audit-2026-11-29/AUDIT.md` and `~/workspace/mirah-digital/docs/STRATEGY_AND_DESIGN_SYSTEM.md`. No live browser was used; no rendered screenshots were taken. Layout and behaviour claims rest on source-text inspection, not on a rendered run. Anything marked **UNVERIFIED** below was not established by these checks.

---

## 1. Environment — what exists where

### Local repo `~/workspace/mirah-digital`
- Checked-out branch at time of audit: `feature/mirah-immersive-studio-v1` (a different feature branch — not `main`, not the Synapto branch). Working-tree status was **not captured** (the commands that would have shown it were killed while stuck in `git fetch`; see §1.3).
- Local log (current branch) recent commits: `3c06215` QA: Production visual check passed; `e5127a9` QA: M5 AI images visual check passed; `1c7f2d0` M5: AI-generated 4-image studio set; `0011a18` QA: Precision menu re-test passed; `f932318` Fix Precision menu; `30be1fc` Professional rework: 900px nav collapse on all pages; `f7c8184` Fix M5 images / Precision mobile menu / strategy doc; `6f8d5a3` Fix brief form.
- Local tree has **no** `samples/technology/` directory and **no** file matching `*synapto*` anywhere outside `.git`. Local samples are automotive only: `samples/automotive/m5-unleashed/index.html`, `samples/automotive/precision-auto-care/index.html`.
- Commit `1c78234db49d280d3aba85794e2308a6e2bd69b2` is **not in the local object store** (`git cat-file -t` → "could not get object info"). The local clone has never fetched that branch.

### Remote branches (verified via `git ls-remote origin`, 2026-12-04 ~01:05 UTC)
| Ref | Commit |
|---|---|
| `HEAD` / `refs/heads/main` | `bd872ea9ac6920e24e5c616a652ee69bab9e6b48` |
| `refs/heads/feat/premium-evolution-project-brief` | **`1c78234db49d280d3aba85794e2308a6e2bd69b2`** ✓ matches brief |
| `refs/pull/7/head` | `1c78234db49d280d3aba85794e2308a6e2bd69b2` |
| `refs/pull/7/merge` | `fe9079566e4ec8759f02b2939a595cf6ec405e81` |
| `refs/heads/feat/contact-seo-accessibility-qa` | `5036b486b41a70d6fab0f07579e895fd26c6dc88` |
| `refs/heads/feat/m5-content-design-polish` | `cc1bfb34ff4a0ad5afb8465a861f344331b18321` |
| `refs/heads/feat/m5-rebuild` | `f44862237ed3a16e6c37580cc35593bff3edc75b` |
| `refs/heads/feature/automotive-samples-v1` | `cc502f0d52f485a28c5b1e1d6dac32f9ade945e0` |
| `refs/heads/feature/mirah-automation-foundation-v1` | `4bf0fdfde0210823715f6dd73039e27477b49d76` |
| `refs/heads/feature/mirah-homepage-experience-v2` | `cb79df500c0cd39d90844dd6680d468f6fc28466` |
| `refs/heads/feature/mirah-immersive-studio-v1` | `26662cf9415df3f093e8ed84f78daf9b19cdaf49` |

- **Branch `pilot/synapto-muse` does NOT exist** locally or remotely (absent from `git branch -a` cached refs and from the full `ls-remote` listing). The pilot branch still needs to be created; no conflict with an existing branch.
- **PR #7 is open, draft, and unmerged** (verified on its GitHub page, crawled 2026-12-04 01:05 UTC). Title: "Premium evolution: adaptive project brief and lead delivery". It does **not** merge the Synapto page alone — it is a site-wide corrective candidate (11 pages).

### ⚠️ Ref discrepancy — flag, do not resolve by guessing
The PR #7 description text states "Latest branch HEAD: `fb98acff682a228dd5aa6f649ae53dfee672cd4b`" and names a "public site/function code candidate" `663092d00739f372f2f94676adb407345f1f44c2`. `git ls-remote` at the same hour shows the branch tip as `1c78234…`. The description text is presumably stale (or refers to a later state), but the two sources disagree. **Treat `ls-remote` as authoritative for the ref; treat the file read via the GitHub blob view at that branch as the `1c78234` version.** The build team should re-confirm the branch tip before cutting the pilot branch from it.

### Git transport problem (environment finding)
- `git fetch origin` **hangs** in this environment: two attempts stalled for 60–100+ s with no output and were terminated. `git ls-remote origin` completes in ~1 s. A shallow single-branch fetch also failed, but only because of a lock (see below), so fetch slowness vs. lock contention could not be separated.
- A stale `.git/shallow.lock` (dated 2026-12-04 01:05) exists in the local clone and currently blocks any fetch. A concurrent fetch by another agent was observed running at the same time (`git fetch --depth 50 origin feat/premium-evolution-project-brief`, started 01:05), so the lock was **deliberately left in place** — do not delete it until that process is confirmed finished. After it clears, remove the lock before the next fetch or the fetch will fail with "Unable to create '.git/shallow.lock': File exists."
- Consequence for this audit: remote state was verified with `ls-remote` + GitHub web fetch, not with a local fetch. Local `origin/main` log was not refreshed.

### "Netlify production deployment `6b11fd58c4afb05accd1ad8d`" — UNVERIFIED, almost certainly not a commit
- It is **not a git object** in the local clone and does not appear in `ls-remote` (which lists refs, not deploys). It matches the shape of a Netlify deploy ID, not a commit.
- PR #7 names two Netlify deploys: preview `6b1023700efb012544ba9b3e` (manual CLI snapshot, no git `commit_ref`) and production `6b0e6c2ab1ddc1c3fea211bb` ("not routed to the public domain"). The brief's `6b11fd58…` matches **neither**. Its provenance could not be established from any source consulted. Treat it as an unverified deploy-ID fragment; do not cite it as a commit or as evidence of what is live.
- Whether the live Netlify page is byte-identical to `1c78234` is **UNVERIFIED** (no diff was performed; the live page text matches the branch file's copy, which is consistent but not proof).

---

## 2. Inaccessible resources (reported honestly, contents not invented)

| Resource | Result |
|---|---|
| Notion — MIRAH corporate reference `https://app.notion.com/p/42905304745a81319a71c00f96604fc1` | **HTTP 404 via text fetch.** Inaccessible from this environment (likely private/unshared). Contents unknown. |
| Notion — project record `https://app.notion.com/p/42c05304745a8189ba76fc05c6404f08` | **HTTP 404 via text fetch.** Inaccessible. Contents unknown. |
| GitHub tree `…/tree/main/samples/technology/synapto` | **HTTP 404** — correctly so: `samples/technology/` does not exist on `main`. The Synapto page lives only on the feature branch. |
| GitHub repo root | Accessible. `main` tree: `api/`, `docs/`, `samples/automotive/`, `services/`, `index.html`, `robots.txt`, `sitemap.xml`, `README.md`. Current commit `bd872ea9…`, 81 commits. |
| Live Synapto `https://mirah-digital.netlify.app/samples/technology/synapto/` | Accessible, HTTP 200 (crawled 2026-12-04 01:02 UTC). Full text captured; see §3. |
| GitHub blob `samples/technology/synapto/index.html` @ `feat/premium-evolution-project-brief` | Accessible. 476 lines, read in full; see §3–§4. |
| PR #7 page | Accessible. Open, draft, unmerged; see §5. |

No Notion content is reproduced or assumed anywhere in this audit.

---

## 3. Verified before-state — the previous Synapto (commit `1c78234`)

Single self-contained file: inline CSS + inline JS, no framework, no build step (consistent with the locked static stack in `STRATEGY_AND_DESIGN_SYSTEM.md`). Google Fonts (DM Sans + Manrope) via CDN link.

### Hero
- Full-width dark section (`.spatial-hero`, padding 56px/68px desktop) over a background image `/assets/images/synapto-preview.webp` (1100×614, `opacity:.22`, `aria-hidden`, decorative) under a radial scrim.
- Two-column grid: copy `.88fr` / constellation `1.12fr`, gap 28px. Eyebrow "AI systems · Spatial identity concept", H1 **"Intelligence, connected."** (second line gradient blue→violet→cyan, `clamp(46px, 6.4vw, 80px)`, letter-spacing −0.07em), one supporting paragraph, two CTAs ("Explore the identity", "View capabilities"), plus a fictional-concept note.
- Right column is the **interactive constellation**: a `<canvas>` with 6 positioned node buttons (Signal / Intelligence / Product / People / Insight / Systems) around a central "Synapse" core hub; pointer-move parallax; animated pulses travelling along edges; 22 ambient particles; a telemetry drawer (`role="status"`, `aria-live="polite"`) whose readout text and path badge update per selected node; keyboard support (arrows/Home/End, `role="tablist"`/`tab`, `aria-selected`); reduced-motion aware (static frame, `IntersectionObserver` pauses animation offscreen).
- Verdict on the idea: the constellation is a genuine interactive centrepiece, not a static illustration — but its visual language is the generic "connected nodes / network graph" the brief explicitly rejects, and the hero is still a two-column text-plus-visual composition.

### Sections (in order)
1. **Hero / constellation** (above).
2. **Capabilities** — three cards in a 3-column grid: "Applied intelligence", "Product architecture", "Connected systems". Each: a unicode glyph icon (✳ / ⌘ / ◌), one-line description. This is the conventional card row the brief criticises; copy is generic ("Explore AI experiences with clear human oversight…").
3. **The Synapto system (flow)** — two-column band, "From signal to something useful." Three numbered steps (01 Notice the signal / 02 Connect the system / 03 Make the next step clear), one line each.
4. **Brand identity system** — two-column: copy + 4 palette swatches (Midnight `#080d1f`, Blue `#5a9cff`, Violet `#9c79ff`, Mint `#69e4d1`) + type specimen ("synapto." Manrope Bold / DM Sans Regular); right side a "brand kit" panel containing one composite mockup image (`/assets/images/showcase-technology.webp`, 1000×558: business cards, rigid packaging, letterhead, envelope, mobile screen, laptop dashboard) plus two CSS-drawn business cards (front/back, `hello@synapto.example` / `synapto.example`).
5. **CTA band** — "Build a digital identity with a clear point of view." → links to MIRAH `/#contact`, plus a fictional-concept disclaimer.
6. **Footer** — "Synapto · Fictional concept by MIRAH Digital", footer nav, and two contact channels: **Company +1 (973) 370-4413 / info@mirahdigital.com** and **Direct · General Manager +1 (973) 330-7727 / sam@mirahdigital.com**.

### Identity (as built)
- **Mark:** a gradient rounded-square tile (blue→violet) containing a white line-glyph of connected nodes/branches (SVG paths, 24×24 viewBox). Wordmark: lowercase `synapto`, Manrope 800, in the header; `synapto.` (with violet full stop) in the type specimen and kit header.
- **Palette:** deep midnight `#080d1f` base, signal blue `#5a9cff`, synapse violet `#9c79ff`, connected mint `#69e4d1`. Dark-only design (`color-scheme: dark`); **no light version exists**.
- **Typography:** Manrope (display) + DM Sans (body) — the same two families as the MIRAH corporate site, so the Synapto page is typographically indistinguishable from MIRAH itself.
- **No favicon of its own:** `<link rel="icon" href="/assets/images/favicon.svg">` points at the shared MIRAH favicon. Whether that file exists on the branch is **UNVERIFIED** (not checked via tree fetch).
- **No logo lockups, no monochrome versions, no usage guidelines, no editable vector assets** beyond the single inline SVG glyph. No app-icon concept beyond the mark tile.
- **No og:image / twitter:image** (OG tags present, `twitter:card` is `summary`). Canonical points to `https://mirahdigital.com/samples/technology/synapto/` even though the page is served from Netlify — a canonical/OG URL mismatch vs. its actual host (same pattern flagged in the Nov 29 audit for other pages).

### Honesty / disclosure (good — keep this standard)
- Concept bar: "Fictional portfolio concept · No real AI product or service is offered."
- Hero note + closing disclaimer: no live AI backend, product claims, or customer metrics are represented. Contact details on mockups use reserved `.example` domains. JSON-LD `CreativeWork` correctly describes it as a fictional concept. This disclosure discipline is the one thing the redesign must preserve, not fix.

### Mobile (≤640px single breakpoint — from extracted source text)
- The media query collapses the capabilities to one column, the flow steps tighten, the identity stacks (`.business-cards` 1fr), and the CTA band goes block with a full-width button.
- **In the constellation, mobile is a deliberate re-composition, not a squash:** `.core-hub` is hidden, nodes become `position:static` in a 2-column grid (`min-height:56px`), canvas remains behind. That part is thoughtful.
- **But the extracted text shows no rule that (a) collapses the hero's two-column grid to one column, (b) hides the desktop `.links` nav, or (c) displays the `.menu-toggle` / defines a `.mobile-nav.open` state.** The base CSS has `.menu-toggle{display:none}` and `.mobile-nav{display:none}` with no visible open-state rule anywhere in the extracted text. Likewise `.identity` (2-col) and `.flow-layout` (2-col) have no mobile override visible.
- **⚠️ UNRESOLVED ANOMALY — do not treat as a confirmed defect yet.** The GitHub text extraction is lossy (it renders the line-number gutter as content and merges minified JS lines). It is possible rules were dropped in extraction. What can be said: *in the text available to this audit, the mobile nav has no verifiable open mechanism and the hero has no verifiable single-column rule.* This must be confirmed against the raw file (or a rendered mobile run) before the redesign cites it as a defect. It is, however, consistent with the brief's complaint about "mobile telemetry layout problems" and "misaligned interactive graphical elements" — the telemetry drawer and node layout are exactly the fragile area.
- A second anomaly in the same extracted text: the mobile-nav script references `nav`, `close`, and `toggle` with **no visible declarations** (`var nav` / `function close` searches return nothing in the extracted page). Same caveat — extraction may have dropped lines; a `ReferenceError` at load would break both the menu and the constellation (same IIFE), which would be a critical defect if real. **Must be verified against the raw file before being asserted.**
- The single breakpoint is 640px; the MIRAH standard is a 900px nav collapse (standardised 2026-11-27 after tablet-width headers overflowed). The Synapto page deviates from that standard — a verified structural difference, not an extraction artifact (the breakpoint value is unambiguous in the text).

### Performance / technical (source-level only — no measurements taken by this audit)
- One HTML file + 2 images + Google Fonts. No framework JS. `loading="lazy"` on the mockup image, `fetchpriority="high"` on the hero image. `prefers-reduced-motion` respected (animations/transitions disabled, static canvas frame). Skip link, semantic landmarks, visible `:focus-visible` outline, `aria-live` readout.
- Weights, Lighthouse scores, LCP/CLS: **not measured by this audit** (no live browser). See §5 for the previous team's own reported numbers.

---

## 4. Findings carried forward from the Nov 29 site audit (relevant to Synapto)

`~/workspace/mirah-audit-2026-11-29/AUDIT.md` audited `mirahdigital.com` (production `main @ bd872ea9`), not the Synapto branch, but these findings bear directly on it:

- **M-7 (phantom phone) — still present in Synapto.** The footer publishes `+1 (973) 370-4413` as the Company number with a `tel:` link, while Sam's known number is 973-330-7727 (listed here only as "Direct · General Manager"). The Nov 29 audit could not verify 370-4413 as a real monitored number and recommended displaying it only if real, otherwise deleting it. The Synapto page repeats the unverified number. The redesign must resolve this once: one verified public contact route, used identically everywhere.
- **M-10 (no og:image) — still present.** Synapto has OG/Twitter tags but no `og:image`/`twitter:image`; `twitter:card` is `summary`. Shared links render with no preview image.
- **M-6 (samples don't tie back to the studio) — partially addressed.** The Synapto page does link back to MIRAH (`/#portfolio`, `/#contact`, footer credit), better than the M5 page the audit criticised. Keep that bridge in the redesign.
- **Conflicting brand marks — corroborated in part.** The brief's "four conflicting brand marks" is the previous team's claim; this audit verifies at least three distinct marks in the live/branch corpus: (1) MIRAH's own pastel-gradient M system on the corporate homepage (`STRATEGY_AND_DESIGN_SYSTEM.md` tokens: ink `#10162D`, gradient blue→violet→magenta→orange, DM Sans/Manrope, 21–24px radius cards); (2) Synapto's blue-violet node-glyph mark; (3) the M5 "MIRAH Motors" sub-brand with its tricolor-stripe M (per AUDIT.md §S-3/PR #6 notes). A fourth distinct mark (Precision Auto Care's) was not separately verified here — the count of four is **not independently confirmed**, but the underlying problem (no single mark system) is real: Synapto's identity shares nothing with MIRAH's own identity except the two font families.
- **Design-system divergence.** The corporate design system (pastel gradients, light paper `#F7F8FC`, numbered rounded cards, 900px nav collapse, 64/48px section rhythm) and the Synapto page (dark midnight, blue-violet-mint, square-ish 10–14px radii, 640px breakpoint) are two different visual worlds. The Synapto page is the more distinctive of the two, but it is distinctive in a generic-tech way (dark + blue-violet + node graph = the default AI-startup look the brief rejects).
- **Stack lock.** `STRATEGY_AND_DESIGN_SYSTEM.md` locks the stack to static HTML/CSS/JS with no build step, and explicitly requires an explicit go-ahead before any framework migration (Next.js/React was previously proposed and deferred). The redesign should stay static unless that decision is formally revisited.

---

## 5. The previous team's own QA claims (PR #7 description — cited, not verified by this audit)

- `node --test`: 27 passed, 0 failed.
- Headless Edge: 66 screenshots (11 pages × 6 widths: 360, 390, 768, 1024, 1440, 1920), no horizontal overflow; mobile nav interactions passed.
- Local desktop Lighthouse 13.6.0: **92 Performance / 97 Accessibility / 96 Best Practices / 100 SEO** — explicitly "not a Netlify preview measurement".
- Netlify preview deploy `6b1023700efb012544ba9b3e` is ready but SSO-protected; "rendered preview inspection from this session remains blocked".
- Recommendation in the PR itself: **hold merge and production cutover** until authenticated preview review, delivery/Reply-To evidence, independent QA, and founder cutover decision.
- Rollback plan and evidence: `docs/PROJECT_BRIEF_PREVIEW_QA.md` and the MIRAH OS corrective-action record (not read by this audit — out of the Synapto scope, but the QA file is the place to check for the mobile-nav evidence).
- Note the tension: the PR claims mobile-nav interactions passed in headless Edge, while the extracted `1c78234` source text shows no verifiable mobile-nav open mechanism (§3, anomaly). These may concern different commits (the PR's tested candidate is described as `663092d…`, later than `1c78234`), or the extraction may be lossy. Either way, the redesign's QA must re-prove mobile nav from a rendered run at 360px, not from either claim.

---

## 6. What the redesign must beat (concrete bar)

1. **A hero that is not a two-column text-plus-visual and not a node graph.** The constellation is the previous team's best idea and still the weakest differentiator: dark background + glowing connected dots is the default AI-startup hero. The new hero needs its own object, its own geometry, and its own first-five-seconds idea.
2. **One mark system, used identically everywhere.** No more MIRAH-pastel-M vs. Synapto-node-glyph vs. M5-tricolor-M. One primary mark, one wordmark, light/dark/mono, favicon from the same mark, and the same mark on every print mockup. The new identity must be recognisable with the logo removed (signature geometry/pattern/typography doing the work).
3. **Mobile as a first-class composition, proven at 360px.** Single-column hero, working menu with a verifiable open/close mechanism, telemetry/readout legible without overlap, no horizontal overflow — demonstrated by rendered captures, not by a claim in a PR description. The 640px-only breakpoint and the 900px corporate standard must be reconciled deliberately.
4. **Identity that exists beyond one screen.** The old page has a palette (4 swatches), a type specimen (2 lines), and one composite mockup image. The new one needs: real lockups, mono versions, clear-space/minimum-size rules, a graphic language that generates patterns and layouts, and print applications built from the actual vector assets — not a single stock-style mockup image.
5. **Fix the contact-truth issues the old page inherited.** One verified public contact route (resolve the 370-4413 question); `og:image`/`twitter:image` present; canonical/OG URLs matching the actual host; no `.example` contact details presented as if they were real beyond clearly-labelled mockups.
6. **Keep what was actually good.** The disclosure honesty (fictional-concept labelling, no fabricated metrics/customers) is exemplary and must survive the redesign intact. The constellation's keyboard accessibility, `aria-live` readout, reduced-motion handling, and offscreen pause are the engineering standard to match or exceed — the new interaction must be at least this accessible.
7. **Beat the previous team's measured bar with measurements, not adjectives.** Their reported local desktop Lighthouse was 92/97/96/100. The redesign should report real measured scores (desktop + mobile, on the actual preview URL) and real rendered captures at 360/768/1440/1920 — including the before-state captures this audit could not produce without a live browser.

---

## 7. Unverified / open items (do not present as fact)

- Notion contents (both links 404 to the text fetcher).
- Whether live Netlify Synapto is byte-identical to commit `1c78234`.
- Provenance of deploy ID `6b11fd58c4afb05accd1ad8d` (not a git commit; matches no deploy ID found in PR #7).
- Whether branch tip is `1c78234` (ls-remote) or `fb98acf` (PR #7 description text) — discrepancy flagged in §1.
- Whether the mobile-nav JS/CSS in the `1c78234` file is complete or broken (extraction anomaly, §3).
- Whether `/assets/images/favicon.svg`, `/assets/images/synapto-preview.webp`, `/assets/images/showcase-technology.webp` exist on the branch (referenced by the page; existence not checked via tree fetch).
- Any rendered behaviour, performance score, or screenshot of the old page (no live browser used).
- Local working-tree status of `~/workspace/mirah-digital` (not captured).
- The exact count of "four conflicting brand marks" (three verified; fourth not separately confirmed).

---

## 8. Handover notes for the build team

- **Baseline to cut from:** `feat/premium-evolution-project-brief @ 1c78234db49d280d3aba85794e2308a6e2bd69b2` (confirm the tip first — see §1 discrepancy). Create `pilot/synapto-muse` from it; it does not exist yet. Do not touch `main` (`bd872ea9`) or the production site.
- **Fetch workaround:** `git fetch` hangs in this environment; `git ls-remote` works. If a local checkout of the branch is needed, clear the stale `.git/shallow.lock` only after confirming no other agent's fetch is running, then retry with a short `timeout` and a single-branch `--depth` fetch.
- **First verification before building:** fetch the raw `index.html` and settle the two §3 anomalies (mobile-nav declarations; mobile CSS rules). If they are real defects, they belong in the before/after evidence; if they are extraction artifacts, this audit's §3 mobile paragraph must be corrected, not quoted.
- **Before-state evidence gap:** this audit produced no rendered before-screenshots (text fetch only). The before/after comparison (§21 of the brief) still needs rendered desktop + mobile captures of the old page — that requires a live-browser run against the Netlify URL or a local serve of the branch file.

## Verification correction (Rio, 2026-12-03 20:09 EST — checked against the raw file)
- The two mobile-nav anomalies flagged as unresolved (§5) are **text-extraction artifacts, not defects**: the raw `synapto/index.html` (35,176 bytes, commit 1c78234…) contains a proper `@media(max-width:960px)` rule collapsing the hero to one column, hiding desktop links, showing `.menu-toggle`, and defining `.mobile-nav.open`; plus a `@media(max-width:640px)` block. Mobile nav is implemented.
- Pilot branch: created locally in a fresh shallow clone at verified commit `1c78234db49d280d3aba85794e2308a6e2bd69b2` as `pilot/synapto-muse` (clean tree). Not yet pushed.
- The stale `.git/shallow.lock` reported in the audit is gone; no git fetch processes running.
- `ls-remote` and the fresh clone agree the branch tip is `1c78234…`; the `fb98acff…` in PR #7's description text is stale description text, not the tip.
