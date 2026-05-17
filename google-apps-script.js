// ============================================================
// GOOGLE APPS SCRIPT — Copy this entire code into a new
// Google Apps Script project linked to your Google Sheet.
//
// SETUP STEPS:
// 1. Open your "Civic Issue" Google Sheet
// 2. Click Extensions > Apps Script
// 3. Delete any existing code and paste this entire file
// 4. Click Deploy > New deployment
// 5. Select type: "Web app"
// 6. Set "Execute as": Me
// 7. Set "Who has access": Anyone
// 8. Click Deploy and copy the Web App URL
// 9. Paste that URL into your .env file as VITE_APPS_SCRIPT_URL
//
// SHEET SETUP:
// - Rename the first sheet tab to: PCMC_CivicIssues
// - Add these headers in Row 1 (A1:I1):
//   Photo | Issue_Type | Location | Description | Status |
//   Submitted_By | Timestamp | User_Phone | Reference_ID
// ============================================================

const SHEET_NAME = 'Civic Issue';

function doGet(e) {
  const action = e.parameter.action;

  if (action === 'getAll') {
    return getAllIssues();
  }

  if (action === 'ping') {
    return ContentService
      .createTextOutput(JSON.stringify({ status: 'connected' }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  return ContentService
    .createTextOutput(JSON.stringify({ error: 'Invalid action' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  const body = JSON.parse(e.postData.contents);
  const action = body.action;

  if (action === 'addIssue') {
    return addIssue(body.data);
  }

  if (action === 'updateStatus') {
    return updateStatus(body.rowIndex, body.newStatus);
  }

  return ContentService
    .createTextOutput(JSON.stringify({ error: 'Invalid action' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getAllIssues() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const data = sheet.getDataRange().getValues();
  const rows = data.slice(1); // skip header row

  return ContentService
    .createTextOutput(JSON.stringify(rows))
    .setMimeType(ContentService.MimeType.JSON);
}

function getNextReferenceId() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const lastRow = sheet.getLastRow();
  var nextNum = 1;
  if (lastRow > 1) {
    // Column I (9) has Reference_ID
    var lastId = sheet.getRange(lastRow, 9).getValue();
    if (lastId && typeof lastId === 'string') {
      var num = parseInt(lastId.replace('#PCMC', ''), 10);
      if (!isNaN(num)) {
        nextNum = num + 1;
      }
    } else {
      nextNum = lastRow; // fallback to row count
    }
  }
  return '#PCMC' + String(nextNum).padStart(3, '0');
}

function addIssue(rowData) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  const refId = getNextReferenceId();
  rowData.push(refId);
  sheet.appendRow(rowData);

  return ContentService
    .createTextOutput(JSON.stringify({ success: true, referenceId: refId }))
    .setMimeType(ContentService.MimeType.JSON);
}

function updateStatus(rowIndex, newStatus) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
  sheet.getRange(rowIndex, 5).setValue(newStatus); // Column E = Status

  return ContentService
    .createTextOutput(JSON.stringify({ success: true, rowIndex: rowIndex, newStatus: newStatus }))
    .setMimeType(ContentService.MimeType.JSON);
}
