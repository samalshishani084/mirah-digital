# MIRAH Assistant — AI Gateway integration

## Runtime

- Browser UI: the floating assistant in `index.html`.
- Server endpoint: `POST /api/assistant` in `api/assistant.js`.
- Provider gateway: Vercel AI Gateway, OpenAI-compatible Chat Completions endpoint.
- Model: `nvidia/nemotron-3.5-lightning-free` (verified in the live AI Gateway model catalog on 2026-11-30; listed at $0 input and output at verification time).
- Authentication: server-only `AI_GATEWAY_API_KEY`; never expose it to browser code.

## Vercel configuration

Add `AI_GATEWAY_API_KEY` as a Sensitive environment variable for Preview only while testing. A new Preview deployment is required after adding or changing environment variables. Do not add it to Production until the owner explicitly approves a production release.

The selected model is currently listed as free, but availability, provider terms, limits, and model pricing can change. Its catalog entry states that the provider may retain prompts and responses for model improvement. The assistant therefore tells visitors not to submit passwords, payment details, or confidential information.

## Guardrails

- The server accepts only POST requests from the MIRAH site and its Vercel preview hosts.
- It accepts only user/assistant text messages, limits message size and history, and applies a best-effort per-instance IP rate limit (8 requests per 10 minutes).
- The system prompt limits the assistant to approved MIRAH service facts and forbids invented prices, packages, guarantees, client results, or certifications.
- The browser renders model output as text, not HTML.
- API keys and provider error details are never returned to the browser.
- Rate limiting is best-effort in-memory protection and is not distributed across Vercel instances. Add a shared rate limiter or suitable Vercel Firewall rule before relying on production abuse protection.

## Preview verification checklist

1. Confirm the Preview deployment has `AI_GATEWAY_API_KEY` configured.
2. Open the Preview URL and ask a question about services.
3. Ask a pricing question; confirm the assistant does not invent a price.
4. Ask in Arabic; confirm it responds in Arabic.
5. Ask an unrelated question; confirm it stays within scope and offers the company contact.
6. Confirm missing/invalid gateway credentials produce a safe fallback message.
7. Inspect AI Gateway Logs and usage after a test request. The first live test spends no money on the currently free model, but verify the model's current pricing and provider terms before ongoing use.

## Not yet implemented

- Persistent conversation storage or CRM integration.
- Human handoff/live agent inbox.
- Shared/distributed rate limiting.
- Analytics or per-visitor identity.
- Production deployment.
