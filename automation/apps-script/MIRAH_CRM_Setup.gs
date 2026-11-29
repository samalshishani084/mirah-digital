/**
 * MIRAH Digital — CRM Foundation Bootstrap
 * Phase 1: creates a private Google Sheets CRM workbook.
 *
 * Run setupMIRAHCRM() once from the Google Apps Script editor while signed
 * in as the authorized MIRAH Workspace administrator.
 *
 * Safety:
 * - Creates structure only; no customer records are inserted.
 * - Does not create triggers, send email, publish a web app, or connect the site.
 * - Stores the created spreadsheet ID in Script Properties to prevent duplicates.
 * - Re-running setup is safe and does not clear existing records.
 */

const MIRAH_CRM = Object.freeze({
  spreadsheetName: "MIRAH Digital — CRM",
  timezone: "America/New_York",
  propertyKey: "MIRAH_CRM_SPREADSHEET_ID",
  sheets: {
    Leads: [
      "lead_id", "created_at", "updated_at", "first_name", "last_name",
      "company_name", "email", "phone", "preferred_contact", "service_interest",
      "project_summary", "source", "consent_status", "consent_timestamp",
      "status", "owner", "next_follow_up", "internal_notes"
    ],
    Clients: [
      "client_id", "created_at", "updated_at", "company_name",
      "primary_contact", "email", "phone", "relationship_status",
      "source_lead_id", "internal_notes"
    ],
    Projects: [
      "project_id", "client_id", "project_name", "service", "scope_summary",
      "stage", "priority", "owner", "start_date", "target_date",
      "approval_status", "drive_folder_url", "created_at", "updated_at"
    ],
    Tasks: [
      "task_id", "project_id", "title", "description", "status",
      "priority", "assignee", "due_date", "completed_at",
      "created_at", "updated_at"
    ],
    AutomationLog: [
      "event_id", "occurred_at", "workflow", "entity_type", "entity_id",
      "action", "result", "retry_count", "error_summary", "actor"
    ],
    Settings: ["setting_key", "setting_value", "description"]
  },
  lists: {
    lead_status: [
      "New", "Acknowledged", "Reviewing", "Qualified",
      "Proposal Draft", "Awaiting Approval", "Won", "Lost", "On Hold"
    ],
    relationship_status: ["Prospect", "Active", "Inactive", "Former"],
    project_stage: [
      "Discovery", "Scope Approved", "Design", "Development",
      "QA", "Client Review", "Approved", "Delivered", "Care", "On Hold"
    ],
    task_status: ["Not Started", "In Progress", "Blocked", "Completed", "Cancelled"],
    priority: ["Low", "Normal", "High", "Urgent"],
    approval_status: ["Not Required", "Pending", "Approved", "Rejected"]
  }
});

/**
 * Creates the workbook or safely reuses the workbook created by this script.
 * No existing sheet data is deleted or overwritten.
 */
function setupMIRAHCRM() {
  const props = PropertiesService.getScriptProperties();
  const savedId = props.getProperty(MIRAH_CRM.propertyKey);
  let ss;

  if (savedId) {
    try {
      ss = SpreadsheetApp.openById(savedId);
    } catch (err) {
      throw new Error(
        "The previously registered MIRAH CRM spreadsheet cannot be opened. " +
        "No replacement was created to avoid accidental duplicates. " +
        "Verify access to the original workbook before proceeding."
      );
    }
  } else {
    ss = SpreadsheetApp.create(MIRAH_CRM.spreadsheetName);
    ss.setSpreadsheetTimeZone(MIRAH_CRM.timezone);
    props.setProperty(MIRAH_CRM.propertyKey, ss.getId());
  }

  Object.keys(MIRAH_CRM.sheets).forEach(function(sheetName) {
    ensureSheet_(ss, sheetName, MIRAH_CRM.sheets[sheetName]);
  });

  applyValidations_(ss);
  seedSettings_(ss);

  Logger.log("MIRAH_CRM_URL=" + ss.getUrl());
  Logger.log("MIRAH_CRM_ID=" + ss.getId());
  return ss.getUrl();
}

function ensureSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);

  if (!sheet) {
    const first = ss.getSheets()[0];
    if (name === "Leads" && first && first.getName() === "Sheet1") {
      first.setName(name);
      sheet = first;
    } else {
      sheet = ss.insertSheet(name);
    }
  }

  const lastRow = sheet.getLastRow();
  const lastColumn = sheet.getLastColumn();

  if (lastRow === 0 || lastColumn === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  } else {
    const existing = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0];
    const matches = headers.every(function(header, index) {
      return existing[index] === header;
    });
    if (!matches) {
      throw new Error(
        "Header mismatch in sheet '" + name + "'. " +
        "No data was changed. Review the sheet before running setup again."
      );
    }
  }

  sheet.setFrozenRows(1);
  sheet.setTabColor("#635BDB");
  sheet.getRange(1, 1, 1, headers.length)
    .setBackground("#14213D")
    .setFontColor("#FFFFFF")
    .setFontWeight("bold")
    .setWrap(true);
  sheet.setRowHeight(1, 38);
  sheet.getRange(2, 1, Math.max(sheet.getMaxRows() - 1, 1), headers.length)
    .setVerticalAlignment("middle");

  if (!sheet.getFilter()) {
    sheet.getRange(1, 1, Math.max(sheet.getLastRow(), 2), headers.length).createFilter();
  }

  for (let col = 1; col <= headers.length; col++) {
    sheet.setColumnWidth(col, Math.min(Math.max(headers[col - 1].length * 9 + 28, 115), 260));
  }
}

function applyValidations_(ss) {
  setDropdown_(ss.getSheetByName("Leads"), "status", MIRAH_CRM.lists.lead_status);
  setDropdown_(ss.getSheetByName("Clients"), "relationship_status", MIRAH_CRM.lists.relationship_status);
  setDropdown_(ss.getSheetByName("Projects"), "stage", MIRAH_CRM.lists.project_stage);
  setDropdown_(ss.getSheetByName("Projects"), "priority", MIRAH_CRM.lists.priority);
  setDropdown_(ss.getSheetByName("Projects"), "approval_status", MIRAH_CRM.lists.approval_status);
  setDropdown_(ss.getSheetByName("Tasks"), "status", MIRAH_CRM.lists.task_status);
  setDropdown_(ss.getSheetByName("Tasks"), "priority", MIRAH_CRM.lists.priority);
}

function setDropdown_(sheet, headerName, values) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const column = headers.indexOf(headerName) + 1;
  if (!column) throw new Error("Missing expected column: " + headerName);

  const rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(values, true)
    .setAllowInvalid(false)
    .build();

  sheet.getRange(2, column, sheet.getMaxRows() - 1, 1).setDataValidation(rule);
}

function seedSettings_(ss) {
  const sheet = ss.getSheetByName("Settings");
  if (sheet.getLastRow() > 1) return;

  const rows = [
    ["company_name", "MIRAH Digital", "Approved trading name"],
    ["company_email", "info@mirahdigital.com", "General company inbox"],
    ["company_phone", "+1 (973) 370-4413", "Official company phone"],
    ["founder_name", "Sam Alshishani", "Founder identity"],
    ["founder_title", "Founder & Managing Director", "Approved business-card title"],
    ["founder_personal_phone", "+1 (973) 330-7727", "Personal number; do not use as company line"],
    ["timezone", MIRAH_CRM.timezone, "Business operating timezone"],
    ["default_lead_status", "New", "Initial status for new enquiries"],
    ["human_approval_required", "TRUE", "Required for external or financial commitments"],
    ["live_intake_enabled", "FALSE", "Keep disabled until Phase 2 security and QA approval"],
    ["privacy_notice_version", "PENDING", "Must be approved before collecting live customer data"]
  ];
  sheet.getRange(2, 1, rows.length, 3).setValues(rows);
}

/** Adds a small custom menu when the workbook is opened. */
function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu("MIRAH CRM")
    .addItem("Open CRM setup information", "showCRMInfo")
    .addToUi();
}

function showCRMInfo() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  SpreadsheetApp.getUi().alert(
    "MIRAH Digital CRM",
    "Workbook: " + ss.getName() +
    "\nPhase 1 foundation only. Live website intake and outbound automations are not enabled.",
    SpreadsheetApp.getUi().ButtonSet.OK
  );
}
