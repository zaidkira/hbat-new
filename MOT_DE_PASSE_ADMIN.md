# 🔑 Mot de Passe Admin - Instructions

## Mot de Passe Actuel

Le mot de passe par défaut est :

```
H-BAT-Admin-2025
```

## ⚠️ Points Importants

1. **Respectez exactement la casse** (majuscules/minuscules) :
   - `H-BAT-Admin-2025` ✅ (correct)
   - `h-bat-admin-2025` ❌ (incorrect - tout en minuscules)
   - `H-BAT-ADMIN-2025` ❌ (incorrect - ADMIN en majuscules)

2. **Respectez les tirets** :
   - `H-BAT-Admin-2025` ✅ (correct)
   - `H BAT Admin 2025` ❌ (incorrect - espaces au lieu de tirets)
   - `HBATAdmin2025` ❌ (incorrect - pas de tirets)

3. **Pas d'espaces avant ou après** :
   - `H-BAT-Admin-2025` ✅ (correct)
   - ` H-BAT-Admin-2025 ` ❌ (incorrect - espaces)

## 📝 Comment Entrer le Mot de Passe

1. Ouvrez la page admin : `http://localhost:3000/#habib`
2. Dans le champ "Mot de passe", tapez exactement :
   ```
   H-BAT-Admin-2025
   ```
3. Cliquez sur "Se connecter"

## 🔄 Changer le Mot de Passe

Si vous voulez changer le mot de passe :

1. Ouvrez le fichier : `src/utils/adminAuth.ts`
2. Trouvez la ligne 8 :
   ```typescript
   const ADMIN_PASSWORD = 'H-BAT-Admin-2025';
   ```
3. Remplacez par votre nouveau mot de passe :
   ```typescript
   const ADMIN_PASSWORD = 'Votre-Nouveau-Mot-De-Passe';
   ```
4. Sauvegardez le fichier
5. Redémarrez le serveur (`npm run dev`)

## 🐛 Si le Mot de Passe Ne Fonctionne Toujours Pas

1. **Vérifiez dans le code** :
   - Ouvrez `src/utils/adminAuth.ts`
   - Ligne 8 doit contenir : `const ADMIN_PASSWORD = 'H-BAT-Admin-2025';`

2. **Copiez-collez le mot de passe** :
   - Ne le tapez pas manuellement
   - Copiez depuis ce fichier et collez-le dans le champ

3. **Vérifiez le navigateur** :
   - Essayez dans un autre navigateur (Chrome, Firefox, Edge)
   - Videz le cache : `Ctrl + Shift + R`

4. **Redémarrez le serveur** :
   ```bash
   # Arrêtez le serveur (Ctrl + C)
   npm run dev
   ```

## 📋 Résumé

- **Mot de passe** : `H-BAT-Admin-2025`
- **URL admin** : `http://localhost:3000/#habib`
- **Fichier du mot de passe** : `src/utils/adminAuth.ts` (ligne 8)

