# MIRAH Digital — Engineering Corrective Action QA (ENG-002 history + ENG-003 update)

> The original ENG-002 record below is preserved as historical evidence. The latest verified corrective work and contact-route diagnosis are recorded in the [MIRAH-ENG-003 resolution](#mirah-eng-003-resolution).

**Task:** MIRAH-ENG-002
**QA reference:** MIRAH-QA-PILOT-001
**Date:** 2026-12-02
**Candidate branch:** `feat/premium-evolution-project-brief`
**Code candidate:** `663092d00739f372f2f94676adb407345f1f44c2` on the existing branch, PR #7. Later branch commits update QA documentation only; public site and function files remain unchanged.
**Status:** Corrective changes pass local automated and responsive checks. A fresh Netlify preview is ready, but SSO blocks rendered preview inspection and the independent inspector run was cancelled. Production release is **not ready**.

## Changes in this corrective pass

- Converted the homepage “Explore the experience” control into a working contact anchor.
- Added shared footer/navigation styles and aligned all 11 pages with the approved company email, phone, and slogan.
- Added solid mobile menu surfaces, 44px minimum touch targets, accessible toggle labels, Escape-to-close, and focus restoration where applicable.
- Added consistent footer links and explicit fictional-concept labels across the six portfolio pages while preserving the approved AutoFix Pro and Synapto visual directions.
- Reconciled `sitemap.xml` with all 11 existing public HTML routes and aligned canonical/OG metadata.
- Added release-integrity regression coverage and extended browser visual coverage to all 11 pages.
- Added 24 service-page screenshots; refreshed all route screenshots at 360, 390, 768, 1024, 1440, and 1920px.

## Verification completed locally

- `node --test`: **27 passed, 0 failed**.
- Headless Edge responsive audit: **66 screenshots** (11 pages × 6 widths); all routes returned HTTP 200, no horizontal overflow was detected, and mobile navigation open/close, solid background, focus return, and touch-size checks passed.
- Visual review: homepage, website-design service, AutoFix Pro, and Synapto mobile captures were reviewed. Distinct approved portfolio identities remain intact.
- Lighthouse CLI 13.6.0, current local desktop homepage: **Performance 92, Accessibility 97, Best Practices 96, SEO 100** (measured 2026-12-02 13:33 UTC). This is a local static-server measurement, not a Netlify preview score. The new mobile Lighthouse invocation did not produce a report; no current mobile Lighthouse score is claimed. Earlier pre-correction mobile metrics are historical only.
- `git diff --check`: passed before documentation changes; rerun before commit.
- Security header configuration and function validation/rate-limit behavior are covered by existing automated tests. Live preview headers/functions still require authenticated preview access.

## Infrastructure reconciliation (read-only)

- Public `https://mirahdigital.com/` and `https://www.mirahdigital.com/` resolve to the Vercel production deployment. The apex returned HTTP 200 with `Server: Vercel`; `www` redirected to apex. DNS currently includes Vercel A records (`64.29.17.1`, `216.198.79.1`) and a Vercel `www` CNAME. No DNS changes were made.
- Vercel project `mirah-digital` has the custom domains. Its observed production deployment is commit `bd872ea9ac6920e24e5c616a652ee69bab9e6b48` on `main`; a branch preview for corrective commit `663092d...` is ready but SSO protected.
- Existing Netlify site `mirah-digital` (site ID `5718174b-ef5a-493f-9f5e-ca6d911de876`) has ready production deploy `6b0e6c2ab1ddc1c3fea211bb`; `mirah-digital.netlify.app` serves Netlify. Netlify is not currently serving the public custom domain based on observed DNS and response headers.
- Therefore there is no single already-approved release candidate serving the public domain. PR #7 remains open and draft with its corrected candidate pushed. The Netlify preview is a manual CLI deploy snapshot and has no Git `commit_ref`.
- No production publish, merge, DNS edit, hosting change, or SSO protection change was made. Do not merge PR #7 or cut over DNS as part of this task.

## Contact email and secrets

- Function source uses `RESEND_API_KEY` and `MIRAH_FROM_EMAIL` server-side, defaults recipient to `info@mirahdigital.com`, sanitizes submitted data, and sets the provider `Reply-To` to the validated enquiry email. Automated tests verify the intended message and `Reply-To` values.
- The one authorized synthetic test enquiry was already sent to the old Vercel production endpoint; it returned `accepted:true`, but a search of the controlled inbox did not find the receipt. **Do not send another test as part of this pass.** Actual delivery and received `Reply-To` remain unverified.
- Netlify metadata marks `RESEND_API_KEY` secret, but it is scoped to `builds`, `functions`, and `runtime`. The secret value was not retrieved. Existing scope cannot be narrowed through the available metadata update; replacing it safely requires an authorized rotated credential. `MIRAH_FROM_EMAIL` exists, but its value and Resend sender/domain verification could not be established without approved credential/account access.
- Public DNS TXT currently shows SPF `v=spf1 include:_spf.porkbun.com ~all` and DMARC `v=DMARC1; p=none;`. No Resend DKIM record was established by the read-only query. This is not proof of sender verification.
- Send a new controlled end-to-end enquiry only after the sender/domain and secret scope are resolved, and only with explicit renewed authorization. Confirm the inbox receipt and its Reply-To header before release.

## Preview, auth, AI and independent QA

- Netlify project access controls require SSO for non-production previews. Direct rendered-page access from this session was unavailable; keep SSO enabled. Consequently, rendered preview QA, live function checks, and preview Lighthouse cannot be claimed from this session.
- Fresh Netlify preview `6b1023700efb012544ba9b3e` is **ready** at [the protected preview URL](https://6b1023700efb012544ba9b3e--mirah-digital.netlify.app/), context `deploy-preview`. Deployment metadata lists `assistant` and `contact` functions. This CLI snapshot has no Git `commit_ref`; all 21 staged public files were SHA-256 compared with the checkout at `09ec593...` with zero mismatches. The documentation-only commit after staging did not alter deployed files.
- Team SSO is required for non-production previews. Direct browser access could not retrieve the rendered site from this session. Keep SSO enabled. Consequently, rendered preview QA, live function checks, and preview Lighthouse cannot be claimed.
- Vercel status on commit `663092d...` reports success for its protected branch preview; no GitHub Actions workflow runs were configured for the commit.
- The assistant has a deterministic English/Arabic fallback clearly labeled as non-AI. No authorized Netlify gateway credential was verified; live AI responses are not claimed.
- The MIRAH QA Inspector was asked to verify the exact code candidate in a new Antigravity conversation; Antigravity returned “User cancelled agent execution” after six seconds. No independent report is claimed. Do not allow concurrent project edits or weaken SSO.

## Release and rollback plan

1. The corrective commit was pushed to the existing branch and PR #7 remains open/draft; no merge was performed.
2. A fresh SSO-protected Netlify preview is ready. Authenticate through the approved SSO path, then verify all 11 routes, contact form validation/error states, assistant fallback, headers, and mobile/tablet/desktop behavior.
3. Resolve sender verification and function-only Resend key scope, then obtain authorization for one controlled E2E message. Confirm delivery and received Reply-To.
4. The MIRAH QA Inspector was asked to re-verify the exact candidate in a new Antigravity conversation, but execution returned “User cancelled agent execution” after 6 seconds. No independent report is claimed; rerun the inspector before release.
5. Founder decision required before DNS cutover or production change. Reconcile the intended hosting target first: public domain currently points to Vercel while MIRAH's operating baseline identifies Netlify as primary.
6. Before any eventual cutover, record current DNS values and the ready Netlify candidate. Rollback plan: restore the recorded Vercel apex A records and `www` CNAME at the DNS provider if an approved cutover fails. This is a plan only; no DNS change has been executed.

## Recommendation and blockers

**Recommendation: hold production release.** Local code and responsive checks pass, but current preview access, external email receipt/Reply-To, Resend sender verification/key scope, independent inspector review, and founder direction for the Vercel-to-Netlify domain cutover remain open. No deployment, DNS or paid-service change should be made until those gates are satisfied.

**Elapsed time:** The task start timestamp was not recorded in the preserved checkpoint, so exact end-to-end elapsed time cannot be reconstructed without guessing. The local desktop Lighthouse run is timestamped 2026-12-02 13:33 UTC; later preview and documentation updates followed it.

## MIRAH-ENG-003 resolution — 2026-12-02

### Confirmed failure and root cause

- The founder reproduced the defect on the protected preview after completing both project-brief steps: the final submission displayed “Your enquiry could not be sent right now.”
- Netlify observability for 2026-12-02 09:12 ET records a POST to `/api/contact` returning **404**, `text/html`, 1,928 bytes, with **no function invocation** and no function operations. The request therefore never reached the Resend integration; this failure is not evidence of a Resend rejection or sender-authentication failure.
- The previous `netlify/functions/contact.js` and `assistant.js` wrappers were CommonJS exports with `exports.config`. Netlify's local function builder emitted the functions but omitted both custom paths and rate limits from its manifest. The code called `/api/contact`, while the deployed function remained at its generated default route.
- Replaced those wrappers with native ESM Fetchable functions (`contact.mjs`, `assistant.mjs`) that export `config` and bridge to the existing API handlers. Netlify `functions:build` now reports `/api/contact` and `/api/assistant`, with per-IP limits of 4 and 8 requests per 120 seconds, respectively. The business logic, validation, sanitizer, recipient, and `Reply-To` payload are retained.

### Corrections and local verification

- Added API security headers to assistant responses; the contact handler already sets the same headers.
- Assistant panel now becomes `inert` while closed, closes on Escape, and restores focus to its launcher. Its UI and API continue to label the no-key response as basic non-AI guidance.
- Strengthened shared navigation-link selectors so 44px touch heights survive page-level CSS specificity. Mobile menus retain their soft translucent backdrop.
- Added skip links and focusable main landmarks to all four service pages; added matching Twitter sharing metadata.
- Removed duplicate M5 image `loading` attributes and ensured decorative Synapto SVGs are hidden from assistive technology.
- Added regression tests for function routes/rate-limit config/headers, assistant keyboard behavior, service metadata and skip links, duplicate HTML attributes, and SVG labeling.
- Latest automated run: **31 passed, 0 failed** (`node --test`). `git diff --check` passed before the final source-only SVG correction; rerun before commit.
- Headless Edge screenshot sweep completed for 11 routes at 360, 390, 768, 1024, 1440, and 1920px (66 captures). All reported content widths fit their viewports; mobile navigation open/close/focus return and assistant Escape/focus return passed. Refreshed artifacts are in `qa-artifacts/`.
- Visual samples reviewed: homepage, AutoFix Pro, and Synapto at 390px. Their current images preserve MIRAH's approved colorful identity and the two concepts' distinct automotive and technology directions.

### Email, AI, deployment, and independent review status

- No new email was sent. This task makes a controlled test conditional on approval for sending; the previous synthetic send was accepted by the old Vercel endpoint but no receipt was found. The request log now establishes that the failed Netlify preview submission stopped at routing before Resend. Actual inbox delivery and received `Reply-To` are still unverified.
- No credential value was read or logged. Historical Netlify metadata reported `RESEND_API_KEY` as secret with broad scopes (`builds`, `functions`, `runtime`); this task did not rotate or alter it. The sender/domain verification state still requires authenticated Resend account evidence.
- Live AI is not claimed. A no-key assistant request receives honest English/Arabic non-AI help; live preview gateway credentials/responses remain unverified.
- Netlify draft deploy `6b102ec7eb7999527a6a13d6` is ready at [the SSO-protected preview](https://6b102ec7eb7999527a6a13d6--mirah-digital.netlify.app/). The CLI uploaded 21 public files and two functions under `deploy-preview`; deploy metadata confirms `/api/contact` and `/api/assistant`, 4/8 requests per 120 seconds, per-IP aggregation, Node 24, and `state: ready`. The manual deploy has no `commit_ref`; it was built from source at commit `aacc332` and staged from the same checkout.
- Founder-authenticated Chrome session confirmed the preview remained Private and loaded all 11 HTML routes with correct titles, canonical/OG URLs, exactly one main landmark, and no horizontal overflow. All four service pages also return Twitter metadata. The two API routes returned the expected JSON `405 Method not allowed` to safe GET checks, and Netlify observability confirms each invoked its corresponding function. No contact POST was sent.
- Preview assistant returned **Basic guidance · not AI** to both English and Arabic test prompts. Live AI is not verified. Browser console had no errors.
- The shell's unauthenticated HTTPS attempt was blocked by this execution environment; the preview itself was reviewed in the founder-authenticated Chrome session. SSO was not disabled or bypassed.
- No production deploy, PR merge, DNS edit, or hosting cutover was performed. PR #7 remains open and draft.
- Independent Antigravity QA returned a source-level conditional pass for ENG-002. MIRAH-ENG-003 changes must be returned to the Inspector after the final commit and preview are fixed; no new independent verdict is claimed yet.

### Release recommendation and remaining actions

**Not ready for production.** The confirmed routing bug is fixed in source and the ESM function bundle is verified locally, but the updated deployment still needs live route/header checks, protected-preview review, independent QA, and a controlled inbox test with explicit send approval after sender configuration is verified. Continue to hold merge, production deployment, and DNS changes until founder approval.

Rollback remains the existing Netlify deploy rollback to the previous published deploy. Do not change Vercel/DNS as part of this corrective task.

**Elapsed execution:** approximately 36 minutes as of 2026-12-02 14:51 UTC. The preserved checkpoint did not record a precise start time, so end-to-end elapsed time is approximate.

## MIRAH-ENG-003 final verification follow-up — 2026-12-02 15:42 UTC

This entry supersedes earlier test counts and preview recency statements above where they conflict.

- Branch `feat/premium-evolution-project-brief` is clean and pushed at `3aac37fa31a64c71792578c298e6045eb664da4d` (`fix: finish MIRAH QA corrective findings`). The existing PR #7 remains open and draft; GitHub currently reports `mergeable: false`. No merge or production action was performed.
- Re-ran `node --test`: **33 passed, 0 failed**. Syntax checks for the browser audit, both API handlers, project-brief script, and both Netlify ESM functions passed; `git diff --check` passed.
- Re-ran `node tests/browser-visual-audit.mjs`: **66 screenshots** across 11 pages and 360/390/768/1024/1440/1920px. No horizontal overflow or failing navigation/assistant interaction check was reported. Four dynamic screenshot files were restored after the run to avoid incidental image-only changes; the committed screenshot evidence remains available under `qa-artifacts/`.
- Netlify deployment inventory was checked again. Latest ready protected preview remains `6b102ec7eb7999527a6a13d6` ([preview](https://6b102ec7eb7999527a6a13d6--mirah-digital.netlify.app/)), titled `MIRAH-ENG-003 corrective candidate aacc332`. It is **stale** relative to commit `3aac37f`. Available Netlify connector operations are read-only for deploy inventory/details; no CLI/package manager or authorized create-deploy tool is available in this environment. No new deployment was claimed, and SSO protection remains enabled.
- Incident request `01M8VHK339J2E3PJHZ4CYFJF7G` at `2026-12-02T14:12:30.953505859Z` (09:12 ET) returned HTTP **404** from `/api/contact` on old deploy `6b1023700efb012544ba9b3e`, without a function invocation. Therefore that failure stopped at routing and does not identify a Resend rejection. Native ESM routed functions are fixed in source and locally tested, but no new live POST was sent.
- No email was sent in this pass. Actual inbox delivery and received `Reply-To`, Resend sender/domain verification, and safe function-only secret scope remain unverified. No secret values were read. Live AI remains unverified; the bilingual fallback is explicitly non-AI.
- The latest Antigravity independent review for `3aac37f` has not been received. Source-level findings are covered by local regression checks, but no new independent verdict is claimed. The previous preview's SSO 401 prevents treating it as visual verification of this commit.
- No production deploy, DNS update, paid service, public exposure, credential change, or PR merge was made. Existing Netlify production and the recorded previous deploy remain the rollback reference; no rollback was required.

**Current recommendation: hold release.** Required before release: an SSO-authenticated preview built from this exact commit, independent QA re-verification, authenticated Resend configuration evidence, and an explicitly authorized controlled enquiry followed by inbox and Reply-To confirmation. GitHub still reports PR `mergeable: false`; a read-only `git merge-tree --write-tree FETCH_HEAD HEAD` simulation against the freshly fetched base `bd872ea9ac6920e24e5c616a652ee69bab9e6b48` completed without content conflicts. Reconcile the GitHub status before any future merge. Founder approval remains required for production cutover/DNS decisions.

**Elapsed time:** approximately 27 minutes from the preserved execution-session start at 15:15:36 UTC to this verification timestamp. The original broader task's start was not recorded, so total wall-clock elapsed for the full corrective effort cannot be stated precisely.

## MIRAH-ENG-003 Antigravity completion & QA remediation — 2026-12-02 23:45 UTC

- **Code & build fixes applied on `feat/premium-evolution-project-brief`:**
  - Hardened `netlify/functions/contact.mjs` and `netlify/functions/assistant.mjs` to fall back to `new URL(request.url).host` when `request.headers.host` is absent on Fetchable Function `POST` requests, and updated `docs/CONTACT_EMAIL_SETUP.md` to reference `contact.mjs`.
  - Added `scripts/build-public.mjs` and updated `netlify.toml` (`command = "node scripts/build-public.mjs"`, `publish = "dist"`) plus `.gitignore` (`dist/`) so Git-connected Netlify builds publish only public web files and do not expose `api/`, `docs/`, `tests/`, `qa-artifacts/`, or `scripts/`.
  - Added `signal: AbortSignal.timeout(8000)` to upstream `fetch()` calls in `api/contact.js` and `api/assistant.js`.
  - Remediated independent `MIRAH-QA-001` findings: raised WCAG 2.1 contrast on secondary/disclosure copy (`.optional`, `.exp-content p`, `.form-note`, `.assistant-note`, service `.brandname small`), added `tabindex="-1"` to `<main id="main">` on `index.html` and all 6 portfolio concept pages, added `assets/images/favicon.svg` + `<link rel="icon">` across all 11 pages, added matching `twitter:title` and `twitter:description` metadata on all 6 portfolio pages, and updated `assets/js/project-brief.js` so pressing `Enter` on Step 1 advances to Step 2 review.
- **Verification:**
  - `node --test`: **35 passed, 0 failed** (including ESM `POST` wrapper checks, `AbortSignal` timeout checks, `dist/` staging integrity, favicon/landmark/Twitter metadata across all 11 routes).
  - Headless Edge visual & functional audit (`dist/` + ESM functions): **66/66** viewports (11 routes × 360/390/768/1024/1440/1920px) passed with zero horizontal overflow, zero console/page errors, working two-step project brief error surfacing when unconfigured, and working English/Arabic non-AI assistant fallback (`Basic guidance · not AI`).
- **Updated protected preview:** Deploy `6b10ada7e1519c5155b18528` (`https://6b10ada7e1519c5155b18528--mirah-digital.netlify.app`), `context: deploy-preview`, `state: ready`. Netlify metadata confirms `/api/contact` (`4/120s` per IP, `runtimeAPIVersion: 2`) and `/api/assistant` (`8/120s` per IP, `runtimeAPIVersion: 2`) on `nodejs24.x`. Unauthenticated `HEAD` returns HTTP `401` (Team SSO protection intact).
- **DNS & Email status:** Read-only DNS check confirms `send.mirahdigital.com` CNAME -> `send.forge.rmta.net`, SPF TXT, DKIM TXT (`resend._domainkey.send.mirahdigital.com`), and `_dmarc.mirahdigital.com` (`p=none`). `MIRAH_FROM_EMAIL` is `MIRAH Digital <notifications@send.mirahdigital.com>`; `RESEND_API_KEY` remains secret with `builds, functions, runtime` scopes. No credential rotation, test email send, PR merge, production deploy, or DNS cutover was executed (all require founder approval).

## MIRAH-ENG-004 Email Delivery Diagnostics & Logo Scaling — 2026-12-02 23:57 UTC

- **502 Investigation (`6b10ada7e1519c5155b18528` at `23:50 UTC`):**
  - Netlify observability for `01M8WJN8BAWV6K0XGRBJAEW6TT` (`23:50:24.874Z`, 699ms) and `01M8WJNT0DD2HRB3YTYTV8NGQA` (`23:50:42.957Z`, 136ms) confirms `POST /api/contact` invoked the `contact` function and returned `502` `application/json`.
  - Function logs showed only empty `INFO` lines because `api/contact.js` lacked `console.error` logging on non-2xx Resend responses or fetch exceptions. Because `RESEND_API_KEY` (`****************wYdR`) is a protected Netlify secret (`is_secret: true`) and CLI `env:get` returns masked output only, Resend's raw upstream status/message could not be read retroactively from logs without sending a new request or accessing the Resend dashboard.
  - Read-only checks confirm `MIRAH_FROM_EMAIL` (`MIRAH Digital <notifications@send.mirahdigital.com>`), `RESEND_API_KEY` presence in `deploy-preview` (`2026-12-02T10:24:26Z`), and DNS for `send.mirahdigital.com` (`send.forge.rmta.net` CNAME/SPF/MX + `resend._domainkey.send.mirahdigital.com` DKIM).
- **Changes implemented:**
  - Updated `api/contact.js` to trim `RESEND_API_KEY` / `MIRAH_FROM_EMAIL` and emit sanitized, zero-PII/zero-secret logs (`[MIRAH_CONTACT_RESEND_ERROR]`, `[MIRAH_CONTACT_RESEND_EXCEPTION]`, `[MIRAH_CONTACT_RESEND_OK]`) with email/token redaction so any Resend rejection status, `x-request-id`, `name`, `code`, and sanitized `message` appear immediately in Netlify function logs.
  - Increased the MIRAH Digital header logo by ~40% on `index.html` (`svg` `64x47` desktop / `56x41` mobile, `MIRAH` `25px` / `22px`, `DIGITAL` `11px` / `9.5px`, responsive `navlinks` gap at `<=1060px`) and all 4 service pages (`svg` `62x42`, `MIRAH` `24px`, `DIGITAL` `11px`).
  - Increased the AutoFix Pro header logo on `samples/automotive/autofix-pro/index.html` (`brand-mark` `50x50` desktop / `44x44` mobile, wordmark `21px` / `18px`).
- **Existing-resource fallback evaluation (no paid commitments):** If Resend cannot be repaired after inspecting the Resend dashboard / sanitized log, the lowest-friction zero-cost options already in the stack are (a) a founder-owned Google Workspace Apps Script web-app relay calling `MailApp.sendEmail({ to, replyTo, subject, body, htmlBody })`, or (b) enabling Netlify Forms (`extraFeatures.forms` is currently `"not enabled"`). Keeping Resend remains preferable if key/domain verification is confirmed.
- **Verification & Updated Preview:** `node --test` passed **35/35**; `git diff --check` passed; targeted headless Edge logo checks passed across `360px`, `920px`, `1024px`, and `1440px` with zero overflow and zero wrapped nav links. Updated protected preview deployed at `https://6b10b057fda5c8c993a64664--mirah-digital.netlify.app` (`6b10b057fda5c8c993a64664`, `state: ready`, SSO HTTP `401` intact).

## MIRAH-LAUNCH-001 Production Deployment & Domain Cutover Readiness — 2026-12-03 04:59 UTC

- **Preview E2E Email Confirmation (Founder):** Request `01M8WSM1CKVMA9QXGS8SQP132V` (`2026-12-03T01:52:05Z`, `813ms`) returned HTTP `200` on preview `6b10caf8b943021b77db3899` with `[MIRAH_CONTACT_RESEND_OK] {"status":200,"requestId":"a63eee13ab72612b-CMH"}`, delivered to `info@mirahdigital.com` Inbox (not Spam), and founder confirmed receipt of reply.
- **Live Browser Defect Caught & Fixed:** Live browser QA on `https://mirah-digital.netlify.app/` caught Netlify's bottom-right `"Powered by Netlify"` badge overlapping `"Ask MIRAH"` (`right: 22px; bottom: 22px`). Moved `.assistant-launch` and `.assistant-panel` to bottom-left (`left: 22px` desktop / `14px` mobile) in `index.html`; re-verified `node --test` (**35/35**), deployed to Netlify production (`6b10f665f49c3e1e0950586e`, `https://mirah-digital.netlify.app`) and synced protected preview (`6b10f713af5cf3002911056f`, `https://6b10f713af5cf3002911056f--mirah-digital.netlify.app`).
- **Live Netlify Production Verification (`https://mirah-digital.netlify.app`):**
  - All 11 HTML routes, `/sitemap.xml`, `/robots.txt`, and `/assets/images/favicon.svg` return HTTP `200` with `_headers` security policies (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Strict-Transport-Security`, `Content-Security-Policy`).
  - `GET /api/contact` returns `405` (`Allow: POST`); `POST /api/contact` with `{}` returns `400` validation JSON.
  - `POST /api/assistant` returns `200` `mode: "fallback"` in both English and Arabic.
  - Live Playwright/webview browser verification confirmed normal pointer clicks open `"Ask MIRAH"` cleanly at `1440x900` (1,077.8px badge clearance) and `390x844` (35.8px badge clearance), with English/Arabic fallback replies under `"Basic guidance · not AI"` and `0` console errors.
- **DNS Baseline & Rollback Procedure (Preserved):**
  - Current `mirahdigital.com` DNS (Porkbun NS): Apex `A` `64.29.17.1`, `216.198.79.1` (Vercel); `www` `CNAME` `21c52ace10425a82.vercel-dns-017.com` (Vercel); `MX` `1 smtp.google.com`; `TXT` SPF `include:_spf.porkbun.com ~all` + 2 Google site-verification tokens; `_dmarc` `p=none`; `send.mirahdigital.com` CNAME `send.forge.rmta.net`; `resend._domainkey.send.mirahdigital.com` TXT DKIM.
  - **Rollback:** Revert Netlify published deploy to `6b0e6c2ab1ddc1c3fea211bb` in Netlify UI and/or keep/restore Porkbun `A` (`64.29.17.1`, `216.198.79.1`) and `www` `CNAME` (`21c52ace10425a82.vercel-dns-017.com`) pointing to Vercel (`bd872ea`) while preserving all MX/SPF/DKIM/DMARC/Google verification TXT records.
- **Remaining Account-Owner Actions (Blocked on External Auth / Secret Transfer):**
  1. Copy the working Resend sending key (`****************aJ6F`) into Netlify **Production** context for `RESEND_API_KEY` (currently still `****************wYdR`; Netlify API masks secrets and cannot transfer across contexts).
  2. Mark PR #7 Ready & Merge into `main` on GitHub (`mergeable: true`, `mergeable_state: "clean"` — held to avoid triggering Vercel `main` auto-deploy prior to cutover).
  3. Add `mirahdigital.com` + `www.mirahdigital.com` in Netlify Dashboard (**Domain management**) and update Porkbun DNS (`@` `A` -> `75.2.60.5` or `ALIAS` -> `apex-loadbalancer.netlify.app`; `www` `CNAME` -> `mirah-digital.netlify.app`), preserving all mail/Google TXT records, then verify HTTPS + run one controlled `mirahdigital.com` production enquiry test + submit sitemap in Google Search Console.

## MIRAH-LAUNCH-001 Founder Contact & Logo Correction — 2026-12-03 05:22 UTC

- **Public direct contact updated across all 11 HTML routes, JSON-LD metadata, `api/assistant.js`, `assets/js/project-brief.js`, and tests:**
  - Public phone: `+1 (973) 330-7727` (`tel:+19733307727`)
  - Public email: `sam@mirahdigital.com` (`mailto:sam@mirahdigital.com`)
  - Elevated `.contact-details` card styling in `index.html` and prominent `.mirah-footer-contact` links in `assets/css/navigation-accessibility.css`.
  - **Internal form delivery preserved:** `api/contact.js` continues delivering enquiries internally to `info@mirahdigital.com` with `Reply-To` unchanged and no Resend credential changes.
- **MIRAH Digital logo enlarged (~30% additional scale):**
  - `index.html`: `83x61` SVG / `32px` wordmark / `13px` subtitle on desktop (`nav` `98px`); `72x53` SVG / `27px` wordmark / `11px` subtitle on mobile (`<=650px`, `nav` `88px`).
  - `services/*/index.html`: `80x55` SVG / `31px` wordmark / `13.5px` subtitle (`nav` `98px`).
- **Live Netlify production deployment & verification:**
  - Deployed to Netlify production: `6b10fc7410235dac70f301bd` (`https://mirah-digital.netlify.app`, `state: ready`, `context: production`).
  - `node --test`: **35 passed, 0 failed**; `git diff --check`: passed; `dist/` grep for legacy public phone/email (`370-4413`, `info@mirahdigital.com`): **0** matches.
  - Live `POST /api/assistant` on `https://mirah-digital.netlify.app` returned `sam@mirahdigital.com` and `+1 (973) 330-7727` in both English and Arabic (`mode: "fallback"`).
  - Live headless Edge captures on `https://mirah-digital.netlify.app/` at `1440x900` and `390x844` verified `0` horizontal overflow, `0` wrapped nav links, `0` console errors, enlarged logo (`83x61` desktop / `72x53` mobile), and visible direct contact cards and footer links.

## MIRAH-LAUNCH-001 Dual-Channel Contact Correction — 2026-12-03 05:31 UTC

- **Mandatory ADD (not replace) contact display implemented across all 11 HTML pages, JSON-LD `contactPoint`, `api/assistant.js`, `assets/js/project-brief.js`, `docs/CONTACT_EMAIL_SETUP.md`, and test suite:**
  - **Company Contact:** `+1 (973) 370-4413` (`tel:+19733704413`) and `info@mirahdigital.com` (`mailto:info@mirahdigital.com`)
  - **Direct Contact — General Manager:** `+1 (973) 330-7727` (`tel:+19733307727`) and `sam@mirahdigital.com` (`mailto:sam@mirahdigital.com`)
  - Rendered side-by-side in labeled responsive `.contact-card` blocks on `#contact` and stacked labeled `.mirah-footer-channel` rows across all page footers.
  - Preserved enlarged MIRAH Digital header logo (`83x61` desktop / `72x53` mobile; `80x55` on service pages) and internal `api/contact.js` delivery to `info@mirahdigital.com` with `Reply-To`.
- **Live Netlify production deployment & verification:**
  - Built public output (`node scripts/build-public.mjs`) and verified `node --test`: **35 passed, 0 failed**, `git diff --check`: passed.
  - Deployed to Netlify production: `6b10fe7519777acd77f303d9` (`https://mirah-digital.netlify.app`, `state: ready`, `context: production`, functions: `contact`, `assistant`).
  - Live API checks on `https://mirah-digital.netlify.app`: `GET /api/contact` (`405`), empty `POST /api/contact` (`400`), and `POST /api/assistant` in English & Arabic (`200`, `mode: "fallback"`) returned both Company (`info@mirahdigital.com`, `+1 (973) 370-4413`) and General Manager (`sam@mirahdigital.com`, `+1 (973) 330-7727`) channels.
  - Live headless Edge captures at `1440x900` and `390x844` verified `0` horizontal overflow, `0` wrapped nav links, `0` console errors, `83x61` / `72x53` header logo, and all 4 `tel:` / 4 `mailto:` links rendered cleanly across contact cards and footer.

## MIRAH-LAUNCH-FINAL Portfolio Polish, Accessibility Contrast & Production Verification — 2026-12-03 06:24 UTC

- **AutoFix Pro visual & form polish (`samples/automotive/autofix-pro/index.html`, `assets/images/autofix-pro-hero.webp`, `qa-artifacts/autofix-pro-*.png`, `tests/portfolio.test.js`):**
  - Replaced the flat SVG car wireframe placeholder in `.hero-art` with an AI-generated editorial automotive diagnostics bay WebP asset (`assets/images/autofix-pro-hero.webp`, `1200x805`, `58,294` bytes, `RIFF...WEBP`), gradient scrim, and full-width `.output-wrap` styling (`44px` copy button touch target).
  - Updated responsive screenshot matrix `qa-artifacts/autofix-pro-*.png` (`360px`–`1920px`) and added WebP/imagery regression assertions in `tests/portfolio.test.js`.
- **Accessibility & main-thread polish (`assets/css/navigation-accessibility.css`, `index.html`):**
  - Removed washed-out footer label/subtitle opacity (`0.82` / `0.85`) in `assets/css/navigation-accessibility.css`, raising homepage Lighthouse Accessibility from `97` to **`100`** on desktop and mobile (`color-contrast` passing cleanly).
  - Deferred initial `onScroll()` call via `requestAnimationFrame` in `index.html` to avoid synchronous initial layout reflow.
- **Final frozen production deploy & verified metrics (`https://mirah-digital.netlify.app`):**
  - Netlify production deploy ID: `6b110a859ef5386790723ac7` (`state: ready`, `context: production`, functions: `contact`, `assistant`).
  - `node scripts/build-public.mjs`: staged clean `dist/`; `node --test`: **35 passed, 0 failed**; `git diff --check`: passed.
  - All 11 live routes verified on desktop (`1440x900`) and mobile (`390x844`) with `0` horizontal overflow, `0` console errors, dual contact channels active across all pages, working English/Arabic `"Basic guidance · not AI"` assistant fallback, interactive tabs, and AutoFix Pro local demo summary.
  - **Measured Lighthouse 13.7.0 (`https://mirah-digital.netlify.app`):**
    - Homepage desktop (`6b110a859ef5386790723ac7`): **Performance 99 / Accessibility 100 / Best Practices 100 / SEO 100 / Agentic Browsing 100**.
    - Homepage mobile (`6b110a859ef5386790723ac7`, throttled headless Edge emulation): **Performance 78 / Accessibility 100 / Best Practices 100 / SEO 100 / Agentic Browsing 100** (note: `total-blocking-time` / `mainthread-work-breakdown` under CPU-throttled emulation is the sole exception below the `90+` mobile performance target).
    - AutoFix Pro desktop (`6b110621f64081c1292a0fc1`): **Performance 100 / Accessibility 100 / Best Practices 100 / SEO 100**; AutoFix Pro mobile: **Performance 93 / Accessibility 100 / Best Practices 100 / SEO 100**.
- **Post-QA responsive & origin-routing final fix (`6b110f8ea70db9001769dfd9`):**
  - Eliminated 1px mobile horizontal overflow on `AutoFix Pro` (`samples/automotive/autofix-pro/index.html`) when a visible browser scrollbar is present by setting `width: 100%; aspect-ratio: 3 / 2;` and `min-height: 0` at `max-width: 640px`, and refreshed `qa-artifacts/home-*`, `service-*`, and `autofix-pro-*` PNGs.
  - Updated `Synapto` (`samples/technology/synapto/index.html`) CTA hrefs (`Discuss a digital identity`, `Start a project conversation`) to `/#contact` so navigation stays on the active site origin prior to custom-domain DNS cutover.
  - Redeployed Netlify production (`6b110f8ea70db9001769dfd9`, `https://mirah-digital.netlify.app`) and verified **35/35** tests passing (`node --test`).
