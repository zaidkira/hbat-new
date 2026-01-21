# 🔧 Résolution des Problèmes - Admin Dashboard

## Le site est inaccessible

### ✅ Solution 1: Vérifier que le serveur est démarré

1. **Ouvrez PowerShell ou Terminal** dans le dossier du projet:
   ```
   cd "C:\Users\Mehdi_mokkdes\Desktop\hbat yesser"
   ```

2. **Démarrez le serveur de développement**:
   ```bash
   npm run dev
   ```

3. **Attendez** que vous voyiez un message comme:
   ```
   VITE v6.x.x  ready in xxx ms
   
   ➜  Local:   http://localhost:3000/
   ➜  Network: use --host to expose
   ```

4. **Notez le port** affiché (peut être 3000, 5173, ou un autre)

### ✅ Solution 2: Utiliser le bon port

Selon votre configuration (`vite.config.ts`), le serveur utilise le **port 3000**.

**URL correcte pour l'admin:**
```
http://localhost:3000/#habib
```

Si le port est différent, utilisez celui affiché dans le terminal.

### ✅ Solution 3: Vérifier les dépendances

Si le serveur ne démarre pas, installez les dépendances:

```bash
npm install
```

Puis redémarrez:
```bash
npm run dev
```

### ✅ Solution 4: Vérifier les erreurs

1. **Ouvrez la console du navigateur** (F12)
2. **Vérifiez les erreurs** dans l'onglet "Console"
3. **Vérifiez l'onglet "Network"** pour voir si des fichiers ne se chargent pas

### ✅ Solution 5: Vider le cache

1. **Dans le navigateur**, appuyez sur `Ctrl + Shift + R` (Windows) ou `Cmd + Shift + R` (Mac)
2. Ou **videz le cache** dans les paramètres du navigateur

### ✅ Solution 6: Vérifier le fichier index.html

Assurez-vous que le fichier `index.html` existe à la racine du projet.

### ✅ Solution 7: Port déjà utilisé

Si le port 3000 est déjà utilisé, Vite utilisera automatiquement un autre port (5173, 5174, etc.).

**Vérifiez le terminal** pour voir quel port est utilisé.

---

## 🔍 Checklist de Dépannage

- [ ] Le serveur `npm run dev` est-il en cours d'exécution ?
- [ ] Avez-vous utilisé le bon port (3000 ou celui affiché dans le terminal) ?
- [ ] Avez-vous ajouté `#habib` à la fin de l'URL ?
- [ ] Le navigateur affiche-t-il des erreurs dans la console (F12) ?
- [ ] Les dépendances sont-elles installées (`npm install`) ?
- [ ] Le port n'est-il pas déjà utilisé par un autre programme ?

---

## 📞 Si le problème persiste

1. **Fermez tous les terminaux** et redémarrez
2. **Supprimez `node_modules`** et réinstallez:
   ```bash
   rm -rf node_modules
   npm install
   npm run dev
   ```
3. **Vérifiez que Node.js est installé**:
   ```bash
   node --version
   ```
   (Doit être version 16 ou supérieure)

---

## 🎯 URL Correcte

Une fois le serveur démarré, utilisez:

```
http://localhost:3000/#habib
```

**Important:** 
- Le `#` (hash) est **obligatoire**
- Le port peut varier (3000, 5173, etc.) - vérifiez dans le terminal

