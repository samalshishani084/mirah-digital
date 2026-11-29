# MIRAH Digital CRM — Phase 1 Data Dictionary

**Status:** Foundation specification  
**Database:** Google Sheets  
**Execution model:** Human approval required  
**Owner:** MIRAH Digital  
**Timezone:** America/New_York

## Workbook tabs

### Leads
One row per inbound or manually entered prospective customer.

| Field | Meaning |
|---|---|
| lead_id | Stable unique lead reference; not a row number |
| created_at / updated_at | ISO-style timestamp maintained by the operator or future workflow |
| first_name / last_name | Contact name |
| company_name | Business name, if supplied |
| email / phone | Contact details needed to respond |
| preferred_contact | Email, phone, or other agreed channel |
| service_interest | Service the prospect is asking about |
| project_summary | Short description supplied by the prospect |
| source | Website, referral, Google Business Profile, direct, or other |
| consent_status / consent_timestamp | Consent state and timestamp where applicable |
| status | New, Acknowledged, Reviewing, Qualified, Proposal Draft, Awaiting Approval, Won, Lost, On Hold |
| owner | MIRAH team member responsible for follow-up |
| next_follow_up | Next planned follow-up date |
| internal_notes | Business notes only; avoid sensitive or unnecessary personal data |

### Clients
One row per approved client relationship. A lead is not automatically a client.

| Field | Meaning |
|---|---|
| client_id | Stable unique client reference |
| created_at / updated_at | Record timestamps |
| company_name | Client business name |
| primary_contact | Main contact person |
| email / phone | Approved business contact details |
| relationship_status | Prospect, Active, Inactive, Former |
| source_lead_id | Related lead reference, if applicable |
| internal_notes | Necessary account context only |

### Projects
One row per approved project.

| Field | Meaning |
|---|---|
| project_id | Stable unique project reference |
| client_id | Related client reference |
| project_name | Working project title |
| service | MIRAH service category |
| scope_summary | Current scope summary |
| stage | Discovery, Scope Approved, Design, Development, QA, Client Review, Approved, Delivered, Care, On Hold |
| priority | Low, Normal, High, Urgent |
| owner | Accountable project owner |
| start_date / target_date | Planned dates |
| approval_status | Not Required, Pending, Approved, Rejected |
| drive_folder_url | Link to restricted project folder |
| created_at / updated_at | Record timestamps |

### Tasks
One row per actionable task.

| Field | Meaning |
|---|---|
| task_id | Stable unique task reference |
| project_id | Related project reference |
| title / description | Task definition |
| status | Not Started, In Progress, Blocked, Completed, Cancelled |
| priority | Low, Normal, High, Urgent |
| assignee | Responsible person |
| due_date / completed_at | Planned and actual completion dates |
| created_at / updated_at | Record timestamps |

### AutomationLog
One row per automation event or attempted operation. Never log passwords, tokens, full customer messages, or unnecessary personal information.

| Field | Meaning |
|---|---|
| event_id | Stable event reference |
| occurred_at | Event timestamp |
| workflow | Workflow name |
| entity_type / entity_id | Affected record type and reference |
| action | Attempted operation |
| result | Success, Skipped, Failed, Needs Review |
| retry_count | Number of retries |
| error_summary | Sanitized diagnostic message |
| actor | Human or named automation component |

### Settings
Non-secret configuration values only. Never place API keys, passwords, access tokens, or customer data here.

## Operating rules

1. Keep the workbook private to the authorized MIRAH Workspace administrator until an access list is formally approved.
2. Do not enter live customer information until the privacy notice, consent wording, access list, retention schedule, and backup process are approved.
3. Use stable IDs; never use row numbers as references.
4. A lead is not a client until a human explicitly qualifies the relationship.
5. A project is not approved merely because a workflow ran.
6. Pricing, proposals, contracts, refunds, payments, scope changes, and external commitments require human approval.
7. Phase 1 creates the workbook structure only. It does not connect the public website, send email, or create background triggers.
8. Back up the workbook before schema changes. Do not delete or rename columns without updating the script and data dictionary together.

## Phase 1 acceptance checklist

- [ ] Workbook is created in the MIRAH company account.
- [ ] Workbook sharing is restricted to authorized administrators.
- [ ] All six tabs and exact headers are present.
- [ ] Dropdown validations work for lifecycle and priority fields.
- [ ] A test lead, client, project, and task can be added and edited.
- [ ] Search and filter work.
- [ ] An unauthorized account cannot open the workbook.
- [ ] A backup/export can be restored.
- [ ] No real customer data is used during initial testing.
