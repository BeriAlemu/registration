/**
 * 5 Kilo Fellowship: registration sheet receiver (Google Apps Script web app).
 *
 * Setup (full steps in README.md):
 *   1. Open your Google Sheet > Extensions > Apps Script, paste this file.
 *   2. Project Settings > Script properties > add SHARED_SECRET (same value as GOOGLE_SHEETS_SECRET).
 *   3. Deploy > New deployment > Web app, Execute as: Me, Who has access: Anyone.
 *   4. Put the /exec URL in GOOGLE_SHEETS_WEBHOOK_URL.
 *
 * The sheet itself stays private: only the website's server knows the secret.
 */

var SHEET_NAME = 'Registrations';
var HEADERS = ['Full Name', 'Phone Number', 'Selected Team', 'Registration Date', 'Submission ID', 'Registered At (UTC)'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var data = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    var secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
    if (!secret || data.secret !== secret) return json_({ ok: false, error: 'unauthorized' });

    var fullName = String(data.fullName || '').trim();
    var phone = String(data.phone || '').trim();
    var teamName = String(data.teamName || '').trim();
    var submissionId = String(data.submissionId || '').trim();
    if (!fullName || !/^\+251[79]\d{8}$/.test(phone) || !teamName || !submissionId) {
      return json_({ ok: false, error: 'invalid data' });
    }

    lock.waitLock(20000); // one write at a time, so duplicates cannot slip through together
    var sheet = getSheet_();
    var last = sheet.getLastRow();
    if (last > 1) {
      var rows = sheet.getRange(2, 1, last - 1, 5).getDisplayValues();
      for (var i = 0; i < rows.length; i++) {
        if (rows[i][4] === submissionId) return json_({ ok: true, duplicate: 'submission', row: i + 2 });
        if (rows[i][1] === phone && rows[i][2] === teamName) return json_({ ok: true, duplicate: 'phone-team', row: i + 2 });
      }
    }

    // Always a new row at the bottom; earlier rows are never touched.
    var row = last + 1;
    var range = sheet.getRange(row, 1, 1, HEADERS.length);
    range.setNumberFormat('@'); // keep +251... as text, not a number or formula
    range.setValues([[fullName, phone, teamName, String(data.registeredAtLocal || ''), submissionId, String(data.registeredAt || '')]]);
    SpreadsheetApp.flush();
    return json_({ ok: true, row: row });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (ignored) {}
  }
}

function doGet() {
  return json_({ ok: true, service: '5kilo-registrations' });
}

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#1B2642').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.setColumnWidths(1, HEADERS.length, 190);
  }
  return sheet;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Run once from the editor to create the header row and check the setup. */
function setup() {
  getSheet_();
  var secret = PropertiesService.getScriptProperties().getProperty('SHARED_SECRET');
  Logger.log(secret ? 'Sheet ready. SHARED_SECRET is set.' : 'Sheet ready. Now add the SHARED_SECRET script property.');
}
