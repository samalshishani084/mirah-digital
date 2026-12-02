# MIRAH Digital — Project Brief QA & Release Notes

## Scope
This change preserves the static HTML/CSS/JavaScript site and deploys its API through Netlify Functions. It adds a modular project brief experience, service-specific prompts, review summary, server-side validation, and routes lead notifications to the company inbox.

## Netlify preview and release status
- Branch: feat/premium-evolution-project-brief
- Target: main
- Preview deploy `6b0fc19d25ca281439270895` is ready at https://premium-evolution-preview--mirah-digital.netlify.app/ (Netlify branch-deploy context; two Functions deployed).
- The Netlify project requires team SSO for non-production deploys. The preview loaded in the authenticated browser session.
- The owner authorized a production publish for this release on 2026-12-02 once all release checks pass. Production is still on deploy `6b0e6c2ab1ddc1c3fea211bb`; no domain or production setting has changed.

## Environment variables
Required:
- RESEND_API_KEY
- MIRAH_FROM_EMAIL (a verified sender/domain in Resend)
- AI_GATEWAY_API_KEY (only if the assistant is to be enabled in the preview)

Optional:
- MIRAH_CONTACT_EMAIL (defaults to info@mirahdigital.com)
- UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (recommended for shared rate limiting across serverless instances; when configured, the API fails closed if the shared limiter is unavailable)

Set these in the Netlify project's environment settings with the Functions scope. Configure the relevant `deploy-preview` or branch context; do not copy preview-only secrets into Production as part of this work.

The connected Netlify site currently has `RESEND_API_KEY` and `MIRAH_FROM_EMAIL` configured. `RESEND_API_KEY` is currently not marked secret in Netlify environment metadata. `AI_GATEWAY_API_KEY` is absent, so the assistant returns its safe configuration fallback on Netlify. No real email or AI request was sent by these checks.

## Important delivery caveat
The API currently uses a process-local in-memory rate limiter. This is best-effort only in serverless deployments because instances do not share memory. Before treating it as robust production protection, configure a shared rate-limit store (for example Upstash Redis) or an equivalent edge/WAF rate limit. No paid service has been added or enabled by this change.

## Automated checks
- [x] `node --test` — 15 API, abuse-control, email-sanitization, assistant-gateway, Netlify-route, and project-brief source checks passed.
- [x] `node --check` — API handlers, Netlify function adapters, and project-brief script parse successfully.
- [x] `git diff --check` — no whitespace errors.
- [x] Netlify preview deploy — ready; both Functions are present and the API routes respond.

## Manual acceptance checklist
- [x] Confirm the Netlify branch deploy is ready; project configuration requires team SSO for non-production deploys.
- [x] Confirm all six service types and the exploratory option render their matching prompts.
- [x] Confirm required-field validation in the browser and API handler tests.
- [x] Confirm malformed URLs are rejected client-side.
- [x] Automated handler checks confirm rejection of invalid email, oversized body, unsupported service and invalid origin.
- [x] Automated honeypot test confirms that no email request is made for a filled honeypot.
- [ ] Confirm a controlled test enquiry reaches `info@mirahdigital.com` and Reply-To is correct. No real email was sent; live delivery remains unverified.
- [x] Confirm loading, success and failure messages use the form's `role="status"` / `aria-live="polite"` region (source assertion and review).
- [x] Confirm basic keyboard traversal from name to work email; a full assistive-technology review was not performed.
- [ ] Confirm mobile layout in a narrow browser viewport.
- [ ] Confirm the `RESEND_API_KEY` secret flag is corrected; Netlify metadata currently reports it as non-secret.
- [ ] Complete the two remaining release gates above before publishing to Production.
