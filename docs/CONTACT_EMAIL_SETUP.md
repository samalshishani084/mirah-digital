# MIRAH Digital — Contact email setup

## What the website does

The main website posts the project enquiry to `/api/contact`, served by the Netlify Function at `netlify/functions/contact.mjs`. The endpoint validates the request, applies abuse controls, and sends the message through Resend to:

`info@mirahdigital.com` (or the optional `MIRAH_CONTACT_EMAIL` override)

*(Note: Per the latest founder directive on 2026-12-03, the public website displays BOTH contact channels together — Company Contact `+1 (973) 370-4413` / `info@mirahdigital.com` and Direct Contact — General Manager `+1 (973) 330-7727` / `sam@mirahdigital.com` — while internal form delivery remains routed to `info@mirahdigital.com`.)*

The visitor's email address is used as the reply-to address, so replies can go directly to the person who submitted the form.

The endpoint does not save enquiries in a database or CRM.

## Netlify environment variables

The Netlify project `mirah-digital` needs these two variables for the contact function:

| Variable | Purpose | Netlify scope |
|---|---|---|
| `RESEND_API_KEY` | Private Resend API key used by the server function | Functions |
| `MIRAH_FROM_EMAIL` | Sender identity verified in Resend, e.g. a mailbox on the verified MIRAH domain | Functions |

Set these for the `production`, `deploy-preview`, and relevant `branch-deploy` contexts with Functions scope. Mark `RESEND_API_KEY` as a Netlify secret. Confirm the sender/domain is verified in Resend before a live send test. The code defaults the recipient to `info@mirahdigital.com`; set `MIRAH_CONTACT_EMAIL` only if a different company-controlled inbox is intended. Never put the API key in HTML, JavaScript, GitHub, or a public issue.

## Resend sender requirement

1. Sign in to Resend using the account that owns MIRAH's email-sending domain.
2. Verify `mirahdigital.com` (or the intended sending subdomain) in Resend and publish the DNS records Resend provides.
3. Create an API key with permission to send email.
4. Verify `info@mirahdigital.com` (or its sending domain) in Resend, then use `info@mirahdigital.com` as `MIRAH_FROM_EMAIL`.
5. Add both environment variables to the Netlify project `mirah-digital` with the Functions scope and the required deploy contexts. Mark `RESEND_API_KEY` as a secret.
6. Redeploy after changing the variables.

Do not use a made-up sender address: Resend must recognize it as a verified sender.

## Verification

- A valid form submission should return HTTP 200 only after Resend accepts the message.
- Missing environment variables return HTTP 503; the form must show an error, never a false success.
- Invalid fields return HTTP 400.
- Wrong-origin requests return HTTP 403.
- Netlify applies a shared per-IP function limit of four contact submissions per 120 seconds. The handler also keeps a hashed, best-effort per-instance limit for local runs. This uses the existing Netlify infrastructure and requires no paid add-on or external rate-limit store.
- The API does not log the message body or the API key.

## Privacy and operations

The visitor is told not to include passwords, payment card data, or other sensitive information. Submitted details are sent to the configured email provider and delivered to the MIRAH recipient. No database or CRM storage is configured yet. Google Sheets CRM integration remains a separate follow-up and must not be implied by a successful email submission.

Before Production launch, send one controlled test enquiry from a separate email address and verify receipt and the reply-to behavior. Do not use a real customer's personal data for QA.
