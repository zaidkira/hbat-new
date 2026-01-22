const { google } = require('googleapis');

let connectionSettings = null;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    throw new Error('X_REPLIT_TOKEN not found for repl/depl');
  }

  connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-mail',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken
      }
    }
  ).then(res => res.json()).then(data => data.items?.[0]);

  const accessToken = connectionSettings?.settings?.access_token || connectionSettings?.settings?.oauth?.credentials?.access_token;

  if (!connectionSettings || !accessToken) {
    throw new Error('Gmail not connected');
  }
  return accessToken;
}

async function getGmailClient() {
  const accessToken = await getAccessToken();

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

const COMPANY_NAME = 'H-BAT Rénovation';
const COMPANY_PHONE = '01 77 99 72 86';
const COMPANY_PHONE_MOBILE = '06 05 66 21 58';
const COMPANY_EMAIL = 'contact@hbatrenovation.com';

function createClientEmailBody(clientName) {
  return `Bonjour ${clientName || 'Madame, Monsieur'},

Nous avons bien reçu votre demande de contact et nous vous remercions de votre intérêt pour nos services.

✅ VOTRE DEMANDE A ÉTÉ ENREGISTRÉE

Notre équipe va examiner votre demande et vous contactera dans les plus brefs délais (sous 24h).

📞 CONTACTEZ-NOUS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Téléphone : ${COMPANY_PHONE}
Mobile : ${COMPANY_PHONE_MOBILE}
Email : ${COMPANY_EMAIL}

🏢 H-BAT RÉNOVATION
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
18 rue Brillat-Savarin
75013 Paris

Certification RGE • Garantie décennale

Merci de votre confiance !

L'équipe ${COMPANY_NAME}`;
}

function createAdminEmailBody(formData) {
  const clientTypeLabels = {
    'particulier': 'Particulier',
    'syndic': 'Syndic de copropriété',
    'professionnel': 'Professionnel'
  };
  
  return `🎯 NOUVEAU CONTACT REÇU

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

👤 INFORMATIONS CLIENT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Nom : ${formData.name || 'Non spécifié'}
Email : ${formData.email || 'Non spécifié'}
Téléphone : ${formData.phone || 'Non spécifié'}
Type de client : ${clientTypeLabels[formData.clientType] || formData.clientType || 'Particulier'}

📋 DEMANDE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Sujet : ${formData.subject || 'Non spécifié'}
Message : ${formData.message || 'Aucun message'}

⏰ Date de réception : ${new Date().toLocaleString('fr-FR')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Action requise : Contacter le client sous 24h
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━`;
}

function createEmailMessage(to, subject, body) {
  const message = [
    `To: ${to}`,
    `Subject: =?UTF-8?B?${Buffer.from(subject).toString('base64')}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    Buffer.from(body).toString('base64')
  ].join('\r\n');

  return Buffer.from(message).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function sendContactEmails(formData) {
  const results = { admin: false, client: false, errors: [] };
  
  try {
    const gmail = await getGmailClient();
    
    if (formData.email) {
      try {
        const clientSubject = `✅ Merci pour votre demande - ${COMPANY_NAME}`;
        const clientBody = createClientEmailBody(formData.name);
        const clientMessage = createEmailMessage(formData.email, clientSubject, clientBody);
        
        await gmail.users.messages.send({
          userId: 'me',
          requestBody: {
            raw: clientMessage
          }
        });
        
        console.log('✅ Client confirmation email sent to:', formData.email);
        results.client = true;
      } catch (error) {
        console.error('❌ Client email failed:', error.message);
        results.errors.push('Client email: ' + error.message);
      }
    }
    
    try {
      const adminSubject = `🎯 Nouveau contact - ${formData.name || 'Client'}`;
      const adminBody = createAdminEmailBody(formData);
      const adminMessage = createEmailMessage(COMPANY_EMAIL, adminSubject, adminBody);
      
      await gmail.users.messages.send({
        userId: 'me',
        requestBody: {
          raw: adminMessage
        }
      });
      
      console.log('✅ Admin notification email sent');
      results.admin = true;
    } catch (error) {
      console.error('❌ Admin email failed:', error.message);
      results.errors.push('Admin email: ' + error.message);
    }
    
  } catch (error) {
    console.error('❌ Gmail connection error:', error.message);
    results.errors.push('Gmail connection: ' + error.message);
  }
  
  return results;
}

module.exports = { sendContactEmails };
