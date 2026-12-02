# MIRAH Digital — organized static site

## Structure
- `index.html` — main MIRAH website and portfolio entry point.
- `samples/automotive/m5-unleashed/index.html` — luxury personal-car concept.
- `samples/automotive/precision-auto-care/index.html` — repair and maintenance concept.

## Deployment
The project is a static HTML site deployed on Netlify. `netlify.toml` publishes the root directly; each Netlify Function declares its public API path and per-IP edge rate limit in its function configuration. No framework or build step is required.

## Tests
Run the API and Netlify routing checks with Node's built-in test runner: `node --test`. No package installation is required.


## MIRAH positioning and prototype boundaries
- MIRAH is positioned as an independent digital studio serving businesses across the United States.
- The website is a marketing prototype; portfolio entries are explicitly labeled fictional demonstration concepts.
- The contact form posts enquiries to `/api/contact` and uses Resend for email delivery to `info@mirahdigital.com` by default. Delivery requires `RESEND_API_KEY` and a verified sender in `MIRAH_FROM_EMAIL`, available to Netlify Functions. It does not create a CRM record.
- The assistant uses only the fixed NVIDIA free model through the server-side gateway when that credential is configured. Provider routing is hard-pinned to NVIDIA with no paid fallback. When it cannot connect, the site returns clearly labeled non-AI guidance.
- Do not publish privacy, security, performance, client, or service-delivery claims until they have been verified and approved.
- Production releases are gated on the documented automated, security, visual, and live-service checks. No DNS change, hosting migration, or paid service is part of this project.

## Internal delivery standard
- The mandatory project workflow, approval gates, asset integrity rules, visual quality criteria, QA evidence requirements, and definition of done are documented in [MIRAH Delivery Standard](docs/MIRAH_DELIVERY_STANDARD.md).
- The contact/SEO/accessibility Preview verification and release blockers are recorded in [QA Contact, SEO & Accessibility](docs/QA_CONTACT_SEO_ACCESSIBILITY.md).

## Notes
- Sample businesses are fictional demonstrations.
- The main-site enquiry form transmits the submitted project brief to the configured email provider; it does not store a CRM record. See [Contact email setup](docs/CONTACT_EMAIL_SETUP.md).
- Replace remote demo photography with licensed or client-owned images before commercial deployment.
- M5 Unleashed is an independent concept and is not affiliated with BMW.

## Foundation v1 — main-site rebuild (2026-11-27)
- Rebuilt `index.html` as a clean foundation: one stylesheet, one script, 575 lines / 48 KB. Removed 7+ layered CSS overrides, conflicting reveal/blur rules, and all dead AI-hero / device-mockup / particles / cursor-glow code for elements that did not exist in the HTML.
- Content is visible without JavaScript; the reveal effect can never hide or blur a section. Ticker, spacing, and mobile navigation fixed at the source level. No black floating controls exist in the site source. A toolbar seen during an older Vercel Preview was platform UI, not site content.
- Brand, copy, services, tabs, portfolio links, process, and the local-only contact brief are preserved. M5 and Precision Auto Care samples were fixed in a later pass (see QA report): M5 images are now verified Wikimedia Commons photographs with per-photo credits; Precision has a mobile menu and the same honest brief-form fix as the main site.

## Phase 03 — M5 implementation and static QA (2026-11-27)
- Rebuilt the M5 sample as an independent 2014 BMW M5 F10 concept page.
- Added keyboard skip navigation, visible keyboard focus, a named main landmark, responsive mobile section navigation, a caption for the technical table, and social-sharing metadata.
- Static source checks passed: document structure, language and viewport metadata, page title and description, skip link and main landmark, mobile navigation, all section anchor targets, no broken in-page anchor targets, image alt text on all five gallery images, reduced-motion support, technical-table caption, BMW independence disclaimer, and illustrative-image disclaimer.
- Historical Vercel Preview build completed successfully for commit `1dfd1f5be62fc58b9e433b826f619781694a7a0d` before the Netlify routing work.
- This branch now includes automated API and Netlify routing tests under `tests/`; run them with `node --test`.
- Manual visual testing across real mobile/desktop browsers, screen-reader testing, Core Web Vitals measurement, and live remote-image availability checks have not been performed in this environment; do not represent them as passed.
- Gallery and hero photography: UPDATED 2026-11-27 — all 9 images are now verified Wikimedia Commons photographs of BMW M5 F10 models, each used once, with licences verified via the Commons API and per-photo credits in the page footer (CC0, CC BY 2.0, CC BY-SA 3.0 / 4.0). The earlier mixed stock sources (bmwcoop / cstatic / ibsrv / encontracarros) were removed.
- The sample remains a concept, not an official BMW property. No Production deployment was made.
## Phase 04 — MIRAH AI Assistant (Preview only)
- Replaced the local keyword FAQ with a server-backed conversational assistant using Vercel AI Gateway.
- Added `api/assistant.js`; the gateway key is read only on the server from `AI_GATEWAY_API_KEY`.
- Selected `nvidia/nemotron-3.5-lightning-free`, verified in the live model catalog on 2026-11-30 as $0 input/output at that time. Model availability and terms can change; the provider may retain prompts/responses for model improvement.
- Added input validation, same-site origin checks, bounded chat history, safe text rendering, and best-effort in-memory rate limiting.
- Configure `AI_GATEWAY_API_KEY` for Netlify Deploy Preview or branch-deploy Functions only, then redeploy before testing. Do not add the key to Production or release without explicit owner approval.
- See [MIRAH Assistant setup](docs/AI_ASSISTANT_SETUP.md) for guardrails and Preview QA.
