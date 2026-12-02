# MIRAH Digital — Release QA Evidence

**Status:** Release candidate validated locally; production release gates remain open.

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
- Removed the optional Upstash dependency; no paid service was added.

## Secrets and email

- Netlify environment metadata now reports `RESEND_API_KEY` as **secret**. The credential value was not read or printed. It remains scoped to the reported `builds`, `functions`, and `runtime` contexts; it is not returned by metadata.
- A filename-only repository scan found no Resend, OpenAI-style, or Vercel credential patterns in tracked source. No credential values are documented here.
- `MIRAH_FROM_EMAIL` is present in Netlify metadata, but its value and Resend sender verification were not exposed by the connected tools.
- A real controlled enquiry has **not yet** been submitted. Inbox delivery and its `Reply-To` header therefore remain unverified.
- Automated handler tests confirm validation, sanitation, honeypot suppression, provider error behavior, and the intended `Reply-To` value.

## Assistant

- Netlify does not expose the existing Vercel AI Gateway credential value to this workspace, so it was not copied or rotated.
- Vercel's free NVIDIA model was tested directly in English and Arabic at reported cost $0. These tests do not establish that the website is connected to the model.
- The website currently uses its explicit English/Arabic non-AI fallback when no usable gateway credential is present. No paid model or automatic paid fallback is configured.

## Automated checks

- `node --test`: **20 passed, 0 failed**.
- `node --check`: API handlers, Netlify wrappers, and browser visual-audit script passed.
- `git diff --check`: passed; Git emitted only expected LF-to-CRLF working-copy notices for edited HTML/tests.
- Portfolio/source checks cover all six concept routes, canonical/index metadata, sitemap entries, fictional disclaimers, keyboard navigation, reduced motion, API route configuration, and security headers.

## Responsive and visual review

The headless Edge audit saved 26 screenshots in `qa-artifacts/`:

- Homepage: 360, 390, 768, 1024, 1440, and 1920px.
- AutoFix Pro and Synapto: all six widths above.
- M5 Unleashed, Precision Auto Care, Luma Family Clinic, and Sorella Table: 360px and 1440px.

All captured screenshots have the requested pixel dimensions. The browser audit measured `documentElement.scrollWidth` and `body.scrollWidth` against the usable viewport (`clientWidth`); no horizontal overflow was found. Manual image review covered all six concepts on mobile and desktop. AutoFix Pro retains its black/orange automotive direction; Synapto retains its blue/violet technology identity. Concept pages do not claim real services or customer results.

Repeatable command (requires the local site at port 8787 and Edge):

```sh
node tests/browser-visual-audit.mjs
```

## Lighthouse measurements

Measured against the local static candidate with Lighthouse CLI 13.6.0. Category scores are 0–100:

| Profile | Performance | Accessibility | Best Practices | SEO |
| --- | ---: | ---: | ---: | ---: |
| Mobile homepage | 79 | 97 | 96 | 100 |
| Desktop homepage | 97 | 97 | 96 | 100 |

The mobile Performance target (90+) is **not met locally**. The report attributes the gap primarily to a 630ms Total Blocking Time, 2.4s First Contentful Paint, 2.4s Largest Contentful Paint, and render-blocking requests. Netlify CDN compression/caching were not part of this local measurement. Re-measure the deployed preview before deciding whether another code change is required. Raw JSON reports are stored under `qa-artifacts/lighthouse-home-*.json`.

## Deployment and release gates

- Current production deploy observed through Netlify: `6b0e6c2ab1ddc1c3fea211bb` (ready).
- Existing preview deploy `6b0fc19d25ca281439270895` is ready but predates these local changes and is not evidence for this candidate.
- Existing PR #7 is on the feature branch; local changes still need a release commit and push.
- Do not merge or publish until the following evidence is recorded:
  1. Deploy the current candidate preview and verify the deployed commit and Functions.
  2. Submit one controlled enquiry and confirm receipt at `info@mirahdigital.com`, including `Reply-To`.
  3. Re-run Lighthouse on the deployed preview and address significant failures.
  4. Check the preview's form, assistant fallback, links, and layouts.
  5. Update and merge PR #7 after required checks pass.
  6. Publish to Netlify production, then verify `https://mirahdigital.com` and the deployed commit.
  7. Update MIRAH OS in Notion with final evidence, deployment ID, commit, limitations, and rollback instructions.

Rollback target remains the previously published deploy `6b0e6c2ab1ddc1c3fea211bb`. Do not change DNS or hosting settings.
