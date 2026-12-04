# MIRAH Digital — Local Release Verification

Date: 2026-12-04 (UTC)

## Candidate and baseline

- Source archive: `mirah-digital-final-release-e37d722e.zip`
- Archive SHA-256: `2490ea191f921fc4de96c706bb558f4e165089baa88b0bddbfca0497ffd761e5`
- Archive check: 261 entries decompressed and CRC-verified; no unsafe paths, encrypted entries, or CRC errors.
- Homepage baseline: `1c78234db49d280d3aba85794e2308a6e2bd69b2`.
- Release branch: `codex/mirah-final-release-2026-12-04`.

## Local build and regression checks

- `node scripts/build-public.mjs`: passed.
- `node --test`: 35 passed, 0 failed.
- Public build: 14 canonical routes (homepage, six portfolio samples, seven service pages); the legacy `/samples/technology/synapto/` route redirects to `/samples/technology/synapto-muse/` and is excluded from the public build.
- Static local-reference scan: 14 HTML pages, 0 missing local assets or links.
- Shared favicon: one exact asset on all 14 public routes; SHA-256 `1fb7e1c08ae489071e26244e1b8415260c4eac1437e47fedbde6922cf1bf9927`.
- Founder contact labels use “Founder & Managing Director”; both official company and direct contact channels remain present.

## Browser and accessibility checks

- Edge responsive audit: 14 routes × six viewport widths (360, 390, 768, 1024, 1440, 1920 px), 84 screenshots; no horizontal overflow or viewport mismatch.
- Hosted Chrome route pass: all 14 canonical URLs loaded at 1680 px and 390 px; no horizontal overflow, no completed broken image loads, and no browser console errors or warnings. The hosted homepage’s three portfolio cards loaded local images at 1000 px natural width.
- The corrected M5 hero image and supporting assets loaded. Its phase selector updated the heading, telemetry, and phase state.
- The mobile navigation opened, followed its Services link, and closed. The hosted homepage and all seven service pages share the same MIRAH SVG mark, 83 × 61 px rendered size, Manrope wordmark, and DM Sans descriptor.
- `/samples/technology/synapto/` returned to the canonical `/samples/technology/synapto-muse/` route; the page title and canonical link match the redesigned Synapto page.
- Both official contact channels and “Founder & Managing Director” appear in the hosted contact section and footer.
- The two-step hosted contact form reached its success state using clearly marked internal test data. The email arrived at `info@mirahdigital.com`; the received `Reply-To` was `qa@example.com`. Received headers reported SPF, DKIM, and DMARC pass. This live delivery check is separate from mocked provider regression tests.
- MIRAH Assistant answered a public-services question. The live UI identified its mode as “Basic guidance · not AI”; the configured NVIDIA model was unavailable, and the disclosed fallback responded successfully.
- Automated accessibility checks in the 35-test regression suite passed. Shared favicon, skip links, landmarks, touch targets, navigation names, and sample-page SVG labels were checked.

## Hosted preview

- Protected Netlify deploy: `https://6b125cf6acf909ca8dd1aa83--mirah-digital.netlify.app/`.
- Deploy ID: `6b125cf6acf909ca8dd1aa83` (ready, deploy-preview context; 59 public files and two functions).
- The deploy is on the existing `mirah-digital` Netlify project. Its non-production SSO protection remained enabled during verification.
- The same deployment is now served by the stable Netlify site URL `https://mirah-digital.netlify.app/` (HTTP 200, `Server: Netlify`). Netlify still reports `deploy-preview` context and no Git commit reference for this upload.
- Public build inspection found 14 canonical routes, no duplicate Synapto page, no external Unsplash references, and no internal Markdown/PDF documentation or QA evidence. Internal QA artifacts remain in the repository only.

## Lighthouse 13.7.0 — local candidate

These reports were run against the isolated local build at `http://127.0.0.1:8788/`, not a hosted deploy. Latest mobile reports are `home-mobile-final-2026-12-04.json` and `service-website-design-mobile-final-2026-12-04.json`.

| Page / device | Performance | Accessibility | Best practices | SEO | LCP | CLS | TBT |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Homepage / mobile | 96 | 100 | 96 | 100 | 1.6 s | 0 | 190 ms |
| Website Design / mobile | 95 | 100 | 96 | 100 | 1.4 s | 0 | 0 ms |
| M5 / mobile | 99 | 100 | 100 | 100 | 1.6 s | 0.004 | — |
| M5 / desktop | 100 | 100 | 100 | 100 | 0.5 s | 0.005 | — |

The final M5 Lighthouse checks report no accessibility findings. The local Lighthouse runner could not reach Google Fonts due to its network restriction, and the CLI returned a nonzero cleanup status after Windows denied termination/removal of its temporary Chrome process; the generated JSON reports contain the scores above. The hosted route pass itself reported no console errors or warnings.

## Remaining issues and rollback

- The custom production URL `https://mirahdigital.com/` still returns the earlier Vercel site (HTTP 200, `Server: Vercel`, old homepage title, and external Unsplash references). Its Synapto redesigned URL is not present on that host.
- Read-only DNS results show apex A records `64.29.17.1` and `216.198.79.1`, `www` CNAME `21c52ace10425a82.vercel-dns-017.com`, and Porkbun authoritative nameservers. DNS has not been cut over to Netlify; no DNS records were modified.
- The live assistant currently uses its disclosed non-AI guidance fallback because the NVIDIA model is unavailable; this fallback answered the verification question.
- Lighthouse scores above are from the local candidate build. A browser-side hosted Lighthouse run was not recorded.
- Prior Netlify production deploy `6b11fd58c4afb05accd1ad8d` remains available for rollback. To restore that Netlify version, open the existing `mirah-digital` project’s Deploys, select that deploy, and republish it. This does not change DNS.
