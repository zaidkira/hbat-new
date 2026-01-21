# 📧 Soumissions Contact - Explication

## 🎯 À Quoi Ça Sert ?

La section **"Soumissions Contact"** dans le dashboard admin vous permet de :

1. **Voir toutes les demandes de contact** que les visiteurs envoient via le formulaire de contact du site
2. **Gérer les leads** - Tous les clients potentiels qui vous contactent
3. **Suivre les demandes** - Ne manquez aucune demande de devis ou question
4. **Organiser votre travail** - Voir qui vous a contacté, quand, et pourquoi

## 📋 Données Collectées

Quand quelqu'un remplit le formulaire de contact, ces informations sont sauvegardées :

- **Nom** - Nom complet du client
- **Email** - Adresse email pour le contacter
- **Téléphone** - Numéro de téléphone
- **Type de client** - Particulier, Syndic, ou Professionnel
- **Sujet** - Sujet de la demande
- **Message** - Le message détaillé du client
- **Date** - Date et heure de la soumission

## 🔄 Comment Ça Fonctionne Actuellement

1. **Client remplit le formulaire** sur `/contact`
2. **Données envoyées** à Google Sheets via Google Apps Script
3. **Admin peut voir** toutes les soumissions dans le dashboard
4. **Données stockées** dans Google Sheets (tableur en ligne)

## ⚠️ Problème Actuel

Le système essaie de récupérer les données depuis Google Sheets, mais :
- Il faut que votre Google Apps Script ait un endpoint `getContacts`
- Les données doivent être dans un format spécifique
- Si l'endpoint n'existe pas, vous verrez "Aucune soumission"

## 🚀 Améliorations Possibles

1. **Meilleure visualisation** - Tableau avec filtres et recherche
2. **Statistiques** - Nombre de soumissions par jour/mois
3. **Export** - Télécharger les données en CSV/Excel
4. **Marquer comme lu/non lu** - Suivre ce que vous avez traité
5. **Répondre directement** - Envoyer un email depuis le dashboard
6. **Filtres** - Filtrer par type de client, date, etc.

---

Voulez-vous que je travaille sur ces améliorations ?

