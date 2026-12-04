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
- Mobile navigation opened and closed with Escape at phone widths; homepage assistant opened, closed with Escape, and restored focus.
- Chrome route pass: 14 route titles loaded, no document-width overflow, and 0 console errors. No completed image load reported a broken image; static local-reference scan found no missing local image assets.
- Automated accessibility checks in the regression suite passed. Shared favicon, skip links, landmarks, touch targets, navigation names, and sample-page SVG labels were checked.

## Lighthouse 13.7.0 — local candidate

These reports were run against the isolated local build at `http://127.0.0.1:8788/`, not a hosted deploy.

| Page / device | Performance | Accessibility | Best practices | SEO | LCP | CLS |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Homepage / mobile | 88 | 100 | 100 | 100 | 1.3 s | 0 |
| Homepage / desktop | 100 | 100 | 100 | 100 | 0.4 s | 0.01 |
| M5 / mobile | 99 | 100 | 100 | 100 | 1.6 s | 0.004 |
| M5 / desktop | 100 | 100 | 100 | 100 | 0.5 s | 0.005 |

The M5 Lighthouse checks initially found two accessibility issues. The M5 action buttons now use dark text on the existing orange, the blue section labels have sufficient contrast, and the brand link uses its visible text as its accessible name. Final M5 Lighthouse runs report no accessibility findings.

## Hosted checks still pending

- The existing Netlify preview inspected during this work was not this candidate: its `/samples/technology/synapto-muse/` path redirected to the legacy `/samples/technology/synapto/` page and it still displayed “General Manager”. It was excluded from candidate approval.
- The candidate’s protected Netlify preview, live hosted browser checks, live contact email delivery/Reply-To, and live assistant behavior have not yet been verified in this report.
- Contact endpoint tests use mocked provider responses; they do not demonstrate actual email delivery.
- Production has not been changed. The existing production deploy remains available for rollback: `6b11fd58c4afb05accd1ad8d`.
