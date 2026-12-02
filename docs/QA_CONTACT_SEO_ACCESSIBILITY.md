# QA Report — Contact, Technical SEO, and Accessibility

Historical report for the Vercel Preview listed below, before this branch's Netlify routing change. Its Vercel environment-variable statements, old recipient `sam@mirahdigital.com`, performance snapshot, and untested items are historical and do not describe the current Netlify candidate. Current contact destination is `info@mirahdigital.com`; current evidence and remaining delivery/key-scope blockers are tracked in [Project Brief Preview QA](PROJECT_BRIEF_PREVIEW_QA.md).

Date: 2026-11-28  
Environment: Vercel Preview (not Production)  
Preview commit: `779a6b0476751da50d32a43c2d50b4e3a9c7f25d`  
Preview URL: https://mirah-digital-36f9edejc-samalshishani084.vercel.app

## 1. Deployment and route checks

| Check | Result |
|---|---|
| Vercel Preview build | DONE — READY |
| Homepage and 6 secondary pages | DONE — HTTP 200 |
| `/sitemap.xml` | DONE — HTTP 200 |
| `/robots.txt` | DONE — HTTP 200 |
| `/api/contact` GET behavior | DONE — HTTP 405 with `Allow: POST` |

## 2. Technical SEO

| Check | Result |
|---|---|
| Canonical URL present on all 7 HTML pages | DONE |
| `og:url` present on all 7 HTML pages | DONE |
| Canonical and `og:url` match on all 7 pages | DONE |
| Sitemap includes all 7 public pages | DONE |
| Robots file references the sitemap and allows crawling | DONE |

The sitemap includes the homepage, four service pages, and both automotive demonstration pages.

## 3. Static accessibility checks

| Check | Result |
|---|---|
| Images with missing `alt` attributes | 0 found |
| Duplicate HTML IDs | 0 found |
| Broken in-page anchor targets | 0 found |
| Link arrows not hidden from assistive technology | 0 found |
| Decorative logo marks and menu glyphs | Marked `aria-hidden` |
| Decorative ticker | Marked `aria-hidden` |
| Form labels and live status region | Present |
| Reduced-motion CSS | Present on the homepage and both samples |

These are source-level checks. A real screen-reader and keyboard-only test has not been performed.

## 4. Contact form

The browser form now submits JSON to `/api/contact`. The server validates required fields, checks the request origin, includes a honeypot and lightweight per-instance rate limit, and sends via Resend. The visitor sees success only after Resend accepts the message.

**BLOCKED — live email delivery is not configured.** `MIRAH_FROM_EMAIL` is now configured in the existing Vercel project for Preview and Production as `info@mirahdigital.com`. The remaining blocker is `RESEND_API_KEY` (Sensitive), which must be added securely in Vercel. Also confirm `info@mirahdigital.com` or its domain is verified in Resend. The recipient is fixed to `sam@mirahdigital.com`. Until the API key is configured and the sender is verified, the endpoint intentionally returns HTTP 503 and the form displays a failure message rather than claiming delivery.

A controlled POST test and confirmation of actual inbox receipt are therefore NOT TESTED.

## 5. Performance and responsive review

UTF-8 HTML source-size snapshot from the Preview response (raw HTML only; not compressed transfer size):

| Page | HTML source |
|---|---:|
| Homepage | 176,689 bytes |
| Website Design | 8,453 bytes |
| Website Improvement | 8,398 bytes |
| Local SEO | 8,524 bytes |
| AI Workflow Automation | 8,570 bytes |
| M5 Unleashed sample | 450,923 bytes |
| Precision Auto Care sample | 16,366 bytes |

The M5 sample is substantially larger because it contains embedded image data. The homepage also contains embedded image data. These are candidates for a separate image-delivery optimization pass.

Responsive CSS breakpoints are present:
- Homepage: 900px, 650px, and 380px, plus reduced-motion handling.
- Service pages: 720px.
- Automotive samples: 900px / 850px and 620px, plus reduced-motion handling.

**NOT TESTED:** Lighthouse/PageSpeed scores, Core Web Vitals (LCP, INP, CLS), real-device mobile layout, touch behavior, cross-browser visual comparison, and real screen-reader operation. The available Preview fetch confirms server responses and source structure but does not provide a rendered-browser performance measurement. No scores are claimed.

## 6. Release status

- Production was not changed.
- Preview is ready for review.
- Production release remains pending email-provider configuration, a successful real POST/inbox test, browser/mobile QA, and final acceptance.
