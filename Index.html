
/* =====================================================
   HYTERA AFTERSALES RMA MANAGEMENT SYSTEM
   Backend: Google Apps Script
   Database: Google Sheets
===================================================== */


/* =====================================================
   1. SYSTEM CONFIGURATION
===================================================== */

const CONFIG = {
  SPREADSHEET_ID: '1aTtV8HA6Wb00Etv-Zs-YaVnNBs3dq1OHwM1qsLYd3PI',
  RMA_SHEET_NAME: 'RMA_DATABASE',
  SESSION_TTL_SECONDS: 21600,
  MAX_RESULTS: 25
};


/* =====================================================
   2. INITIALIZE LOGIN SYSTEM
===================================================== */

function initializeRmaSystem() {

  // CHANGE THESE BEFORE RUNNING!
  const username = 'admin';
  const password = 'admin12345678';

  if (password.length < 12) {
    throw new Error(
      'Use a password of at least 12 characters.'
    );
  }

  const ss = SpreadsheetApp.openById(
    CONFIG.SPREADSHEET_ID
  );

  const sheet = ss.getSheetByName(
    CONFIG.RMA_SHEET_NAME
  );

  if (!sheet) {
    throw new Error(
      'RMA_DATABASE worksheet not found.'
    );
  }

  const props = PropertiesService.getScriptProperties();

  const salt = Utilities.getUuid() + Utilities.getUuid();

  props.setProperties({

    RMA_ADMIN_USERNAME: username,

    RMA_ADMIN_SALT: salt,

    RMA_ADMIN_HASH: hashPassword_(password, salt)

  }, true);

  Logger.log('RMA system initialized successfully.');

  Logger.log('Spreadsheet: ' + ss.getName());

  Logger.log('Worksheet: ' + sheet.getName());

}


/* =====================================================
   3. LOAD WEBSITE
===================================================== */

function doGet() {

  return HtmlService
    .createHtmlOutputFromFile('Index')
    .setTitle('Aftersales RMA Management')
    .addMetaTag(
      'viewport',
      'width=device-width, initial-scale=1'
    );

}


/* =====================================================
   4. USER LOGIN
===================================================== */

function login(username, password) {

  username = String(username || '').trim();

  password = String(password || '');

  const props = PropertiesService.getScriptProperties();

  const expectedUser = props.getProperty(
    'RMA_ADMIN_USERNAME'
  );

  const salt = props.getProperty(
    'RMA_ADMIN_SALT'
  );

  const expectedHash = props.getProperty(
    'RMA_ADMIN_HASH'
  );

  if (!expectedUser || !salt || !expectedHash) {

    throw new Error(
      'System setup is incomplete. Contact the administrator.'
    );

  }

  if (
    username !== expectedUser ||
    hashPassword_(password, salt) !== expectedHash
  ) {

    Utilities.sleep(500);

    throw new Error(
      'Invalid username or password.'
    );

  }

  const token =
    Utilities.getUuid() + Utilities.getUuid();

  CacheService
    .getScriptCache()
    .put(
      'rma_session_' + token,
      username,
      CONFIG.SESSION_TTL_SECONDS
    );

  return {

    token: token,

    username: username,

    expiresIn: CONFIG.SESSION_TTL_SECONDS

  };

}


/* =====================================================
   5. USER LOGOUT
===================================================== */

function logout(token) {

  if (token) {

    CacheService
      .getScriptCache()
      .remove('rma_session_' + token);

  }

  return true;

}


/* =====================================================
   6. MAIN RMA SEARCH ENGINE
=====================================================

   SEARCH FIELDS:
   - RMA Number
   - Serial Number
   - Model

   DISPLAY FIELDS:
   - Company Name
   - Model
   - RMA Number
   - Serial Number(s)
   - Drive Image URL
   - Download URL

   EXCLUDED:
   - Customer
   - Date Created
   - Date Received

   Multiple serial numbers belonging to the
   same RMA number are grouped together.

===================================================== */

function searchRma(token, query) {

  // Verify login session.
  requireSession_(token);

  query = String(query || '')
    .trim()
    .toLowerCase();

  if (query.length < 2) {

    throw new Error(
      'Enter at least 2 characters to search.'
    );

  }

  const ss = SpreadsheetApp.openById(
    CONFIG.SPREADSHEET_ID
  );

  const sheet = ss.getSheetByName(
    CONFIG.RMA_SHEET_NAME
  );

  if (!sheet) {

    throw new Error(
      'Sheet "' + CONFIG.RMA_SHEET_NAME +
      '" was not found.'
    );

  }

  const values = sheet
    .getDataRange()
    .getDisplayValues();

  if (values.length < 2) {
    return [];
  }

  // Read database headers.
  const headers = values[0].map(function(h) {
    return String(h).trim();
  });

  // Identify actual column positions.
  const indexes = mapColumns_(headers);

  if (indexes.rma < 0) {

    throw new Error(
      'RMA Number column was not identified. ' +
      'Please check the spreadsheet headers.'
    );

  }

  if (indexes.serial < 0) {

    throw new Error(
      'Serial Number column was not identified. ' +
      'Please check the spreadsheet headers.'
    );

  }

  const rows = values.slice(1);

  // Group all database rows by RMA number.
  const grouped = Object.create(null);

  rows.forEach(function(row) {

    const rma = String(
      valueAt_(row, indexes.rma)
    ).trim();

    const serial = String(
      valueAt_(row, indexes.serial)
    ).trim();

    const company = String(
      valueAt_(row, indexes.company)
    ).trim();

    const model = String(
      valueAt_(row, indexes.model)
    ).trim();

    const driveUrl = String(
      valueAt_(row, indexes.drive)
    ).trim();

    if (!rma && !serial) {
      return;
    }

    const key = rma || ('NO_RMA_' + serial);

    if (!grouped[key]) {

      grouped[key] = {

        rmaNumber: rma,

        companyName: company,

        model: model,

        serialNumbers: [],

        driveUrl: driveUrl,

        matched: false

      };

    }

    const record = grouped[key];

    // Collect all unique serial numbers.
    if (
      serial &&
      record.serialNumbers.indexOf(serial) === -1
    ) {

      record.serialNumbers.push(serial);

    }

    // Keep available company information.
    if (!record.companyName && company) {

      record.companyName = company;

    }

    // Keep available model information.
    if (!record.model && model) {

      record.model = model;

    }

    // Keep an available Google Drive URL.
    if (!record.driveUrl && driveUrl) {

      record.driveUrl = driveUrl;

    }

    // Search only permitted fields.
    const searchableText = [

      rma,

      serial,

      model

    ].join(' ').toLowerCase();

    if (searchableText.includes(query)) {

      record.matched = true;

    }

  });

  // Return only matching RMA groups.
  const results = [];

  Object.keys(grouped).forEach(function(key) {

    const record = grouped[key];

    if (!record.matched) {
      return;
    }

    const serialText =
      record.serialNumbers.join(', ');

    results.push({

      'Company Name': record.companyName,

      'Model': record.model,

      'RMA Number': record.rmaNumber,

      'Serial Number': serialText,

      'Drive Image URL': record.driveUrl,

      'Google Drive Link': record.driveUrl,

      'Download URL': makeDriveDownloadUrl_(
        record.driveUrl
      )

    });

  });

  return results.slice(0, CONFIG.MAX_RESULTS);

}


/* =====================================================
   7. DATABASE COLUMN MAPPING
===================================================== */

function mapColumns_(headers) {

  const normalized = headers.map(function(h) {

    return String(h)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');

  });

  const find = function(names) {

    for (let i = 0; i < names.length; i++) {

      const index = normalized.indexOf(names[i]);

      if (index >= 0) {
        return index;
      }

    }

    return -1;

  };

  return {

    serial: find([
      'serialnumber',
      'serialno',
      'serial',
      'serialnumbers'
    ]),

    rma: find([
      'rmanumber',
      'rma',
      'rmano',
      'rmacode'
    ]),

    company: find([
      'companyname',
      'company',
      'businessname'
    ]),

    model: find([
      'productmodel',
      'model',
      'product'
    ]),

    drive: find([
      'driveimageurl',
      'googledriveimageurl',
      'googledriveurl',
      'googledrivelink',
      'drivelink',
      'pdfurl',
      'documentlink'
    ])

  };

}


/* =====================================================
   8. SAFE COLUMN VALUE RETRIEVAL
===================================================== */

function valueAt_(row, index) {

  return index >= 0 ? row[index] : '';

}


/* =====================================================
   9. GOOGLE DRIVE DOWNLOAD URL
===================================================== */

function makeDriveDownloadUrl_(value) {

  const text = String(value || '').trim();

  if (!text) {
    return '';
  }

  const idMatch = text.match(/[-\w]{25,}/);

  if (idMatch) {

    return 'https://drive.google.com/uc?export=download&id='
      + idMatch[0];

  }

  return text;

}


/* =====================================================
   10. SESSION VALIDATION
===================================================== */

function requireSession_(token) {

  if (
    !token ||
    !CacheService
      .getScriptCache()
      .get('rma_session_' + token)
  ) {

    throw new Error(
      'Your session has expired. Please log in again.'
    );

  }

}


/* =====================================================
   11. PASSWORD HASHING
===================================================== */

function hashPassword_(password, salt) {

  const bytes = Utilities.computeDigest(

    Utilities.DigestAlgorithm.SHA_256,

    salt + password,

    Utilities.Charset.UTF_8

  );

  return bytes.map(function(b) {

    return ('0' + ((b + 256) % 256)
      .toString(16)).slice(-2);

  }).join('');

}


/* =====================================================
   12. TEST DATABASE CONNECTION
===================================================== */

function testDatabaseConnection() {

  const ss = SpreadsheetApp.openById(
    CONFIG.SPREADSHEET_ID
  );

  const sheet = ss.getSheetByName(
    CONFIG.RMA_SHEET_NAME
  );

  if (!sheet) {

    throw new Error(
      'RMA_DATABASE worksheet not found.'
    );

  }

  Logger.log(
    'Database connected successfully!'
  );

  Logger.log(
    'Spreadsheet: ' + ss.getName()
  );

  Logger.log(
    'Worksheet: ' + sheet.getName()
  );

  Logger.log(
    'Total rows: ' + sheet.getLastRow()
  );

}


/* =====================================================
   13. TEST DATABASE HEADERS
===================================================== */

function showDatabaseHeaders() {

  const sheet = SpreadsheetApp
    .openById(CONFIG.SPREADSHEET_ID)
    .getSheetByName(CONFIG.RMA_SHEET_NAME);

  if (!sheet) {
    throw new Error('RMA_DATABASE worksheet not found.');
  }

  const headers = sheet
    .getRange(1, 1, 1, sheet.getLastColumn())
    .getDisplayValues()[0];

  Logger.log('DATABASE HEADERS:');

  headers.forEach(function(header, index) {

    Logger.log(
      'Column ' + (index + 1) + ': ' + header
    );

  });

}


/* =====================================================
   14. TEST RMA SEARCH
===================================================== */

function testRmaSearch() {

  const testQuery = '20261022002';

  const sheet = SpreadsheetApp
    .openById(CONFIG.SPREADSHEET_ID)
    .getSheetByName(CONFIG.RMA_SHEET_NAME);

  const values = sheet.getDataRange().getDisplayValues();

  const headers = values[0].map(function(h) {
    return String(h).trim();
  });

  const indexes = mapColumns_(headers);

  if (indexes.rma < 0 || indexes.serial < 0) {
    throw new Error(
      'RMA or Serial Number column not identified. Run showDatabaseHeaders().'
    );
  }

  const rows = values.slice(1);
  const grouped = Object.create(null);
  const query = testQuery.toLowerCase();

  rows.forEach(function(row) {

    const rma = String(valueAt_(row, indexes.rma)).trim();
    const serial = String(valueAt_(row, indexes.serial)).trim();
    const model = String(valueAt_(row, indexes.model)).trim();

    if (!rma && !serial) return;

    const key = rma || ('NO_RMA_' + serial);

    if (!grouped[key]) {
      grouped[key] = {
        rmaNumber: rma,
        serialNumbers: [],
        model: model,
        matched: false
      };
    }

    if (
      serial &&
      grouped[key].serialNumbers.indexOf(serial) === -1
    ) {
      grouped[key].serialNumbers.push(serial);
    }

    if (
      [rma, serial, model]
        .join(' ')
        .toLowerCase()
        .includes(query)
    ) {
      grouped[key].matched = true;
    }

  });

  const results = Object.keys(grouped)
    .filter(function(key) {
      return grouped[key].matched;
    })
    .map(function(key) {
      return grouped[key];
    });

  Logger.log('Search term: ' + testQuery);

  Logger.log('Matching RMA records: ' + results.length);

  Logger.log(JSON.stringify(results, null, 2));

}


/* =====================================================
   END OF RMA MANAGEMENT BACKEND
===================================================== */
