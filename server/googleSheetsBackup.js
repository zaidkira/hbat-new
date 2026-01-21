const { google } = require('googleapis');

const SPREADSHEET_ID = '1stKGtp-uLfV-NHBtACtl3eGLWEOwmZp9U5XwuZDc2l4';

let connectionSettings = null;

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

async function backupToGoogleSheets(db) {
  const sheets = await getGoogleSheetsClient();
  if (!sheets) {
    console.log('Skipping Google Sheets backup - not configured');
    return { success: false, message: 'Google Sheets not configured' };
  }
  
  try {
    const [contacts, avis, news, realizations, actualites] = await Promise.all([
      db.collection('contacts').find({}).toArray(),
      db.collection('avis').find({}).toArray(),
      db.collection('news').find({}).toArray(),
      db.collection('realizations').find({}).toArray(),
      db.collection('actualites').find({}).toArray()
    ]);
    
    await backupCollection(sheets, 'Contacts_Backup', contacts, ['Timestamp', 'Name', 'Email', 'Phone', 'ClientType', 'Subject', 'Message', 'Status']);
    await backupCollection(sheets, 'Avis_Backup', avis, ['Timestamp', 'Name', 'Rating', 'Comment', 'Service', 'Location', 'Status']);
    await backupCollection(sheets, 'News_Backup', news, ['Timestamp', 'Title', 'Description', 'Category', 'ImageUrl']);
    await backupCollection(sheets, 'Realizations_Backup', realizations, ['Timestamp', 'Title', 'Description', 'Category', 'ImageUrl', 'Location']);
    await backupCollection(sheets, 'Actualites_Backup', actualites, ['Timestamp', 'Title', 'Description', 'Category', 'ImageUrl']);
    
    console.log('Google Sheets backup completed successfully');
    return { success: true, message: 'Backup completed' };
  } catch (error) {
    console.error('Google Sheets backup error:', error.message);
    return { success: false, message: error.message };
  }
}

async function backupCollection(sheets, sheetName, data, headers) {
  if (!data || data.length === 0) return;
  
  try {
    const existingSheets = await sheets.spreadsheets.get({
      spreadsheetId: SPREADSHEET_ID
    });
    
    const sheetExists = existingSheets.data.sheets.some(
      s => s.properties.title === sheetName
    );
    
    if (!sheetExists) {
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: SPREADSHEET_ID,
        resource: {
          requests: [{
            addSheet: { properties: { title: sheetName } }
          }]
        }
      });
    }
    
    await sheets.spreadsheets.values.clear({
      spreadsheetId: SPREADSHEET_ID,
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
      spreadsheetId: SPREADSHEET_ID,
      range: `${sheetName}!A1`,
      valueInputOption: 'RAW',
      resource: {
        values: [headers, ...rows]
      }
    });
    
    console.log(`Backed up ${data.length} items to ${sheetName}`);
  } catch (error) {
    console.error(`Error backing up ${sheetName}:`, error.message);
  }
}

module.exports = { backupToGoogleSheets };
