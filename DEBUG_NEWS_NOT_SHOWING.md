# 🔍 Guide de Débogage - News Ne S'Affichent Pas

## ✅ Vérifications à Faire

### 1. Vérifier la Console du Navigateur (F12)

Après avoir créé un article dans l'admin, ouvrez la console (F12) et cherchez ces messages :

**Dans l'Admin (après avoir cliqué "Enregistrer") :**
```
📝 Tentative de sauvegarde d'article News: {...}
💾 Sauvegarde de l'article: {...}
✅ Article sauvegardé: {...}
```

**Sur la Page News (quand elle charge) :**
```
🔄 Chargement des articles News...
📦 Tous les articles dans localStorage: X
📰 Articles convertis: X
✅ Articles de l'admin après filtrage: X
```

### 2. Vérifier localStorage

Dans la console, tapez :
```javascript
JSON.parse(localStorage.getItem('hbat-articles'))
```

Vous devriez voir vos articles avec `source: 'Admin'`

### 3. Vérifier le Filtrage

Dans la console de la page News, vous devriez voir :
```
🔍 Article "Votre Titre": service=true, source=Admin, admin=true
```

Si vous voyez `admin=false`, c'est que la source n'est pas "Admin".

---

## 🛠️ Solutions

### Solution 1 : Vérifier la Source

Assurez-vous que l'article est sauvegardé avec `source: 'Admin'`. Dans l'admin, vérifiez que :
- Le formulaire est bien rempli
- Vous cliquez sur "Enregistrer"
- Un message de succès apparaît

### Solution 2 : Recharger la Page News

Après avoir créé un article dans l'admin :
1. Allez sur la page News
2. Rechargez la page (F5 ou Ctrl+R)
3. Les articles devraient apparaître

### Solution 3 : Vérifier la Catégorie

L'article doit avoir une catégorie valide :
- `ravalement`
- `peinture`
- `isolation`
- `echafaudage`

Si la catégorie est différente, l'article ne s'affichera pas.

### Solution 4 : Vider le Cache

Si rien ne fonctionne :
1. Ouvrez la console (F12)
2. Allez dans l'onglet "Application" (Chrome) ou "Stockage" (Firefox)
3. Trouvez "Local Storage" → votre site
4. Supprimez la clé `hbat-articles`
5. Rechargez la page
6. Recréez un article dans l'admin

---

## 📋 Checklist

- [ ] L'article est créé dans l'admin avec succès
- [ ] Le message "Article de news enregistré avec succès!" apparaît
- [ ] La console montre les logs de sauvegarde
- [ ] La page News est rechargée
- [ ] La console de la page News montre les articles chargés
- [ ] L'article a `source: 'Admin'` dans localStorage
- [ ] L'article a une catégorie valide (ravalement, peinture, isolation, echafaudage)

---

## 🆘 Si Rien Ne Fonctionne

1. **Ouvrez la console (F12)**
2. **Créez un article dans l'admin**
3. **Copiez tous les messages de la console**
4. **Envoyez-les moi** pour que je puisse identifier le problème

---

## ✅ Ce Qui Devrait Fonctionner Maintenant

- ✅ Rechargement automatique toutes les 2 secondes
- ✅ Détection des changements dans localStorage
- ✅ Événements personnalisés pour recharger immédiatement
- ✅ Logs détaillés pour déboguer

Si vous créez un article dans l'admin, il devrait apparaître sur la page News dans les 2 secondes maximum.

