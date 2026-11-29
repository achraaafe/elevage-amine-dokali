# Sardi Farm Manager - Guide d'Installation et de Configuration

## Vue d'ensemble

Sardi Farm Manager est une application web de gestion d'élevage ovin Sardi, refactorisée avec Supabase comme backend cloud, supportant le mode hors-ligne via IndexedDB, et intégrant des alertes Telegram.

## Prérequis

- Node.js 18+ 
- npm ou yarn
- Un compte Supabase (https://supabase.com)
- Un compte Netlify (https://netlify.com) pour le déploiement
- Un bot Telegram (optionnel, pour les notifications)

## Installation Locale

### 1. Cloner le projet

```bash
git clone <repository-url>
cd sardi-project
```

### 2. Installer les dépendances

```bash
npm install
```

### 3. Configuration des variables d'environnement

Créer un fichier `.env` à la racine du projet :

```env
# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# Telegram (optionnel)
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
```

### 4. Configuration Supabase

#### Créer le projet Supabase

1. Allez sur https://supabase.com et créez un nouveau projet
2. Copiez l'URL et la clé anonyme depuis Settings > API
3. Copiez la clé service role depuis Settings > API (nécessaire pour les fonctions serveur)

#### Exécuter le schéma de base de données

1. Allez dans SQL Editor dans votre dashboard Supabase
2. Copiez le contenu de `supabase/schema.sql`
3. Exécutez le script SQL

#### Migration depuis SQLite (si applicable)

Si vous avez une base de données SQLite existante :

```bash
npm run migrate
```

Cela générera un fichier `migration-output.sql` dans le dossier `scripts`. Exécutez ce fichier dans SQL Editor Supabase pour importer vos données.

### 5. Démarrer l'application en développement

```bash
npm run dev
```

L'application sera accessible sur http://localhost:5173

## Déploiement sur Netlify

### 1. Préparer le déploiement

1. Poussez votre code sur GitHub
2. Connectez votre compte Netlify à GitHub

### 2. Créer un nouveau site Netlify

1. Dans Netlify, cliquez sur "Add new site" > "Import from Git"
2. Sélectionnez votre repository
3. Configurez les paramètres de build :
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`

### 3. Configurer les variables d'environnement Netlify

Dans Site settings > Environment variables, ajoutez :

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
TELEGRAM_BOT_TOKEN=your-bot-token
TELEGRAM_CHAT_ID=your-chat-id
```

### 4. Activer les Netlify Functions

Les fonctions sont déjà configurées dans `netlify.toml`. Elles seront automatiquement déployées.

### 5. Configurer les Cron Jobs

Les cron jobs sont définis dans `netlify.toml` :

- **daily-telegram-summary** : Tous les jours à 07:00 (heure du Maroc)
- **weekly-backup** : Tous les lundis à 07:00 (heure du Maroc)

Pour activer les cron jobs, assurez-vous que votre plan Netlify les supporte (Pro ou supérieur).

## Configuration Telegram (Optionnel)

### Créer un bot Telegram

1. Ouvrez Telegram et recherchez @BotFather
2. Envoyez `/newbot` et suivez les instructions
3. Copiez le token du bot

### Obtenir votre Chat ID

1. Ouvrez Telegram et recherchez @userinfobot
2. Envoyez n'importe quel message
3. Copiez votre chat ID

### Configurer les variables d'environnement

Ajoutez les variables Telegram dans votre `.env` local et dans Netlify.

## Structure du Projet

```
sardi-project/
├── src/
│   ├── renderer/          # Frontend React
│   │   ├── components/    # Composants UI réutilisables
│   │   ├── modules/       # Pages de l'application
│   │   └── styles/        # Styles globaux
│   └── services/          # Services backend
│       ├── db.ts          # Couche d'accès Supabase
│       ├── auth.ts        # Authentification Supabase
│       └── sync.ts        # Synchronisation hors-ligne
├── supabase/
│   └── schema.sql         # Schéma de base de données
├── netlify/
│   └── functions/         # Netlify Functions (Telegram)
├── scripts/
│   └── migrate-sqlite-to-supabase.js  # Script de migration
├── netlify.toml           # Configuration Netlify
├── package.json
└── .env.example           # Exemple de variables d'environnement
```

## Fonctionnalités

### Authentification
- Inscription et connexion par email/mot de passe
- Session persistante
- Protection des routes

### Synchronisation Hors-ligne
- Cache local via IndexedDB (Dexie)
- File d'attente des modifications
- Synchronisation automatique au retour du réseau
- Indicateur de statut de sync

### Notifications Telegram
- Alertes instantanées (naissances, ventes, décès, stock bas)
- Résumé quotidien à 07:00
- Backup hebdomadaire automatique

### Design System
- Palette "Sardi Farm" (vert olive, terracotta, crème)
- Polices : Fraunces (titres), Inter (corps), Tajawal (arabe)
- Animations subtiles avec Framer Motion
- Mode dark supporté

## Dépannage

### Erreur de connexion Supabase
- Vérifiez que vos variables d'environnement sont correctes
- Assurez-vous que le projet Supabase est actif
- Vérifiez les RLS policies dans Supabase

### Problèmes de synchronisation
- Vérifiez la console pour les erreurs IndexedDB
- Assurez-vous que le service worker est activé (PWA)
- Vérifiez votre connexion internet

### Notifications Telegram non reçues
- Vérifiez que le bot est démarré (envoyez `/start` au bot)
- Vérifiez que votre chat ID est correct
- Consultez les logs Netlify Functions

## Support

Pour toute question ou problème, consultez la documentation Supabase et Netlify ou ouvrez une issue sur le repository GitHub.
