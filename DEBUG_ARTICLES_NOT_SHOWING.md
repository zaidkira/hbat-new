# 🔍 Guide de Débogage - Articles Ne S'Affichent Pas

## ✅ Vérifications à Faire

### 1. Ouvrir la Console du Navigateur (F12)

Après avoir créé un article dans l'admin, ouvrez la console (F12) et cherchez ces messages :

**Dans l'Admin (après avoir cliqué "Enregistrer") :**
```
📝 Tentative de sauvegarde d'article News: {...}
💾 Sauvegarde de l'article: {...}
✅ Article sauvegardé: {...}
🔍 Vérification après sauvegarde: {...}
```

**Sur la Page News (quand elle charge) :**
```
🔄 Chargement des articles News...
📦 Tous les articles dans localStorage: X
📰 Articles convertis: X
🔍 Article "Votre Titre": service=true, source=Admin, admin=true
✅ Articles de l'admin après filtrage: X
```

### 2. Vérifier localStorage

Dans la console, tapez :
```javascript
JSON.parse(localStorage.getItem('hbat-articles'))
```

Vous devriez voir vos articles avec :
- `source: 'Admin'`
- `category: 'ravalement'` ou `'peinture'` ou `'isolation'` ou `'echafaudage'`

### 3. Vérifier la Catégorie

**IMPORTANT :** La catégorie doit être EXACTEMENT une de ces valeurs :
- `ravalement`
- `peinture`
- `isolation`
- `echafaudage`

Si la catégorie est différente, l'article ne s'affichera PAS.

### 4. Vérifier la Source

L'article doit avoir `source: 'Admin'` (avec un A majuscule).

---

## 🛠️ Solutions

### Solution 1 : Vérifier la Catégorie

1. Allez dans Admin → "News Articles"
2. Créez un nouvel article
3. **Assurez-vous de sélectionner une catégorie valide** :
   - Ravalement
   - Peinture
   - Isolation
   - Échafaudage
4. Enregistrez

### Solution 2 : Recharger la Page News

Après avoir créé un article dans l'admin :
1. Allez sur la page News
2. Rechargez la page (F5 ou Ctrl+R)
3. Les articles devraient apparaître

### Solution 3 : Vérifier dans la Console

1. Ouvrez la console (F12)
2. Créez un article dans l'admin
3. Regardez les messages dans la console
4. Si vous voyez `admin=false`, c'est que la source n'est pas "Admin"
5. Si vous voyez `service=false`, c'est que la catégorie n'est pas valide

### Solution 4 : Tester Manuellement

Dans la console de la page News, tapez :
```javascript
// Voir tous les articles
const all = JSON.parse(localStorage.getItem('hbat-articles'));
console.log('Tous les articles:', all);

// Filtrer les articles admin
const admin = all.filter(a => a.source === 'Admin');
console.log('Articles admin:', admin);

// Filtrer par catégorie valide
const valid = admin.filter(a => 
  ['ravalement', 'peinture', 'isolation', 'echafaudage'].includes(a.category)
);
console.log('Articles valides:', valid);
```

---

## 📋 Checklist

- [ ] L'article est créé dans l'admin avec succès
- [ ] Le message "Article enregistré avec succès" apparaît
- [ ] La console montre les logs de sauvegarde
- [ ] La catégorie est valide (ravalement, peinture, isolation, echafaudage)
- [ ] L'article a `source: 'Admin'` dans localStorage
- [ ] La page News est rechargée
- [ ] La console de la page News montre les articles chargés

---

## 🆘 Si Rien Ne Fonctionne

1. **Ouvrez la console (F12)**
2. **Créez un article dans l'admin**
3. **Copiez tous les messages de la console**
4. **Allez sur la page News**
5. **Copiez aussi les messages de la console de la page News**
6. **Envoyez-moi ces messages** pour que je puisse identifier le problème

---

## ✅ Ce Qui Devrait Fonctionner Maintenant

- ✅ Rechargement automatique toutes les 2 secondes
- ✅ Détection des changements dans localStorage
- ✅ Événements personnalisés pour recharger immédiatement
- ✅ Logs détaillés pour déboguer
- ✅ Vérification après sauvegarde dans l'admin
- ✅ Message de confirmation avec le titre de l'article

Si vous créez un article dans l'admin, il devrait apparaître sur la page News dans les 2 secondes maximum.

