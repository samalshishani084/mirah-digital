# MIRAH Assistant — AI Gateway integration

## Runtime

- Browser UI: the floating assistant in `index.html`.
- Server endpoint: `POST /api/assistant` in `api/assistant.js`.
- Provider gateway: Vercel AI Gateway, OpenAI-compatible Chat Completions endpoint.
- Model: `nvidia/nemotron-3.5-lightning-free` (verified in the live AI Gateway model catalog on 2026-11-30; listed at $0 input and output at verification time).
- Authentication: server-only `AI_GATEWAY_API_KEY`, stored as a Netlify secret with Functions scope; never expose it to browser code.

## Netlify configuration

Add `AI_GATEWAY_API_KEY` as a secret environment variable in Netlify with Functions scope and the deploy contexts that need the feature. Redeploy after adding or changing it.

The selected model is currently listed as free, but availability, provider terms, limits, and model pricing can change. Its catalog entry states that the provider may retain prompts and responses for model improvement. The assistant therefore tells visitors not to submit passwords, payment details, or confidential information.

## Guardrails

- The server accepts only POST requests from the MIRAH site and its Netlify or Vercel preview hosts.
- It accepts only user/assistant text messages, limits message size and history, and uses a Netlify per-IP function rate limit (8 requests per 120 seconds), with an additional best-effort in-memory check for local runs.
- Every AI request is pinned to the exact `nvidia/nemotron-3.5-lightning-free` model and `nvidia` provider. There is no model or provider fallback. If the connection fails or no credential is configured, the handler provides a deterministic response marked `mode: "fallback"`; the UI labels it "Basic guidance · not AI".
- The system prompt limits the assistant to approved MIRAH service facts and forbids invented prices, packages, guarantees, client results, or certifications.
- The browser renders model output as text, not HTML.
- API keys and provider error details are never returned to the browser.
- The live catalog showed $0 input and output pricing for the selected model when checked on 2026-12-02. Model pricing and provider terms can change, so review the catalog before ongoing use. If the model ceases to be free, disable the gateway credential and the labeled non-AI fallback remains available.

## Preview verification checklist

1. Confirm the Netlify deployment has `AI_GATEWAY_API_KEY` configured as a secret for Functions.
2. Open the Preview URL and ask a question about services.
3. Ask a pricing question; confirm the assistant does not invent a price.
4. Ask in Arabic; confirm it responds in Arabic.
5. Ask an unrelated question; confirm it stays within scope and offers the company contact.
6. Confirm missing/invalid gateway credentials produce a safe, clearly labeled non-AI response.
7. Inspect AI Gateway Logs and usage after a test request; verify the selected model and provider. Do not add paid models, provider fallbacks, credits, or billing changes.

## Not yet implemented

- Persistent conversation storage or CRM integration.
- Human handoff/live agent inbox.
- Persistent conversation storage or a CRM integration.
- Analytics or per-visitor identity.
