# MIRAH Digital — Contact email setup

## What the website does

The main website posts the project enquiry to `/api/contact`, which `netlify.toml` routes to the Netlify Function at `netlify/functions/contact.js`. The endpoint validates the request, applies basic abuse controls, and sends the message through Resend to:

`info@mirahdigital.com` (or the optional `MIRAH_CONTACT_EMAIL` override)

The visitor's email address is used as the reply-to address, so replies can go directly to the person who submitted the form.

The endpoint does not save enquiries in a database or CRM.

## Netlify environment variables

The Netlify project `mirah-digital` needs these two variables for the contact function:

| Variable | Purpose | Netlify scope |
|---|---|---|
| `RESEND_API_KEY` | Private Resend API key used by the server function | Functions |
| `MIRAH_FROM_EMAIL` | Sender identity verified in Resend, e.g. a mailbox on the verified MIRAH domain | Functions |

Set these for the Deploy Preview or branch-deploy context being tested. Confirm the sender/domain is verified in Resend before a live send test. The current code defaults the recipient to `info@mirahdigital.com`; set `MIRAH_CONTACT_EMAIL` only if a different company-controlled inbox is intended. Never put the API key in HTML, JavaScript, GitHub, or a public issue. Production secrets and deploys are outside this preview task.

## Resend sender requirement

1. Sign in to Resend using the account that owns MIRAH's email-sending domain.
2. Verify `mirahdigital.com` (or the intended sending subdomain) in Resend and publish the DNS records Resend provides.
3. Create an API key with permission to send email.
4. Verify `info@mirahdigital.com` (or its sending domain) in Resend, then use `info@mirahdigital.com` as `MIRAH_FROM_EMAIL`.
5. Add both environment variables to the Netlify project `mirah-digital` with the Functions scope and the correct preview context.
6. Redeploy the Deploy Preview or branch deploy after the variables are added.

Do not use a made-up sender address: Resend must recognize it as a verified sender.

## Verification

- A valid form submission should return HTTP 200 only after Resend accepts the message.
- Missing environment variables return HTTP 503; the form must show an error, never a false success.
- Invalid fields return HTTP 400.
- Wrong-origin requests return HTTP 403.
- When `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` are configured, the API uses a shared 10-minute rate limit across serverless instances. If either variable is absent, it falls back to a best-effort in-memory limit, which is not shared across instances. Add the Upstash variables or equivalent edge/WAF protection before relying on distributed abuse controls in production.
- The API does not log the message body or the API key.

## Privacy and operations

The visitor is told not to include passwords, payment card data, or other sensitive information. Submitted details are sent to the configured email provider and delivered to the MIRAH recipient. No database or CRM storage is configured yet. Google Sheets CRM integration remains a separate follow-up and must not be implied by a successful email submission.

Before Production launch, send one controlled test enquiry from a separate email address and verify receipt and the reply-to behavior. Do not use a real customer's personal data for QA.
