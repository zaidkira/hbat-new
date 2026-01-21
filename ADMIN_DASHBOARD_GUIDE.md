# Admin Dashboard Guide

## 🔐 Accès au Tableau de Bord Admin

Le tableau de bord admin est accessible via une route cachée qui n'apparaît nulle part sur le site public.

### Comment y accéder :

1. **URL directe** : Ajoutez `#habib` à la fin de l'URL de votre site
   - Exemple : `https://votre-site.com#habib`
   - Ou en local : `http://localhost:3000#habib` (ou `http://localhost:5173#habib` si Vite utilise le port par défaut)

2. **Mot de passe par défaut** : `H-BAT-Admin-2025`
   - ⚠️ **IMPORTANT** : Changez ce mot de passe dans le fichier `src/utils/adminAuth.ts` (ligne 7)

### Fonctionnalités du Dashboard

#### 1. **Gestion des News Articles**
- Créer, modifier et supprimer des articles de news
- Les articles apparaissent sur la page `/news`
- Catégories disponibles : Ravalement, Peinture, Isolation, Échafaudage

#### 2. **Gestion des Actualités**
- Créer, modifier et supprimer des actualités
- Les actualités apparaissent sur la page `/actualites`
- Catégories disponibles : Aides Financières, Réglementation, Conseils, Guide Pratique, Syndics

#### 3. **Consultation des Soumissions de Contact**
- Voir toutes les soumissions du formulaire de contact
- Les données sont récupérées depuis Google Sheets via Google Apps Script

### Configuration Google Apps Script

Pour que la consultation des soumissions de contact fonctionne, vous devez ajouter un endpoint dans votre Google Apps Script :

```javascript
// Dans votre Google Apps Script
function doGet(e) {
  const type = e.parameter.type;
  
  if (type === 'getContacts') {
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Contacts'); // Ajustez le nom de la feuille
    const data = sheet.getDataRange().getValues();
    const headers = data[0];
    const contacts = [];
    
    for (let i = 1; i < data.length; i++) {
      const row = data[i];
      contacts.push({
        name: row[0] || '',
        email: row[1] || '',
        phone: row[2] || '',
        subject: row[3] || '',
        message: row[4] || '',
        clientType: row[5] || '',
        date: row[6] || ''
      });
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      success: true,
      contacts: contacts
    })).setMimeType(ContentService.MimeType.JSON);
  }
  
  // ... autres endpoints
}
```

### Sécurité

- Le dashboard est complètement caché du site public (pas de liens dans la navigation)
- Authentification par mot de passe (session de 24h)
- Les données sont stockées dans localStorage (côté client)
- Pour la production, considérez :
  - Changer le mot de passe par défaut
  - Ajouter une authentification plus robuste (JWT, OAuth)
  - Stocker les données dans une base de données sécurisée

### Changer le Mot de Passe

1. Ouvrez `src/utils/adminAuth.ts`
2. Modifiez la ligne 7 :
   ```typescript
   const ADMIN_PASSWORD = 'Votre-Nouveau-Mot-De-Passe-Securise';
   ```

### Notes Importantes

- Les articles de news sont stockés dans `localStorage` (clé: `hbat-articles`)
- Les actualités sont stockées dans `localStorage` (clé: `hbat-actualites`)
- Les données persistent entre les sessions mais sont spécifiques au navigateur
- Pour un stockage permanent, considérez l'intégration avec une base de données

