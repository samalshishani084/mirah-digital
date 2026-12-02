# MIRAH Digital — Release QA Evidence

**Status:** Locally validated release candidate; preview, email receipt, merge, and production gates remain open.

**Date:** 2026-12-02

**Branch:** `feat/premium-evolution-project-brief`
**Rollback baseline:** Netlify production deploy `6b0e6c2ab1ddc1c3fea211bb`

## Candidate changes

- Updated the approved MIRAH Digital slogan and company contact information.
- Clearly labeled all six website portfolio entries as fictional concepts.
- Rebuilt the AutoFix Pro and Synapto concept pages as distinct responsive experiences.
- Added bilingual deterministic assistant guidance that is labeled as non-AI when the gateway is unavailable.
- Pinned the optional gateway model to NVIDIA's free model and provider; paid provider fallback is disabled.
- Added Netlify Functions per-IP limits (4 contact requests and 8 assistant requests per 120 seconds), request validation, sanitization, anti-honeypot behavior, and security headers.
- Extracted the M5 WebP hero/gallery images into shared static assets; the homepage HTML is now 71,288 bytes and the M5 showcase HTML is 18,634 bytes. The M5 hero loads eagerly with high fetch priority; offscreen gallery assets are lazy-loaded.
- Aligned the homepage footer with the approved slogan and corrected the M5 concept link to the official `info@mirahdigital.com` inbox.
- Improved measured low-contrast text colors and the wordmark's accessible name; homepage and M5 mobile audits report zero color-contrast failures.
- Removed the optional Upstash dependency; no paid service was added.

## Secrets and email

- Netlify environment metadata now reports `RESEND_API_KEY` as **secret**. The credential value was not read or printed. It remains scoped to the reported `builds`, `functions`, and `runtime` contexts; it is not returned by metadata.
- A filename-only scan found no Resend, OpenAI-style, or Vercel credential patterns in the source tree. No credential values are documented here.
- `MIRAH_FROM_EMAIL` is present in Netlify metadata, but its value and Resend sender verification were not exposed by the connected tools.
- Exactly one synthetic controlled enquiry was submitted to the then-current production endpoint at `https://mirahdigital.com/api/contact`; it returned HTTP 200 with `accepted:true`. This endpoint was the old production deploy, not the release candidate.
- A search of the connected `info@mirahdigital.com` Gmail account, including `in:anywhere`, found no matching enquiry. Inbox delivery and its `Reply-To` header remain **unverified**. Do not resend the test message.
- Automated handler tests confirm validation, sanitation, honeypot suppression, provider error behavior, and the intended `Reply-To` value; these tests do not prove provider delivery.

## Assistant

- Netlify does not expose the existing Vercel AI Gateway credential value to this workspace, so it was not copied or rotated.
- Vercel's free NVIDIA model was tested directly in English and Arabic at reported cost $0. These tests do not establish that the website is connected to the model.
- The website currently uses its explicit English/Arabic non-AI fallback when no usable gateway credential is present. No paid model or automatic paid fallback is configured.

## Automated checks

- `node --test`: **22 passed, 0 failed**.
- `node --check`: API handlers, Netlify wrappers, and browser visual-audit script passed.
- `git diff --check`: passed after the current source and QA updates.
- Portfolio/source checks cover all six concept routes, canonical/index metadata, sitemap entries, fictional disclaimers, internal route and anchor links, keyboard navigation, reduced motion, API route configuration, and security headers.

## Responsive and visual review

The refreshed headless Edge audit saved 42 screenshots in `qa-artifacts/`, covering all seven pages at every requested width:

- Homepage and all six concepts (M5 Unleashed, Precision Auto Care, Luma Family Clinic, Sorella Table, AutoFix Pro, and Synapto): 360, 390, 768, 1024, 1440, and 1920px.

All captured screenshots have the requested pixel dimensions. The browser audit measured `documentElement.scrollWidth` and `body.scrollWidth` against the usable viewport (`clientWidth`); no horizontal overflow was found. Manual image review covered all six concepts on mobile and desktop. AutoFix Pro retains its black/orange automotive direction; Synapto retains its blue/violet technology identity. Concept pages do not claim real services or customer results. Screenshots were regenerated after moving the M5 concept images out of the HTML document.

Repeatable command (requires the local site at port 8787 and Edge):

```sh
node tests/browser-visual-audit.mjs
```

## Lighthouse measurements

Measured against the final local static candidate with Lighthouse CLI 13.6.0. Category scores are 0–100. Homepage scores were repeated after the final contact/slogan updates. M5 page scores were measured after extracting its four WebP images.

| Profile | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobile homepage | 94 | 100 | 96 | 100 |
| Desktop homepage | 94 | 100 | 96 | 100 |
| Mobile M5 Unleashed | 93 | 100 | 96 | 100 |
| Desktop M5 Unleashed | 95 | 100 | 96 | 100 |

All four measured local profiles met the Performance 90+, Accessibility 95+, Best Practices 95+, and SEO 95+ targets. The mobile color-contrast audit reports zero failures on both the homepage and M5 Unleashed. The earlier 79-point homepage run exposed a 630ms Total Blocking Time and a 195 KB initial document; after extraction the homepage scored 94 mobile with a 71 KB document. Netlify CDN compression/caching were not part of these local measurements. Re-measure the preview after deploying the follow-up commit. Current raw reports: `lighthouse-home-mobile-final.json`, `lighthouse-home-desktop-final.json`, `lighthouse-m5-mobile.json`, and `lighthouse-m5-desktop.json` under `qa-artifacts/`.

## Deployment and release gates

- Current production deploy observed through Netlify: `6b0e6c2ab1ddc1c3fea211bb` (ready).
- Candidate preview deploy `6b0ff948272ee74a2d5f9b93` is ready with `assistant` and `contact` Functions, but it represents commit `2cba31c` before the image extraction. Team SSO returns HTTP 401 to unauthenticated access, so deployed UI, Function behavior, and preview Lighthouse remain unverified.
- Existing PR #7 points to pushed release commit `2cba31c50c218cbde3b3377cfb16c2f80270e9c6`, remains a draft, and is mergeable. The image extraction and refreshed QA evidence require a follow-up commit and push.
- Do not merge or publish until the following evidence is recorded:
  1. Push the follow-up commit and deploy a preview that matches it.
  2. Authenticate to preview SSO; then verify deployed layouts, links, form and assistant behavior, Functions, and preview Lighthouse.
  3. Resolve email delivery and `Reply-To` verification. The single authorized test was accepted by the old endpoint but no receipt was found; do not send another test enquiry.
  4. Update PR #7, confirm required checks, mark it ready, and merge.
  5. Publish to Netlify production, then verify `https://mirahdigital.com` and the deployed commit.
  6. Update MIRAH OS in Notion with final evidence, deployment ID, commit, limitations, and rollback instructions.

Rollback target remains the previously published deploy `6b0e6c2ab1ddc1c3fea211bb`. Do not change DNS or hosting settings.
