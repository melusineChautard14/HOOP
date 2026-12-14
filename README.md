# 🏀 HOOP

## Présentation du projet

HOOP est une application mobile de collection de joueurs
de basket-ball développée avec React Native et Expo.

Elle permet aux utilisateurs de découvrir les joueurs NBA,
de les ajouter à leur collection et de composer leur
propre équipe de basket-ball.

## Fonctionnalités

### 🏠 Accueil

- Affichage des joueurs NBA.
- Recherche d'un joueur par son nom.
- Filtrage par poste.
- Filtrage par équipe NBA.
- Filtrage par statut de capture.
- Ajout et retrait des joueurs de la collection.
- Ajout et retrait des joueurs de son équipe.
- Consultation de la fiche détaillée d'un joueur.

### 🏀 Mon équipe

- Composition d'un cinq majeur.
- Affichage des joueurs sur un terrain de basket.
- Gestion du banc des remplaçants.
- Échange de joueurs entre les différents postes.
- Déplacement des titulaires vers le banc.
- Personnalisation des numéros de maillot.
- Vérification des numéros en double.
- Avertissement lorsqu'un joueur est placé
  en dehors de son poste naturel.

### 👤 Mon profil

- Affichage d'une carte de profil personnalisée.
- Nombre de joueurs capturés.
- Nombre de titulaires présents sur le terrain.
- Affichage du joueur préféré.

### 💾 Sauvegarde des données

Les données de l'utilisateur sont enregistrées localement
grâce à AsyncStorage :

- Joueurs capturés.
- Effectif de l'équipe.
- Composition du cinq majeur.
- Numéros de maillot.

Les données sont conservées après la fermeture
de l'application.

## Technologies utilisées

| Technologie | Utilisation |
|---|---|
| JavaScript | Langage de programmation |
| React Native | Développement mobile |
| Expo | Environnement de développement |
| Expo Router | Navigation entre les pages |
| TheSportsDB | API de données sportives |
| AsyncStorage | Sauvegarde locale des données |
| React Native SVG | Dessin du terrain de basket |
| Expo Vector Icons | Icônes de l'application |

## Architecture du projet

```text
src/
├── api/
│   ├── api.js
│   └── storage.js
│
├── config/
│   ├── couleurs.js
│   └── basket.js
│
├── hooks/
│   └── useDonnees.js
│
├── app/
│   ├── (tabs)/
│   │   ├── _layout.js
│   │   ├── index.js
│   │   ├── monEquipe.js
│   │   ├── monProfil.js
│   │   └── joueur-lakers.png
│   │
│   ├── players/
│   │   └── [playerId].js
│   │
│   └── _layout.js
│
└── componets/
    ├── playerCard.js
    └── titre.js
```

## Rôle des fichiers

| Fichier | Responsabilité |
|---|---|
| api.js | Communication avec TheSportsDB |
| storage.js | Gestion des sauvegardes locales |
| couleurs.js | Palette de couleurs commune |
| basket.js | Configuration des postes et fonctions communes |
| useDonnees.js | Chargement des données sauvegardées |
| index.js | Collection, recherche et filtres |
| monEquipe.js | Gestion de la composition de l'équipe |
| monProfil.js | Profil et statistiques de l'utilisateur |
| playerCard.js | Composant réutilisable des cartes |
| titre.js | Affichage du titre HOOP |
| [playerId].js | Informations détaillées d'un joueur |
| _layout.js | Configuration de la navigation |

## Installation

### 1. Prérequis

- Node.js
- npm
- Expo Go pour tester sur un téléphone compatible
- Visual Studio Code (recommandé)

### 2. Installer les dépendances

Depuis la racine du projet :

```bash
npm install
```

### 3. Configurer l'API

Créer un fichier `.env` à la racine du projet.

Ajouter la clé API TheSportsDB :

```env
EXPO_PUBLIC_SPORTSDB_KEY=VOTRE_CLE_API
```

Ne pas publier le fichier `.env` sur GitHub.

Attention : les variables EXPO_PUBLIC sont accessibles
dans l'application compilée.

### 4. Démarrer l'application

```bash
npx expo start
```

Scanner le QR code avec Expo Go sur un téléphone compatible.

Il est également possible de lancer l'application
sur un émulateur Android, un simulateur iOS
ou un navigateur web.

### 5. Vider le cache Expo en cas de problème

```bash
npx expo start --clear
```

## API TheSportsDB

HOOP utilise l'API TheSportsDB pour récupérer :

- Les équipes NBA.
- Les joueurs.
- Les photographies.
- Les postes.
- Les informations personnelles des joueurs.

Un système de cache de 24 heures permet de limiter
le nombre de requêtes envoyées à l'API.

Site officiel : https://www.thesportsdb.com/

## Design de l'application

L'application utilise une identité visuelle inspirée
de l'univers du basket-ball.

| Couleur | Code HEX | Utilisation |
|---|---|---|
| Orange | #C2410C | Couleur principale |
| Crème | #F5F1E8 | Arrière-plan |
| Blanc | #FFFFFF | Cartes |
| Noir | #18181B | Titres et profil |
| Gris | #78716C | Textes secondaires |
| Sable | #E7E0D4 | Bordures |
| Vert | #388E3C | Validation |

Les couleurs communes sont centralisées dans
le fichier `config/couleurs.js`.

## Organisation du code

Le projet repose sur la séparation des responsabilités :

- Les pages gèrent les interactions de l'utilisateur.
- Les composants gèrent les éléments visuels réutilisables.
- Les fichiers de configuration centralisent les constantes.
- Les hooks centralisent les comportements réutilisables.
- Les fichiers API gèrent les données et leur sauvegarde.

Cette organisation permet de limiter les doublons
et de faciliter la maintenance de l'application.

## Améliorations futures

- Ajout des statistiques détaillées des joueurs.
- Personnalisation du profil.
- Sélection dynamique du joueur préféré.
- Ajout d'un système de comptes utilisateurs.
- Sauvegarde des données en ligne.
- Partage de sa composition d'équipe.

## Auteurs

Projet réalisé par :

- Nom Prénom
- Nom Prénom

## Documentation

- React Native : https://reactnative.dev/
- Expo : https://docs.expo.dev/
- TheSportsDB : https://www.thesportsdb.com/

---

🏀 HOOP — Compose ton équipe, construis ta collection.