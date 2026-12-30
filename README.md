# Atelier — Stock pièces

Application web de gestion du stock de pièces détachées de l'atelier.

- **Tableau de bord** : indicateurs (ruptures, mouvements sur 7 jours), liste « Ruptures » des pièces à 0, derniers mouvements
- **Pièces** : tableau complet (référence, désignation, machine, emplacement, quantité, état), filtres et entrées / sorties en un clic
- **Machines** : les pièces regroupées par machine, en cartes avec la quantité en stock
- **Comptoir** : écran mobile pour saisir une sortie ou une entrée en quelques gestes (ouvert par défaut sur téléphone)
- **Historique** des mouvements, avec un **export PDF** : état du stock à la date choisie (quantités reconstituées à partir des mouvements), mouvements d'une période, ou les deux ; filtre par appareil
- **Inventaire** : import du stock Dolibarr (fichier CSV / Excel ou copier-coller), comparaison avec le stock de l'appli par référence (écarts, pièces absentes d'un côté ou de l'autre) et PDF de l'inventaire
- Export CSV et import JSON (`{ "pieces": [...] }`)

La page est hébergée par GitHub Pages ; les données sont stockées dans Firebase (Firestore), avec connexion par e-mail et mot de passe.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | L'application |
| `firebase-store.js` | Connexion et accès à la base Firebase |
| `config.js` | Configuration de votre projet Firebase (à remplir) |
| `firestore.rules` | Règles de sécurité à coller dans la console Firebase |

## Mise en route (une seule fois)

### 1. Créer le projet Firebase
1. Aller sur https://console.firebase.google.com et cliquer sur **Créer un projet** (nom au choix, Google Analytics inutile).
2. Dans le projet, cliquer sur l'icône **Web `</>`** pour ajouter une application web, lui donner un nom, puis copier le bloc `firebaseConfig` affiché.
3. Coller ces valeurs dans `config.js` à la place des `A_REMPLIR`.

### 2. Activer la connexion
1. Menu **Authentication** › **Commencer** › onglet **Mode de connexion** › activer **Adresse e-mail/Mot de passe**.
2. Onglet **Utilisateurs** › **Ajouter un utilisateur** : votre e-mail et un mot de passe (une ligne par personne de l'atelier).
3. Onglet **Paramètres** › **Domaines autorisés** › **Ajouter un domaine** : `chief49.github.io`.

### 3. Créer la base de données
1. Menu **Firestore Database** › **Créer une base de données** › emplacement `eur3 (europe-west)` › **mode production**.
2. Onglet **Règles** : coller le contenu de `firestore.rules`, remplacer `votre.email@exemple.fr` par les e-mails autorisés, puis **Publier**.

### 4. Mettre la page en ligne
1. Sur GitHub : **Settings** › **Pages** › Source **Deploy from a branch** › branche `main`, dossier `/ (root)` › **Save**.
2. Après une minute, l'appli est disponible sur https://chief49.github.io/gestion-stock/

### 5. Importer le stock
Se connecter, puis cliquer sur **Importer un fichier JSON** en bas de la page. Seule la liste `pieces` du fichier est importée.

L'offre gratuite de Firebase (Spark) suffit largement pour un atelier.

## Sur le téléphone

L'appli s'installe comme une vraie application :
- **Android (Chrome)** : menu **Plus › Installer l'appli sur ce téléphone**, ou menu ⋮ de Chrome › **Installer l'application**.
- **iPhone (Safari)** : bouton **Partager › Sur l'écran d'accueil**.

Une fois installée, elle s'ouvre en plein écran sur le Comptoir et fonctionne **sans réseau** : les saisies sont gardées sur l'appareil et envoyées automatiquement au retour de la connexion (le statut en haut indique « Hors ligne »). Il faut s'être connecté au moins une fois avec du réseau.

## Motif des mouvements

Chaque entrée ou sortie demande un motif :
- **Maintenance/Intervention** : avec le **code client** obligatoire (ex. 78VCV09). Le dernier code saisi est proposé par défaut ;
- **Réapprovisionnement** ;
- **Correction de stock** (une quantité modifiée dans la fiche d'une pièce est enregistrée comme correction).

L'historique se filtre par motif et par code client. Après chaque mouvement, un bouton **Annuler** permet de corriger une erreur de saisie.

## Raccourcis

- **Ctrl K** : recherche express, avec − / + directement dans les résultats.
- Le mode sombre suit le réglage clair / sombre de l'appareil.

## Photos des machines

Dans **Machines**, touchez la pastille de la machine (icône appareil photo) pour ajouter sa photo : elle remplace la pastille partout dans l'appli. Les photos sont réduites (192 px) et enregistrées dans Firestore, collection `machines` : la règle correspondante doit figurer dans les règles Firestore (voir `firestore.rules`).


## Stock mini (alerte)

Dans la fiche d'une pièce (bouton Modifier), le champ **Stock mini** déclenche l'alerte « Stock bas » dès que la quantité descend à ce niveau. La pièce apparaît alors dans « À réapprovisionner » avec une quantité conseillée à commander (de quoi revenir au double du stock mini). Avec 0, l'alerte ne se déclenche qu'en rupture.

## Favoris

L'étoile à côté d'une pièce (liste ou fiche) la met en favori pour tout l'atelier. Les favoris s'affichent en premier au comptoir et ont leur filtre dans Pièces.

## Réglages (roue dentée)

- **Apparence** : automatique, clair ou sombre (choix propre à chaque appareil).
- **Stock mini conseillé** : propose un stock mini d'après la consommation moyenne d'un mois (sorties des 90 derniers jours, hors corrections). On coche, on ajuste, on applique.
- **Sauvegardes** : une copie automatique par jour est gardée sur l'appareil (7 jours). Chaque semaine, l'accueil propose de télécharger un fichier de sauvegarde complet (pièces, mouvements, photos) : c'est la vraie sauvegarde, à garder en lieu sûr. « Restaurer » remet les pièces dans l'état du fichier ou de la copie choisie.

## Kits d'intervention

Au comptoir, la section « Kits d'intervention » regroupe les pièces d'une intervention type (ex. « Entretien annuel KHEMA4 »). « Créer un kit » / « Gérer » : nom, pièces et quantités. Un appui sur un kit ouvre la sortie groupée : quantités ajustables pièce par pièce (les pièces en stock insuffisant sont mises à 0), motif et code client, puis « Sortir le kit ». Chaque pièce crée son mouvement, marqué « Kit … » dans l'historique. Le bouton Annuler du message annule toute la sortie.

## Photos des pièces

Dans la fiche d'une pièce : « Ajouter une photo » (appareil photo sur téléphone). Une vignette s'affiche dans les listes ; la photo en grand (collection `photos`) se charge à l'ouverture de la fiche, et s'agrandit au toucher.

Ces deux fonctions demandent les règles `kits` et `photos` dans Firestore (voir `firestore.rules`).

## Recherche, confirmations, intervention en cours

- La recherche tolère les fautes et les mots incomplets (« pomp hed » trouve « Pump Head », « hemoglobn » trouve « Hemoglobin… »).
- Chaque entrée ou sortie validée affiche une coche animée (rouge pour une sortie, verte pour une entrée) et fait vibrer le téléphone.
- Une sortie de plus de 5 pièces d'un coup, ou qui met une pièce en rupture, demande une confirmation (aussi pour les kits).
- Au comptoir, après une sortie « Maintenance/Intervention », un bandeau « Intervention en cours » garde le code client et la liste des pièces sorties. Le code reste prérempli pour les pièces suivantes ; « Terminer » le vide pour le client suivant (fin automatique après 8 h sans sortie).

## Interface

- **Téléphone** : glisser une pièce vers la gauche = sortie, vers la droite = entrée (le motif est demandé) ; glisser l'écran pour passer d'Accueil à Pièces, Comptoir, Machines ; menu « Plus » en tuiles ; fiche pièce en plein écran avec onglets Infos / Photo / Historique.
- **Vue galerie** des pièces (bouton à côté des filtres), mémorisée sur l'appareil.
- **Accueil** : graphique des entrées et sorties des 14 derniers jours (survol ou toucher pour le détail, « Voir en tableau »).
- Chargement avec formes animées, écrans vides illustrés, photo floutée dans l'en-tête de chaque machine.
- **Réglages › Densité** : Confortable ou Compact (par appareil).
