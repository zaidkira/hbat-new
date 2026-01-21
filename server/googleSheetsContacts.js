const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');

const CONTACTS_CONFIG_FILE = path.join(__dirname, 'contacts-spreadsheet-config.json');
const CONTACTS_SHEET_NAME = 'Contacts';

let connectionSettings = null;
let cachedSpreadsheetId = null;

function loadContactsSpreadsheetId() {
  try {
    if (fs.existsSync(CONTACTS_CONFIG_FILE)) {
      const config = JSON.parse(fs.readFileSync(CONTACTS_CONFIG_FILE, 'utf8'));
      return config.spreadsheetId;
    }
  } catch (error) {
    console.error('Error loading contacts spreadsheet config:', error.message);
  }
  return null;
}

function saveContactsSpreadsheetId(spreadsheetId) {
  try {
    fs.writeFileSync(CONTACTS_CONFIG_FILE, JSON.stringify({ spreadsheetId }, null, 2));
    console.log('Contacts Spreadsheet ID saved:', spreadsheetId);
  } catch (error) {
    console.error('Error saving contacts spreadsheet config:', error.message);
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

async function getGoogleClients() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return {
    sheets: google.sheets({ version: 'v4', auth: oauth2Client }),
    gmail: google.gmail({ version: 'v1', auth: oauth2Client })
  };
}

async function getOrCreateContactsSpreadsheet(sheets) {
  if (cachedSpreadsheetId) {
    try {
      await sheets.spreadsheets.get({ spreadsheetId: cachedSpreadsheetId });
      return cachedSpreadsheetId;
    } catch (error) {
      console.log('Cached contacts spreadsheet not accessible, will create new one');
      cachedSpreadsheetId = null;
    }
  }

  const savedId = loadContactsSpreadsheetId();
  if (savedId) {
    try {
      await sheets.spreadsheets.get({ spreadsheetId: savedId });
      cachedSpreadsheetId = savedId;
      return savedId;
    } catch (error) {
      console.log('Saved contacts spreadsheet not accessible, will create new one');
    }
  }

  console.log('Creating new contacts spreadsheet...');
  const response = await sheets.spreadsheets.create({
    resource: {
      properties: {
        title: 'H-BAT Rénovation - Contacts'
      },
      sheets: [
        { properties: { title: CONTACTS_SHEET_NAME } }
      ]
    }
  });

  const newSpreadsheetId = response.data.spreadsheetId;
  console.log('Created new contacts spreadsheet:', newSpreadsheetId);
  console.log('Spreadsheet URL: https://docs.google.com/spreadsheets/d/' + newSpreadsheetId);
  
  saveContactsSpreadsheetId(newSpreadsheetId);
  cachedSpreadsheetId = newSpreadsheetId;
  
  const headers = ['ID', 'Date', 'Nom', 'Email', 'Téléphone', 'Type Client', 'Sujet', 'Message', 'Statut'];
  await sheets.spreadsheets.values.update({
    spreadsheetId: newSpreadsheetId,
    range: `${CONTACTS_SHEET_NAME}!A1`,
    valueInputOption: 'RAW',
    resource: { values: [headers] }
  });
  
  return newSpreadsheetId;
}

async function addContact(contactData) {
  try {
    const { sheets } = await getGoogleClients();
    const spreadsheetId = await getOrCreateContactsSpreadsheet(sheets);
    
    const id = Date.now().toString();
    const date = new Date().toLocaleString('fr-FR', { 
      timeZone: 'Europe/Paris',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    
    const row = [
      id,
      date,
      contactData.name || '',
      contactData.email || '',
      contactData.phone || '',
      contactData.clientType || 'particulier',
      contactData.subject || '',
      contactData.message || '',
      'nouveau'
    ];
    
    await sheets.spreadsheets.values.append({
      spreadsheetId: spreadsheetId,
      range: `${CONTACTS_SHEET_NAME}!A:I`,
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      resource: { values: [row] }
    });
    
    console.log('Contact added to Google Sheets:', contactData.name);
    
    await sendEmailNotification(contactData);
    
    return { 
      success: true, 
      message: 'Contact enregistré avec succès',
      id: id,
      spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/' + spreadsheetId
    };
  } catch (error) {
    console.error('Error adding contact to Google Sheets:', error.message);
    throw error;
  }
}

async function sendEmailNotification(contactData) {
  try {
    const { gmail } = await getGoogleClients();
    
    const userInfo = await gmail.users.getProfile({ userId: 'me' });
    const userEmail = userInfo.data.emailAddress;
    
    const subject = `Nouveau contact H-BAT: ${contactData.name}`;
    const body = `
Nouveau contact reçu sur le site H-BAT Rénovation

Informations du contact:
------------------------
Nom: ${contactData.name}
Email: ${contactData.email}
Téléphone: ${contactData.phone}
Type de client: ${contactData.clientType || 'particulier'}
Sujet: ${contactData.subject || 'Non spécifié'}

Message:
${contactData.message || 'Aucun message'}

------------------------
Date: ${new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' })}
    `.trim();
    
    const message = [
      `From: ${userEmail}`,
      `To: ${userEmail}`,
      `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=UTF-8',
      '',
      body
    ].join('\r\n');
    
    const encodedMessage = Buffer.from(message)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
    
    await gmail.users.messages.send({
      userId: 'me',
      resource: { raw: encodedMessage }
    });
    
    console.log('Email notification sent to:', userEmail);
    return { success: true };
  } catch (error) {
    console.error('Error sending email notification:', error.message);
    return { success: false, message: error.message };
  }
}

async function getContacts() {
  try {
    const { sheets } = await getGoogleClients();
    const spreadsheetId = await getOrCreateContactsSpreadsheet(sheets);
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: spreadsheetId,
      range: `${CONTACTS_SHEET_NAME}!A:I`
    });
    
    const rows = response.data.values || [];
    if (rows.length <= 1) {
      return { success: true, contacts: [], count: 0 };
    }
    
    const contacts = rows.slice(1).map(row => ({
      id: row[0] || '',
      date: row[1] || '',
      dateFormatted: row[1] || '',
      name: row[2] || '',
      email: row[3] || '',
      phone: row[4] || '',
      clientType: row[5] || 'particulier',
      subject: row[6] || '',
      message: row[7] || '',
      status: row[8] || 'nouveau'
    })).reverse();
    
    return { success: true, contacts, count: contacts.length };
  } catch (error) {
    console.error('Error getting contacts from Google Sheets:', error.message);
    throw error;
  }
}

async function deleteContact(contactId) {
  try {
    const { sheets } = await getGoogleClients();
    const spreadsheetId = await getOrCreateContactsSpreadsheet(sheets);
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId: spreadsheetId,
      range: `${CONTACTS_SHEET_NAME}!A:I`
    });
    
    const rows = response.data.values || [];
    const rowIndex = rows.findIndex(row => row[0] === contactId);
    
    if (rowIndex === -1) {
      return { success: false, message: 'Contact non trouvé' };
    }
    
    const spreadsheet = await sheets.spreadsheets.get({ spreadsheetId });
    const sheet = spreadsheet.data.sheets.find(s => s.properties.title === CONTACTS_SHEET_NAME);
    const sheetId = sheet.properties.sheetId;
    
    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: spreadsheetId,
      resource: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId: sheetId,
              dimension: 'ROWS',
              startIndex: rowIndex,
              endIndex: rowIndex + 1
            }
          }
        }]
      }
    });
    
    console.log('Contact deleted from Google Sheets:', contactId);
    return { success: true, message: 'Contact supprimé' };
  } catch (error) {
    console.error('Error deleting contact from Google Sheets:', error.message);
    throw error;
  }
}

module.exports = { addContact, getContacts, deleteContact };
