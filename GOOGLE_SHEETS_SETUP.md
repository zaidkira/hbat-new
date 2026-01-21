# 📊 Configuration Google Sheets pour les Soumissions Contact

## 🎯 Objectif

Récupérer toutes les soumissions de contact depuis Google Sheets et les afficher dans le dashboard admin.

---

## 📋 Étape 1: Vérifier votre Google Apps Script

Votre Google Apps Script doit avoir un endpoint qui retourne les contacts. Voici comment l'ajouter :

### Code à ajouter dans votre Google Apps Script :

```javascript
function doGet(e) {
  const type = e.parameter.type;
  
  if (type === 'getContacts' || type === 'getContactSubmissions' || type === 'contacts') {
    try {
      // Récupérer la feuille de calcul (ajustez le nom si nécessaire)
      const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Contacts');
      
      // Si la feuille n'existe pas, essayez 'Sheet1' ou le nom par défaut
      if (!sheet) {
        const defaultSheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
        return getContactsFromSheet(defaultSheet);
      }
      
      return getContactsFromSheet(sheet);
    } catch (error) {
      return ContentService.createTextOutput(JSON.stringify({
        success: false,
        message: 'Erreur: ' + error.toString()
      })).setMimeType(ContentService.MimeType.JSON);
    }
  }
  
  // ... autres endpoints existants
}

function getContactsFromSheet(sheet) {
  try {
    const data = sheet.getDataRange().getValues();
    
    // Si pas de données
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        contacts: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // En-têtes (première ligne)
    const headers = data[0];
    
    // Trouver les indices des colonnes (flexible selon votre structure)
    const nameIndex = findColumnIndex(headers, ['name', 'nom', 'Name', 'Nom']);
    const emailIndex = findColumnIndex(headers, ['email', 'Email', 'e-mail']);
    const phoneIndex = findColumnIndex(headers, ['phone', 'téléphone', 'Phone', 'Téléphone', 'tel']);
    const subjectIndex = findColumnIndex(headers, ['subject', 'sujet', 'Subject', 'Sujet']);
    const messageIndex = findColumnIndex(headers, ['message', 'Message', 'msg']);
    const clientTypeIndex = findColumnIndex(headers, ['clientType', 'type', 'Type', 'client_type']);
    const dateIndex = findColumnIndex(headers, ['date', 'Date', 'timestamp', 'Timestamp']);
    
    const contacts = [];
    
    // Parcourir les lignes (sauf l'en-tête)
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      
      // Ignorer les lignes vides
      if (!row[nameIndex] && !row[emailIndex]) continue;
      
      const contact = {
        name: row[nameIndex] || '',
        email: row[emailIndex] || '',
        phone: row[phoneIndex] || '',
        subject: row[subjectIndex] || '',
        message: row[messageIndex] || '',
        clientType: row[clientTypeIndex] || 'particulier',
        date: row[dateIndex] || new Date().toISOString()
      };
      
      contacts.push(contact);
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      contacts: contacts
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: 'Erreur lors de la lecture: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

// Fonction helper pour trouver l'index d'une colonne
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
```

---

## 📊 Structure Recommandée de votre Google Sheet

Votre feuille Google Sheets devrait avoir cette structure :

| Name | Email | Phone | Subject | Message | ClientType | Date |
|------|-------|-------|---------|---------|------------|------|
| Jean Dupont | jean@email.com | 0123456789 | Devis | Je veux un devis... | particulier | 2025-01-15 |
| Marie Martin | marie@email.com | 0987654321 | Question | J'ai une question... | syndic | 2025-01-16 |

**Noms de colonnes acceptés :**
- **Name/Nom** : name, nom, Name, Nom
- **Email** : email, Email, e-mail
- **Phone/Téléphone** : phone, téléphone, Phone, Téléphone, tel
- **Subject/Sujet** : subject, sujet, Subject, Sujet
- **Message** : message, Message, msg
- **ClientType** : clientType, type, Type, client_type
- **Date** : date, Date, timestamp, Timestamp

---

## 🔧 Étape 2: Déployer le Script

1. Ouvrez votre Google Apps Script
2. Collez le code ci-dessus
3. **Déployez** → **Nouveau déploiement**
4. Type : **Application Web**
5. Exécuter en tant que : **Moi**
6. Qui peut y accéder : **Tout le monde**
7. Cliquez sur **Déployer**
8. Copiez l'URL du déploiement

---

## ✅ Étape 3: Tester

1. Allez dans votre dashboard admin : `http://localhost:3000/#habib`
2. Onglet **"Soumissions Contact"**
3. Cliquez sur **"Actualiser"**
4. Vous devriez voir vos contacts !

---

## 🐛 Dépannage

### Problème : "Aucune soumission"

**Solutions :**
1. Vérifiez que votre Google Apps Script a bien l'endpoint `getContacts`
2. Vérifiez que la feuille s'appelle "Contacts" ou utilisez la première feuille
3. Vérifiez que les noms de colonnes correspondent
4. Ouvrez la console du navigateur (F12) pour voir les erreurs

### Problème : "Erreur lors de la récupération"

**Solutions :**
1. Vérifiez que le script est déployé en mode "Tout le monde"
2. Vérifiez l'URL du script dans `AdminDashboard.tsx`
3. Testez l'URL directement dans le navigateur : `VOTRE_SCRIPT_URL?type=getContacts`

### Problème : Les données ne s'affichent pas correctement

**Solutions :**
1. Vérifiez le format des dates dans Google Sheets
2. Assurez-vous que toutes les colonnes ont des en-têtes
3. Vérifiez qu'il n'y a pas de lignes vides au début

---

## 📝 Exemple de Test

Testez votre endpoint directement :

```
https://script.google.com/macros/s/VOTRE_ID/exec?type=getContacts
```

Vous devriez voir un JSON comme :
```json
{
  "success": true,
  "contacts": [
    {
      "name": "Jean Dupont",
      "email": "jean@email.com",
      "phone": "0123456789",
      "subject": "Devis",
      "message": "Je veux un devis...",
      "clientType": "particulier",
      "date": "2025-01-15T10:30:00.000Z"
    }
  ]
}
```

---

## 🚀 Une fois Configuré

Vous pourrez :
- ✅ Voir toutes les soumissions dans le dashboard
- ✅ Rechercher et filtrer les contacts
- ✅ Voir les détails complets
- ✅ Contacter directement les clients (email/appel)

