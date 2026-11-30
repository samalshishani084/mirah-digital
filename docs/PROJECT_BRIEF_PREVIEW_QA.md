# MIRAH Digital — Project Brief QA & Release Notes

## Scope
This change preserves the existing static HTML/CSS/JavaScript site and Vercel serverless contact endpoint. It adds a modular project brief experience, service-specific prompts, review summary, server-side validation, and routes lead notifications to the company inbox.

## Preview-only release
- Branch: feat/premium-evolution-project-brief
- Target: main
- Do not merge or promote to production until the owner approves.
- Vercel Preview deployment should be used for acceptance testing.

## Environment variables
Required:
- RESEND_API_KEY
- MIRAH_FROM_EMAIL (a verified sender/domain in Resend)

Optional:
- MIRAH_CONTACT_EMAIL (defaults to info@mirahdigital.com)
- UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (recommended for shared rate limiting across serverless instances; when configured, the API fails closed if the shared limiter is unavailable)

## Important delivery caveat
The API currently uses a process-local in-memory rate limiter. This is best-effort only in serverless deployments because instances do not share memory. Before treating it as robust production protection, configure a shared rate-limit store (for example Upstash Redis) or an equivalent edge/WAF rate limit. No paid service has been added or enabled by this change.

## Manual acceptance checklist
- [ ] Confirm Vercel Preview build succeeds.
- [ ] Confirm all six service types render appropriate prompts.
- [ ] Confirm required name, email, business and service fields validate.
- [ ] Confirm malformed URLs are rejected client-side.
- [ ] Confirm server rejects invalid email, oversized body, unsupported service and invalid origin.
- [ ] Confirm honeypot submissions are not emailed.
- [ ] Confirm a valid test enquiry reaches info@mirahdigital.com.
- [ ] Confirm Reply-To is the submitter's email.
- [ ] Confirm loading, success and failure states are announced accessibly.
- [ ] Confirm keyboard navigation and mobile layout.
- [ ] Confirm no production deployment or domain alias is changed before owner approval.
