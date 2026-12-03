# TP6 : Vote d'événements (Vue.js + Firebase)

Application web permettant aux étudiants de voter « Yes » ou « No » pour des événements.

**Application en ligne :** https://um6p-2b7d5.web.app

## Fonctionnalités
- Inscription et connexion avec e-mail universitaire (Firebase Authentication)
- Liste des événements depuis Firestore, mise à jour en temps réel
- Un seul vote par étudiant et par événement (transaction Firestore + règles de sécurité)
- Interface responsive


## Déploiement
`npm run build` puis `firebase deploy --only hosting`

## Équipe du projet

Ce projet a été réalisé par :

- **ENNAJI imane**
- **BENGUARA hiba**

**Technologies utilisées :**
- Vue.js
- Firebase Authentication
- Cloud Firestore
- HTML / CSS / JavaScript

