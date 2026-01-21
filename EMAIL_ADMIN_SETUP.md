# 📧 Configuration Email Admin

## ✅ Changement Effectué

Le système d'authentification a été modifié pour utiliser **votre adresse email Gmail** au lieu d'un mot de passe.

## 🔧 Configuration Actuelle

**Fichier:** `src/utils/adminAuth.ts`  
**Ligne 9:** 
```typescript
const ADMIN_EMAIL = 'mehdi.mokkdes@gmail.com';
```

## 📝 Comment Changer l'Email Admin

1. **Ouvrez le fichier:** `src/utils/adminAuth.ts`

2. **Trouvez la ligne 9:**
   ```typescript
   const ADMIN_EMAIL = 'mehdi.mokkdes@gmail.com';
   ```

3. **Remplacez par votre email Gmail:**
   ```typescript
   const ADMIN_EMAIL = 'votre-email@gmail.com';
   ```

4. **Sauvegardez le fichier**

5. **Redémarrez le serveur:**
   ```bash
   npm run dev
   ```

## 🚀 Comment Utiliser

1. **Accédez à la page admin:**
   ```
   http://localhost:3000/#habib
   ```

2. **Entrez votre adresse email Gmail** (celle configurée dans `adminAuth.ts`)

3. **Cliquez sur "Se connecter"**

4. **Seul cet email pourra accéder au dashboard!**

## 🔒 Sécurité

- ✅ Seul l'email configuré peut accéder
- ✅ La comparaison est insensible à la casse (majuscules/minuscules)
- ✅ Les espaces sont automatiquement supprimés
- ⚠️ L'email est visible dans le code source

## 📋 Exemple

Si votre email est configuré comme `mehdi.mokkdes@gmail.com`, vous pouvez entrer:
- `mehdi.mokkdes@gmail.com` ✅
- `Mehdi.Mokkdes@Gmail.com` ✅ (insensible à la casse)
- `  mehdi.mokkdes@gmail.com  ` ✅ (espaces supprimés)
- `autre.email@gmail.com` ❌ (ne fonctionnera pas)

## ⚠️ Important

- Changez l'email dans `src/utils/adminAuth.ts` avant de déployer en production
- Gardez ce fichier privé et ne le partagez pas publiquement
- Pour plus de sécurité en production, considérez l'utilisation de variables d'environnement

