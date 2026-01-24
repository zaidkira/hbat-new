const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const SPREADSHEET_CONFIG_FILE = path.join(__dirname, 'spreadsheet-config.json');

let connectionSettings = null;
let cachedSpreadsheetId = null;

function loadSpreadsheetId() {
  try {
    if (fs.existsSync(SPREADSHEET_CONFIG_FILE)) {
      const config = JSON.parse(fs.readFileSync(SPREADSHEET_CONFIG_FILE, 'utf8'));
      return config.spreadsheetId;
    }
  } catch (error) {
    console.error('Error loading spreadsheet config:', error.message);
  }
  return null;
}

function saveSpreadsheetId(spreadsheetId) {
  try {
    fs.writeFileSync(SPREADSHEET_CONFIG_FILE, JSON.stringify({ spreadsheetId }, null, 2));
    console.log('Spreadsheet ID saved:', spreadsheetId);
  } catch (error) {
    console.error('Error saving spreadsheet config:', error.message);
  }
}

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings?.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken || !hostname) {
    throw new Error('Replit connector environment not available');
  }

  const response = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-sheet',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  );
  
  const data = await response.json();
  connectionSettings = data.items?.[0];

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings?.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Google Sheet not connected');
  }
  return accessToken;
}

async function getGoogleSheetsClient() {
  try {
    const accessToken = await getAccessToken();

    const oauth2Client = new google.auth.OAuth2();
    oauth2Client.setCredentials({
      access_token: accessToken
    });

    return google.sheets({ version: 'v4', auth: oauth2Client });
  } catch (error) {
    console.error('Error initializing Google Sheets client:', error.message);
    return null;
  }
}

async function getOrCreateSpreadsheet(sheets) {
  if (cachedSpreadsheetId) {
    try {
      await sheets.spreadsheets.get({ spreadsheetId: cachedSpreadsheetId });
      return cachedSpreadsheetId;
    } catch (error) {
      console.log('Cached spreadsheet not accessible, will create new one');
      cachedSpreadsheetId = null;
    }
  }

  const savedId = loadSpreadsheetId();
  if (savedId) {
    try {
      await sheets.spreadsheets.get({ spreadsheetId: savedId });
      cachedSpreadsheetId = savedId;
      return savedId;
    } catch (error) {
      console.log('Saved spreadsheet not accessible, will create new one');
    }
  }

  console.log('Creating new backup spreadsheet...');
  const response = await sheets.spreadsheets.create({
    resource: {
      properties: {
        title: 'H-BAT Rénovation - Backup Data'
      },
      sheets: [
        { properties: { title: 'Contacts' } },
        { properties: { title: 'Avis_Backup' } },
        { properties: { title: 'News_Backup' } },
        { properties: { title: 'Realizations_Backup' } },
        { properties: { title: 'Actualites_Backup' } }
      ]
    }
  });

  const newSpreadsheetId = response.data.spreadsheetId;
  console.log('Created new spreadsheet:', newSpreadsheetId);
  console.log('Spreadsheet URL: https://docs.google.com/spreadsheets/d/' + newSpreadsheetId);
  
  saveSpreadsheetId(newSpreadsheetId);
  cachedSpreadsheetId = newSpreadsheetId;
  
  return newSpreadsheetId;
}

async function backupToGoogleSheets(db) {
  const sheets = await getGoogleSheetsClient();
  if (!sheets) {
    console.log('Skipping Google Sheets backup - not configured');
    return { success: false, message: 'Google Sheets not configured' };
  }
  
  try {
    const spreadsheetId = await getOrCreateSpreadsheet(sheets);
    
    const [contacts, avis, news, realizations, actualites] = await Promise.all([
      db.collection('contacts').find({}).toArray(),
      db.collection('avis').find({}).toArray(),
      db.collection('news').find({}).toArray(),
      db.collection('realizations').find({}).toArray(),
      db.collection('actualites').find({}).toArray()
    ]);
    
    await backupCollection(sheets, spreadsheetId, 'Contacts', contacts, ['Timestamp', 'Name', 'Email', 'Phone', 'ClientType', 'Subject', 'Message', 'Status'], true);
    await backupCollection(sheets, spreadsheetId, 'Avis', avis, ['Timestamp', 'Name', 'Rating', 'Comment', 'Service', 'Location', 'Status'], true);
    await backupCollection(sheets, spreadsheetId, 'News_Backup', news, ['Timestamp', 'Title', 'Description', 'Category', 'ImageUrl'], false);
    await backupCollection(sheets, spreadsheetId, 'Realizations_Backup', realizations, ['Timestamp', 'Title', 'Description', 'Category', 'ImageUrl', 'Location'], false);
    await backupCollection(sheets, spreadsheetId, 'Actualites_Backup', actualites, ['Timestamp', 'Title', 'Description', 'Category', 'ImageUrl'], false);
    
    if (contacts.length > 0) {
      await db.collection('contacts').deleteMany({});
      console.log(`Deleted ${contacts.length} contacts from MongoDB after backup`);
    }
    
    if (avis.length > 0) {
      await db.collection('avis').deleteMany({});
      console.log(`Deleted ${avis.length} avis from MongoDB after backup`);
    }
    
    console.log('Google Sheets backup completed successfully');
    return { 
      success: true, 
      message: `Backup terminé. ${contacts.length} contacts et ${avis.length} avis transférés vers Google Sheets et supprimés de MongoDB.`,
      spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/' + spreadsheetId,
      contactsTransferred: contacts.length,
      avisTransferred: avis.length
    };
  } catch (error) {
    console.error('Google Sheets backup error:', error.message);
    return { success: false, message: error.message };
  }
}

async function backupCollection(sheets, spreadsheetId, sheetName, data, headers, appendMode = false) {
  try {
    const existingSheets = await sheets.spreadsheets.get({
      spreadsheetId: spreadsheetId
    });
    
    const sheetExists = existingSheets.data.sheets.some(
      s => s.properties.title === sheetName
    );
    
    if (!sheetExists) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: spreadsheetId,
        resource: {
          requests: [{
            addSheet: { properties: { title: sheetName } }
          }]
        }
      });
      await sheets.spreadsheets.values.update({
        spreadsheetId: spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        resource: { values: [headers] }
      });
    }
    
    if (!appendMode) {
      await sheets.spreadsheets.values.clear({
        spreadsheetId: spreadsheetId,
        range: `${sheetName}!A:Z`
      });
      
      const rows = data.map(item => {
        return headers.map(header => {
          const key = header.toLowerCase().replace(/\s/g, '');
          if (key === 'timestamp') return item.createdAt ? new Date(item.createdAt).toISOString() : '';
          if (key === 'imageurl') return item.imageUrl || '';
          if (key === 'clienttype') return item.clientType || '';
          return item[key] || item[header] || '';
        });
      });
      
      await sheets.spreadsheets.values.update({
        spreadsheetId: spreadsheetId,
        range: `${sheetName}!A1`,
        valueInputOption: 'RAW',
        resource: { values: [headers, ...rows] }
      });
    } else {
      if (data.length > 0) {
        const rows = data.map(item => {
          return headers.map(header => {
            const key = header.toLowerCase().replace(/\s/g, '');
            if (key === 'timestamp') return item.createdAt ? new Date(item.createdAt).toISOString() : '';
            if (key === 'imageurl') return item.imageUrl || '';
            if (key === 'clienttype') return item.clientType || '';
            return item[key] || item[header] || '';
          });
        });
        
        await sheets.spreadsheets.values.append({
          spreadsheetId: spreadsheetId,
          range: `${sheetName}!A:H`,
          valueInputOption: 'RAW',
          insertDataOption: 'INSERT_ROWS',
          resource: { values: rows }
        });
      }
    }
    
    console.log(`Backed up ${data.length} items to ${sheetName}${appendMode ? ' (append mode)' : ''}`);
  } catch (error) {
    console.error(`Error backing up ${sheetName}:`, error.message);
    throw error;
  }
}

module.exports = { backupToGoogleSheets };
