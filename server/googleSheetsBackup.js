const { google } = require('googleapis');

const SPREADSHEET_ID = '1stKGtp-uLfV-NHBtACtl3eGLWEOwmZp9U5XwuZDc2l4';

async function getGoogleSheetsClient() {
  if (!process.env.GOOGLE_SERVICE_ACCOUNT_KEY) {
    console.log('Google Sheets backup not configured - GOOGLE_SERVICE_ACCOUNT_KEY not set');
    return null;
  }
  
  try {
    const credentials = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY);
    const auth = new google.auth.GoogleAuth({
      credentials,
      scopes: ['https://www.googleapis.com/auth/spreadsheets']
    });
    
    return google.sheets({ version: 'v4', auth });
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
