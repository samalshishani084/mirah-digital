# MIRAH Digital — Automation & Business Operating System Architecture

Version: 1.0  
Status: Phase 1 CRM bootstrap prepared — awaiting authorized Workspace execution and verification  
Owner: Founder & Managing Director  
Repository: `samalshishani084/mirah-digital`  
Base: existing `main` branch  
Branch: `feature/mirah-automation-foundation-v1`

## 1. Executive decision

MIRAH Digital will evolve toward an AI-assisted, highly automated operating model while preserving the existing website, brand identity, static HTML/CSS/JavaScript stack, GitHub repository, and Vercel project.

This document defines the architecture and delivery sequence. It does not authorize a Production deployment, paid subscription, external commitment, or autonomous action that changes client-facing or financial records.

### Non-negotiable constraints

- Keep the existing GitHub repository: `samalshishani084/mirah-digital`.
- Do not create a duplicate repository or duplicate Vercel project.
- Keep the current website on static HTML, CSS, and JavaScript for the foundation phase; no framework migration unless separately approved.
- Keep Production unchanged until explicit release approval.
- Preserve the approved MIRAH Digital visual identity and content integrity rules.
- Do not claim that a form, CRM, AI assistant, booking, payment, or automation is live until implemented and tested.
- Use the lowest-cost available tools; do not activate paid plans or paid APIs without approval.
- Keep human approval for pricing, proposals, contracts, refunds, payments, scope changes, publication, and external commitments.

## 2. Current verified baseline

The current repository contains:
- `index.html` — main website.
- `services/` — service landing pages.
- `samples/` — portfolio demonstration concepts.
- `docs/` — delivery standards, QA notes, and strategy/design-system documentation.
- `robots.txt` and `sitemap.xml`.

The current site is a static HTML/CSS/JavaScript project served by Vercel without a build step. The current contact form is a local browser-side project-brief generator; it does not submit data to a server or create a CRM record.

The existing documentation explicitly states that there is no backend, no live AI service, no authenticated client dashboard, and no live booking or payment flow. Those boundaries remain in force until the relevant feature is built, tested, and approved.

Vercel is connected to the existing repository. Existing production deployment and custom domains must be preserved.

## 3. Target architecture

### Layer A — Existing customer-facing website

Responsibilities:
- Explain MIRAH services and positioning.
- Present truthful portfolio concepts and service pages.
- Collect a structured project brief through an explicitly labelled enquiry form.
- Show clear validation, consent, success, and failure states.
- Send form data only to the approved intake endpoint after the backend is implemented.

Implementation rule: retain the existing static site and design system. Add only the minimum JavaScript needed to submit the form to a backend endpoint. Never place API keys, service credentials, or privileged tokens in browser code.

### Layer B — Intake gateway

Initial low-cost implementation candidate: Google Apps Script Web App, subject to account eligibility, quota review, and a security test.

Responsibilities:
- Validate and normalize incoming fields server-side.
- Reject malformed, oversized, or unexpected submissions.
- Apply spam controls (honeypot, time-to-submit checks, deduplication, and rate controls).
- Record consent timestamp and privacy notice version where appropriate.
- Generate a unique lead reference.
- Return a truthful success or error response to the website.
- Avoid returning internal IDs, spreadsheet contents, or secrets to the browser.

The endpoint must not be connected to the public site until access settings, data permissions, abuse controls, and failure behavior have been tested.

### Layer C — Initial business data store

Initial low-cost implementation candidate: a restricted Google Sheet, owned by the company account and accessible only to authorized administrators.

Suggested logical tables/tabs:
1. `Leads` — enquiry identity, contact channel, service interest, status, source, created date, consent record, owner.
2. `Clients` — qualified client details and relationship status; do not duplicate unnecessary lead data.
3. `Projects` — project reference, client reference, scope, stage, owner, target dates, approval status.
4. `Tasks` — task reference, project reference, status, due date, priority, assignee.
5. `Quotes` — quote reference, scope summary, amount, currency, approval status, sent date; never auto-send without approval.
6. `Invoices` — invoice reference, amount, due date, payment status, link to approved invoice record.
7. `Expenses` — business expense records and receipt links, subject to bookkeeping review.
8. `AutomationLog` — event ID, workflow, timestamp, result, retry count, and safe error summary.

Data rules:
- Use stable IDs rather than row numbers as references.
- Store the minimum personal information needed to respond.
- Restrict access; do not publish sheets or use public link sharing.
- Do not store payment card data, passwords, identity documents, or unnecessary sensitive data.
- Define retention and deletion procedures before collecting live customer data.
- Keep a recoverable backup/export procedure.

If the business outgrows Sheets or requires multi-user transactional access, evaluate a managed database as a separate architecture decision; do not migrate pre-emptively.

### Layer D — Workflow engine

Initial low-cost implementation candidate: Google Apps Script functions and time-based triggers, using approved Google Workspace services.

Core workflows:
- New enquiry → validate → create lead → notify company inbox → acknowledge receipt.
- Lead qualified → prepare a project workspace and discovery checklist after an authorized status change.
- Proposal requested → prepare a draft from approved scope and pricing inputs → request owner review.
- Proposal approved → send only after explicit approval.
- Project opened → create project folder, task checklist, and milestone reminders.
- Due date approaching → send internal reminder.
- Project completed → prepare handover checklist and request feedback; do not fabricate reviews.
- Invoice overdue → prepare reminder for review; sending follows the approved finance policy.
- Daily/weekly operations → prepare internal summary from verified records.

Every workflow must be idempotent (retries must not create duplicate leads, folders, messages, or invoices), logged, observable, and safe to pause.

### Layer E — Communication

Initial channels:
- Company Gmail for internal notifications and customer acknowledgements.
- Google Calendar for approved meetings and reminders.
- Google Drive for controlled project folders and deliverables.

Company identity:
- Official company name: MIRAH Digital.
- Company phone: +1 (973) 370-4413.
- Personal phone for the founder's personal business card: +1 (973) 330-7727.
- Company inbox for general enquiries: info@mirahdigital.com.
- Founder identity in personal signature: Sam Alshishani, Founder & Managing Director.

Do not interchange company and personal phone numbers. Do not send bulk marketing email without a compliant consent and unsubscribe process.

### Layer F — AI assistance

AI is a later, optional intelligence layer—not a dependency for the first live intake workflow.

Initial AI tasks, after an approved provider and budget exist:
- Categorize service enquiries.
- Summarize project briefs.
- Identify missing discovery information.
- Draft internal task lists and proposal outlines.
- Prepare daily/weekly management summaries.

AI must not independently:
- Set or negotiate prices.
- Sign or accept contracts.
- Promise delivery dates or availability.
- Approve refunds, payments, expenses, or invoices.
- Publish content or production code.
- Send proposals or scope changes without approval.
- Make legal, tax, or compliance determinations.

For the minimal-budget phase, use deterministic rules and templates first. Keep an AI provider adapter so a paid model can be added later without redesigning the CRM or workflow engine. No paid AI API key is assumed to exist.

## 4. Core data model

Use these entities and references:

- Lead: `lead_id`, contact details, requested service, message, source, consent, status, created_at.
- Client: `client_id`, approved business/contact details, relationship status.
- Project: `project_id`, `client_id`, service, scope version, stage, owner, target dates.
- Task: `task_id`, `project_id`, title, status, priority, due date.
- Quote: `quote_id`, `project_id`, scope version, amount, currency, approval state.
- Invoice: `invoice_id`, `project_id`, quote reference, amount, due date, payment state.
- Event: `event_id`, event type, entity reference, timestamp, idempotency key, processing state.

Suggested lead lifecycle:
`New → Acknowledged → Reviewing → Qualified → Proposal Draft → Awaiting Approval → Won / Lost / On Hold`.

Suggested project lifecycle:
`Discovery → Scope Approved → Design → Development → QA → Client Review → Approved → Delivered → Care`.

Status changes must be explicit and recorded. Do not infer that a lead is qualified or a project is approved merely because an automation ran.

## 5. Security, privacy, and reliability

Before enabling live intake:
- Confirm which Google Workspace account owns the script, sheet, and Drive folders.
- Use least-privilege access and company-owned assets.
- Keep secrets in server-side Script Properties or an equivalent secret store; never in HTML or JavaScript delivered to visitors.
- Validate every request on the server.
- Add spam and duplicate-submission controls.
- Avoid logging full message bodies, personal contact details, or secrets in routine logs.
- Define data retention, deletion, and incident response procedures.
- Test unauthorized access, invalid input, repeated submissions, quota failures, and email delivery failures.
- Provide a manual fallback path if the automation service is unavailable.

Google Apps Script quotas and Workspace entitlements must be checked in the actual account before launch. Do not assume unlimited execution, email, storage, or trigger capacity.

## 6. Minimal-cost technology plan

Foundation:
- Existing static website on Vercel.
- Existing GitHub repository and branch-based previews.
- Google Workspace services already available to the company account, where included in its current plan.
- Google Apps Script for simple server-side intake and workflow orchestration, if eligible.
- Google Sheets for the first restricted operational data store.
- Google Drive for project records and deliverables.
- Gmail and Calendar for communications and scheduling.

Deferred until justified and approved:
- Paid automation platforms.
- Paid AI API usage.
- A separate hosted database.
- A full framework migration.
- Paid CRM subscriptions.
- Payment processing integrations.

Minimal means minimizing new recurring subscriptions, not bypassing security, privacy, reliability, or legal obligations.

## 7. Delivery phases and acceptance gates

### Phase 0 — Architecture and account readiness
Deliverables:
- Confirm Google Workspace owner/admin account and available services.
- Confirm company-owned Drive location and access list.
- Confirm Apps Script eligibility and quotas.
- Approve privacy notice and enquiry fields.
- Approve lead lifecycle and who may access customer data.

Exit: architecture and access plan approved. No public form integration yet.

### Phase 1 — CRM foundation
Deliverables:
- Prepared `automation/apps-script/MIRAH_CRM_Setup.gs` to create a private Google Sheets workbook with Leads, Clients, Projects, Tasks, AutomationLog, and Settings tabs.
- Defined workbook headers, lifecycle dropdowns, company identity settings, and a no-duplicate setup guard.
- Added `docs/MIRAH_CRM_DATA_DICTIONARY_PHASE1.md` with field definitions, operating rules, and acceptance checks.
- Bootstrap creates structure only: no customer data, no triggers, no outbound email, no public web app, and no website integration.
- Workbook is created under the Google account that executes the setup script; sharing must remain restricted to authorized administrators.

Exit: execute the setup under the authorized MIRAH Workspace administrator; verify tabs, headers, dropdowns, test records, access restrictions, and backup/restore before Phase 1 is accepted.

### Phase 2 — Live enquiry intake
Deliverables:
- Server-side intake endpoint.
- Website form integration in a feature branch.
- Validation, spam controls, deduplication, consent record, and lead reference.
- Internal notification and customer acknowledgement.
- Success/failure states and manual fallback.

Exit: end-to-end test submissions create exactly one lead and send only the intended messages; failure cases are documented.

### Phase 3 — Project operations
Deliverables:
- Approved lead-to-project conversion.
- Project folder and task templates.
- Milestone reminders and delivery checklist.
- Approval records.

Exit: no duplicate project creation; approval gates work.

### Phase 4 — Finance workflows
Deliverables:
- Quote and invoice registers.
- Draft generation from approved data.
- Payment status tracking and internal reminders.
- Manual approval before any financial communication or action.

Exit: sample records reconcile; no automatic charging or unapproved financial commitments.

### Phase 5 — AI assistance
Deliverables:
- Provider and budget decision.
- AI classification and summaries on a limited test dataset.
- Human review, confidence/fallback rules, and audit trail.

Exit: measurable quality test passes; no autonomous external commitments.

### Phase 6 — Executive dashboard
Deliverables:
- Leads by stage and source.
- Active projects and overdue tasks.
- Quote/invoice status and cash-flow indicators based on verified records.
- Automation health and failure queue.

Exit: every metric traces to an authoritative source and is clearly labelled.

## 8. Repository and release policy

- Keep all website and implementation work in the existing repository.
- Use feature branches for all changes.
- Keep architecture and operating documentation under the existing `docs/` directory.
- Do not modify `main` directly.
- Do not merge or deploy to Production without explicit approval.
- A successful Preview deployment is not proof of functional, security, or visual acceptance.
- Keep the approved visual identity and current static stack unless a separate migration decision is approved.
- No secrets, customer data, credentials, or private exports in Git.

## 9. First implementation backlog

1. Verify Workspace owner/admin identity and current plan capabilities.
2. Verify Drive ownership and create/confirm a restricted MIRAH Operations workspace.
3. Finalize enquiry fields and privacy/consent wording.
4. Design CRM workbook schema and access permissions.
5. Prototype Apps Script intake endpoint using test data only.
6. Test validation, spam protection, deduplication, idempotency, logs, and failure handling.
7. Integrate the website form on a feature branch only.
8. Run end-to-end QA in Preview.
9. Obtain explicit approval before Production release.

## 10. Current status

Architecture: PHASE 1 BOOTSTRAP PREPARED  
CRM workbook: NOT YET CREATED — requires authorized Workspace execution of the setup script  
CRM schema and data dictionary: PREPARED  
Production website: unchanged  
Live intake endpoint: NOT BUILT  
AI agent: NOT BUILT  
Paid subscriptions/API: NOT AUTHORIZED  
Next gate: run `setupMIRAHCRM()` from the authorized MIRAH Workspace Apps Script account, then verify access, test records, and backup/restore.

This document is an implementation blueprint, not a claim that the described services are already active.
