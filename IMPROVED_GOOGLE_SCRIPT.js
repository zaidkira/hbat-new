/**
 * H-BAT Rénovation - Google Apps Script
 * Version améliorée et optimisée
 * Gère les soumissions de contact, les avis clients, et les emails automatiques
 */

// Configuration
const SPREADSHEET_ID = '1stKGtp-uLfV-NHBtACtl3eGLWEOwmZp9U5XwuZDc2l4';
const ADMIN_EMAIL = 'contact@hbatrenovation.com';
const COMPANY_NAME = 'H-BAT Rénovation';
const COMPANY_PHONE = '01 77 99 72 86';
const COMPANY_PHONE_MOBILE = '06 05 66 21 58';

/**
 * Handle POST requests (form submissions)
 */
function doPost(e) {
  console.log('🚀 doPost started');
  
  try {
    if (!e || !e.parameter) {
      console.error('❌ No data received');
      return createResponse(false, 'No form data received');
    }
    
    console.log('📨 Request type:', e.parameter.type);
    
    const requestType = e.parameter.type;
    if (!requestType) {
      return createResponse(false, 'Missing request type');
    }
    
    const spreadsheet = getSpreadsheet();
    if (!spreadsheet) {
      return createResponse(false, 'Cannot access database');
    }
    
    // Route to appropriate handler
    switch (requestType) {
      case 'contact':
        return processContactForm(e.parameter, spreadsheet);
      case 'rating':
        return processRatingForm(e.parameter, spreadsheet);
      default:
        return createResponse(false, 'Unknown request type: ' + requestType);
    }
    
  } catch (error) {
    console.error('💥 doPost error:', error.toString());
    return createResponse(false, 'Server error: ' + error.toString());
  }
}

/**
 * Handle GET requests (data retrieval)
 */
function doGet(e) {
  console.log('📨 doGet called');
  
  try {
    if (!e || !e.parameter) {
      return createResponse(false, 'Invalid request');
    }
    
    const requestType = e.parameter.type;
    console.log('🎯 GET Request type:', requestType);
    
    const spreadsheet = getSpreadsheet();
    if (!spreadsheet) {
      return createResponse(false, 'Cannot access database');
    }
    
    // Route to appropriate handler
    switch (requestType) {
      case 'getAvis':
        return getAvisData(spreadsheet);
      case 'getContacts':
      case 'getContactSubmissions':
      case 'contacts':
        return getContactsFromSheet(spreadsheet);
      default:
        return createResponse(false, 'Unknown GET request type: ' + requestType);
    }
    
  } catch (error) {
    console.error('💥 doGet error:', error.toString());
    return createResponse(false, 'GET error: ' + error.toString());
  }
}

/**
 * Get spreadsheet instance
 */
function getSpreadsheet() {
  try {
    return SpreadsheetApp.openById(SPREADSHEET_ID);
  } catch (error) {
    console.error('❌ Spreadsheet error:', error.toString());
    return null;
  }
}

/**
 * Process contact form submission
 */
function processContactForm(formData, spreadsheet) {
  console.log('📝 Processing contact form');
  
  try {
    const contactSheet = getOrCreateSheet(spreadsheet, 'Clients', [
      'Timestamp', 'Name', 'Email', 'Phone', 'Client Type', 'Subject', 'Message', 'Status'
    ]);
    
    // Validate required fields
    if (!formData.name || !formData.email || !formData.phone) {
      return createResponse(false, 'Missing required fields');
    }
    
    // Validate email format
    if (!isValidEmail(formData.email)) {
      return createResponse(false, 'Invalid email format');
    }
    
    const timestamp = new Date();
    
    // Save to sheet
    const rowData = [
      timestamp,
      sanitizeInput(formData.name),
      sanitizeInput(formData.email),
      sanitizeInput(formData.phone),
      formData.clientType || 'particulier',
      sanitizeInput(formData.subject || ''),
      sanitizeInput(formData.message || ''),
      'new'
    ];
    
    contactSheet.appendRow(rowData);
    console.log('✅ Contact saved to sheet');
    
    // Send emails
    const emailResults = sendContactEmails(formData);
    
    return createResponse(true, 
      'Form submitted successfully. ' +
      'Admin email: ' + (emailResults.admin ? 'Sent' : 'Failed') + '. ' +
      'Client email: ' + (emailResults.client ? 'Sent' : 'Failed')
    );
    
  } catch (error) {
    console.error('❌ Contact processing error:', error.toString());
    return createResponse(false, 'Error processing form: ' + error.toString());
  }
}

/**
 * Send emails to admin and client
 */
function sendContactEmails(formData) {
  const results = { admin: false, client: false };
  
  // Check email quota
  const remainingQuota = MailApp.getRemainingDailyQuota();
  if (remainingQuota <= 0) {
    console.error('❌ Email quota exhausted');
    return results;
  }
  
  // Send admin email
  try {
    const adminSubject = `🎯 Nouveau contact - ${formData.name || 'Client'}`;
    const adminBody = createAdminEmailBody(formData);
    
    MailApp.sendEmail({
      to: ADMIN_EMAIL,
      subject: adminSubject,
      body: adminBody
    });
    
    console.log('✅ Admin email sent');
    results.admin = true;
  } catch (error) {
    console.error('❌ Admin email failed:', error.toString());
  }
  
  // Send client confirmation email
  if (formData.email && isValidEmail(formData.email)) {
    try {
      const clientSubject = '✅ Merci pour votre demande - ' + COMPANY_NAME;
      const clientBody = createClientEmailBody(formData.name || '');
      
      MailApp.sendEmail({
        to: formData.email,
        subject: clientSubject,
        body: clientBody,
        name: COMPANY_NAME
      });
      
      console.log('✅ Client email sent');
      results.client = true;
    } catch (error) {
      console.error('❌ Client email failed:', error.toString());
    }
  }
  
  return results;
}

/**
 * Create admin email body
 */
function createAdminEmailBody(formData) {
  return `
🎯 NOUVEAU CONTACT REÇU

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 INFORMATIONS CLIENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Nom : ${formData.name || 'Non spécifié'}
Email : ${formData.email || 'Non spécifié'}
Téléphone : ${formData.phone || 'Non spécifié'}
Type de client : ${getClientTypeLabel(formData.clientType)}

📋 DEMANDE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Sujet : ${formData.subject || 'Non spécifié'}
Message : ${formData.message || 'Aucun message'}

⏰ Date de réception : ${new Date().toLocaleString('fr-FR')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Action requise : Contacter le client sous 24h
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `.trim();
}

/**
 * Create client confirmation email body
 */
function createClientEmailBody(clientName) {
  return `
Bonjour ${clientName || 'Madame, Monsieur'},

Nous avons bien reçu votre demande de contact et nous vous remercions de votre intérêt pour nos services.

✅ VOTRE DEMANDE A ÉTÉ ENREGISTRÉE

Notre équipe va examiner votre demande et vous contactera dans les plus brefs délais (sous 24h).

📞 CONTACTEZ-NOUS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Téléphone : ${COMPANY_PHONE}
Mobile : ${COMPANY_PHONE_MOBILE}
Email : ${ADMIN_EMAIL}

🏢 H-BAT RÉNOVATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
18 rue Brillat-Savarin
75013 Paris

Certification RGE • Garantie décennale

Merci de votre confiance !

L'équipe ${COMPANY_NAME}
  `.trim();
}

/**
 * Process rating form submission
 */
function processRatingForm(ratingData, spreadsheet) {
  console.log('⭐ Processing rating form');
  
  try {
    const avisSheet = getOrCreateSheet(spreadsheet, 'Avis', [
      'Timestamp', 'Name', 'Rating', 'Comment', 'Status', 'Service', 'Location'
    ]);
    
    const ratingValue = parseInt(ratingData.rating) || 0;
    
    if (ratingValue < 1 || ratingValue > 5) {
      return createResponse(false, 'Rating must be between 1 and 5');
    }
    
    const timestamp = new Date();
    
    const rowData = [
      timestamp,
      sanitizeInput(ratingData.name || 'Anonymous'),
      ratingValue,
      sanitizeInput(ratingData.comment || ''),
      'new',
      ratingData.service || 'Renovation Service',
      ratingData.location || 'Paris'
    ];
    
    avisSheet.appendRow(rowData);
    console.log('✅ Rating saved');
    
    return createResponse(true, 'Rating submitted successfully');
    
  } catch (error) {
    console.error('❌ Rating processing error:', error.toString());
    return createResponse(false, 'Error saving rating: ' + error.toString());
  }
}

/**
 * Get contacts from sheet
 */
function getContactsFromSheet(spreadsheet) {
  try {
    console.log('📋 Loading contacts');
    
    // Try 'Clients' sheet first, then default sheet
    let sheet = spreadsheet.getSheetByName('Clients');
    if (!sheet) {
      sheet = spreadsheet.getSheets()[0];
      console.log('⚠️ Using default sheet:', sheet.getName());
    }
    
    const data = sheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      console.log('ℹ️ No contact data found');
      return createContactsResponse([]);
    }
    
    // Get column indices
    const headers = data[0].map(h => String(h).toLowerCase().trim());
    const indices = {
      name: findColumnIndex(headers, ['name', 'nom']),
      email: findColumnIndex(headers, ['email', 'e-mail']),
      phone: findColumnIndex(headers, ['phone', 'téléphone', 'tel', 'telephone']),
      subject: findColumnIndex(headers, ['subject', 'sujet']),
      message: findColumnIndex(headers, ['message', 'msg']),
      clientType: findColumnIndex(headers, ['clienttype', 'type', 'client_type', 'client type']),
      date: findColumnIndex(headers, ['timestamp', 'date'])
    };
    
    console.log('📋 Column indices:', indices);
    
    const contacts = [];
    
    // Process rows
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      
      // Skip empty rows
      if (!row[indices.name] && !row[indices.email]) continue;
      
      const timestamp = row[indices.date];
      const dateValue = timestamp ? new Date(timestamp) : new Date();
      
      contacts.push({
        id: i,
        name: row[indices.name] || '',
        email: row[indices.email] || '',
        phone: row[indices.phone] || '',
        subject: row[indices.subject] || '',
        message: row[indices.message] || '',
        clientType: row[indices.clientType] || 'particulier',
        date: dateValue.toISOString(), // ISO format for easy sorting
        dateFormatted: formatDate(dateValue) // Human-readable format
      });
    }
    
    // Sort by date (newest first)
    contacts.sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return dateB - dateA;
    });
    
    console.log(`✅ Loaded ${contacts.length} contacts`);
    
    return createContactsResponse(contacts);
    
  } catch (error) {
    console.error('❌ Error reading contacts:', error.toString());
    return createResponse(false, 'Erreur lors de la lecture: ' + error.toString());
  }
}

/**
 * Get avis (testimonials) data
 */
function getAvisData(spreadsheet) {
  try {
    console.log('📊 Loading avis data');
    
    const avisSheet = getOrCreateSheet(spreadsheet, 'Avis', [
      'Timestamp', 'Name', 'Rating', 'Comment', 'Status', 'Service', 'Location'
    ]);
    
    const data = avisSheet.getDataRange().getValues();
    
    if (data.length <= 1) {
      console.log('ℹ️ No avis data found');
      return createAvisResponse([], 0);
    }
    
    const avis = data.slice(1)
      .map((row, index) => {
        const rating = parseInt(row[2]) || 0;
        if (rating < 1 || rating > 5) return null;
        
        return {
          id: 'avis-' + index,
          name: row[1] || 'Client',
          location: row[6] || 'Paris',
          service: row[5] || 'Service de Rénovation',
          rating: rating,
          message: row[3] || 'Excellent service!',
          date: formatDate(row[0])
        };
      })
      .filter(avis => avis !== null);
    
    // Sort by date (newest first)
    avis.sort((a, b) => {
      const dateA = new Date(a.date.split('/').reverse().join('-')).getTime();
      const dateB = new Date(b.date.split('/').reverse().join('-')).getTime();
      return dateB - dateA;
    });
    
    console.log(`✅ Loaded ${avis.length} avis`);
    
    return createAvisResponse(avis, avis.length);
    
  } catch (error) {
    console.error('❌ Error loading avis:', error.toString());
    return createResponse(false, 'Error loading testimonials: ' + error.toString());
  }
}

/**
 * Get or create sheet with headers
 */
function getOrCreateSheet(spreadsheet, sheetName, headers) {
  let sheet = spreadsheet.getSheetByName(sheetName);
  
  if (!sheet) {
    sheet = spreadsheet.insertSheet(sheetName);
    console.log('✅ Created new sheet:', sheetName);
  }
  
  // Initialize headers if sheet is empty
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
    sheet.getRange(1, 1, 1, headers.length).setBackground('#4285f4');
    sheet.getRange(1, 1, 1, headers.length).setFontColor('#ffffff');
    console.log('✅ Sheet initialized with headers');
  }
  
  return sheet;
}

/**
 * Find column index by possible names
 */
function findColumnIndex(headers, possibleNames) {
  for (let i = 0; i < headers.length; i++) {
    const header = String(headers[i]).toLowerCase().trim();
    for (const name of possibleNames) {
      if (header === name.toLowerCase()) {
        return i;
      }
    }
  }
  return -1;
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Sanitize input to prevent injection
 */
function sanitizeInput(input) {
  if (!input) return '';
  return String(input).trim().substring(0, 1000); // Limit length
}

/**
 * Get client type label in French
 */
function getClientTypeLabel(clientType) {
  if (!clientType) return 'Non spécifié';
  const labels = {
    'particulier': 'Particulier',
    'syndic': 'Syndic de copropriété',
    'professionnel': 'Professionnel'
  };
  return labels[clientType.toLowerCase()] || clientType;
}

/**
 * Format date in French format
 */
function formatDate(date) {
  if (!date) return 'Récent';
  const d = new Date(date);
  return d.toLocaleDateString('fr-FR', { 
    day: '2-digit', 
    month: '2-digit', 
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Create contacts response
 */
function createContactsResponse(contacts) {
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    contacts: contacts,
    count: contacts.length
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Create avis response
 */
function createAvisResponse(avis, count) {
  return ContentService.createTextOutput(JSON.stringify({
    success: true,
    avis: avis,
    count: count
  })).setMimeType(ContentService.MimeType.JSON);
}

/**
 * Create standard response
 */
function createResponse(success, message) {
  return ContentService.createTextOutput(JSON.stringify({
    success: success,
    message: message
  })).setMimeType(ContentService.MimeType.JSON);
}

