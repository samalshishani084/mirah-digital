# MIRAH Digital — Engineering Corrective Action QA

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
