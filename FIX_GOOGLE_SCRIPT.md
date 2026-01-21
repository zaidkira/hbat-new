# 🔧 Fix pour votre Google Apps Script

## ⚠️ Problème Actuel

Votre script retourne : `{"success":false,"message":"Unknown GET request type"}`

Cela signifie que votre script ne reconnaît pas le type de requête `getContacts`.

---

## ✅ Solution : Ajouter l'endpoint dans votre Google Apps Script

### Étape 1 : Ouvrir votre Google Apps Script

1. Allez sur : https://script.google.com
2. Trouvez votre projet avec l'URL : `AKfycbwURykRDgXPl4QL4B_nrDsLAjhqAI2uIwfAKKwf73gMa8LBctAY1IUm8ZCI6MelSQWf`

### Étape 2 : Ajouter le code suivant

Ajoutez cette fonction dans votre script existant :

```javascript
function doGet(e) {
  const type = e.parameter.type;
  
  // Ajoutez cette condition pour getContacts
  if (type === 'getContacts' || type === 'getContactSubmissions' || type === 'contacts') {
    return getContactsFromSheet();
  }
  
  // Vos autres conditions existantes...
  // Par exemple :
  // if (type === 'contact') { ... }
  // if (type === 'getAvis') { ... }
  
  // Si aucun type ne correspond
  return ContentService.createTextOutput(JSON.stringify({
    success: false,
    message: 'Unknown GET request type'
  })).setMimeType(ContentService.MimeType.JSON);
}

// Nouvelle fonction pour récupérer les contacts
function getContactsFromSheet() {
  try {
    // Récupérer la feuille (essayez différents noms)
    let sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Contacts');
    
    // Si la feuille "Contacts" n'existe pas, utilisez la première feuille
    if (!sheet) {
      sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    }
    
    const data = sheet.getDataRange().getValues();
    
    // Si pas de données
    if (data.length <= 1) {
      return ContentService.createTextOutput(JSON.stringify({
        success: true,
        contacts: []
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    // En-têtes (première ligne)
    const headers = data[0].map(h => String(h).toLowerCase().trim());
    
    // Trouver les indices des colonnes
    const getColIndex = (possibleNames) => {
      for (let i = 0; i < headers.length; i++) {
        if (possibleNames.includes(headers[i])) return i;
      }
      return -1;
    };
    
    const nameIndex = getColIndex(['name', 'nom']);
    const emailIndex = getColIndex(['email', 'e-mail']);
    const phoneIndex = getColIndex(['phone', 'téléphone', 'tel', 'telephone']);
    const subjectIndex = getColIndex(['subject', 'sujet']);
    const messageIndex = getColIndex(['message', 'msg']);
    const clientTypeIndex = getColIndex(['clienttype', 'type', 'client_type', 'typeclient']);
    const dateIndex = getColIndex(['date', 'timestamp']);
    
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
      message: 'Erreur: ' + error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}
```

---

## 📋 Structure de votre Google Sheet

Assurez-vous que votre feuille Google Sheets a ces colonnes (l'ordre n'est pas important) :

| Name | Email | Phone | Subject | Message | ClientType | Date |
|------|-------|-------|---------|---------|------------|------|
| Jean Dupont | jean@email.com | 0123456789 | Devis | Message... | particulier | 2025-01-15 |

**Noms de colonnes acceptés :**
- **Name** : name, nom
- **Email** : email, e-mail
- **Phone** : phone, téléphone, tel, telephone
- **Subject** : subject, sujet
- **Message** : message, msg
- **ClientType** : clienttype, type, client_type, typeclient
- **Date** : date, timestamp

---

## 🔄 Étape 3 : Sauvegarder et Redéployer

1. **Sauvegardez** le script (Ctrl+S)
2. **Déployez** → **Gérer les déploiements**
3. Cliquez sur l'icône **✏️ (Modifier)** du déploiement actif
4. Choisissez **Nouvelle version**
5. Cliquez sur **Déployer**
6. **Important** : Copiez la nouvelle URL si elle change

---

## ✅ Étape 4 : Tester

Testez l'URL directement dans votre navigateur :

```
https://script.google.com/macros/s/AKfycbwURykRDgXPl4QL4B_nrDsLAjhqAI2uIwfAKKwf73gMa8LBctAY1IUm8ZCI6MelSQWf/exec?type=getContacts
```

Vous devriez voir :
```json
{
  "success": true,
  "contacts": [
    {
      "name": "Jean Dupont",
      "email": "jean@email.com",
      ...
    }
  ]
}
```

---

## 🎯 Étape 5 : Vérifier dans le Dashboard

1. Allez sur : `http://localhost:3000/#habib`
2. Onglet **"Soumissions Contact"**
3. Cliquez sur **"Actualiser"**
4. Vous devriez voir vos clients ! 🎉

---

## 🐛 Si ça ne fonctionne toujours pas

1. **Vérifiez la console** (F12) pour voir les erreurs
2. **Vérifiez le nom de la feuille** dans Google Sheets
3. **Vérifiez les noms de colonnes** (doivent correspondre)
4. **Testez l'URL directement** dans le navigateur

---

## 📝 Note

L'URL a été mise à jour dans le code pour utiliser votre script. Une fois que vous aurez ajouté l'endpoint `getContacts`, tout devrait fonctionner !

