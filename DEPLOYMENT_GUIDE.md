# Guide de Déploiement - Sardi Farm Manager

## Étape 1: Configurer Supabase

1. Allez sur [supabase.com](https://supabase.com) et connectez-vous
2. Créez un nouveau projet ou utilisez un existant
3. Copiez vos clés depuis Settings > API:
   - `Project URL` → `VITE_SUPABASE_URL`
   - `anon public` key → `VITE_SUPABASE_ANON_KEY`

4. Mettez à jour le fichier `.env.production`:
```env
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre-cle-anon-ici
```

## Étape 2: Créer un compte GitHub

1. Allez sur [github.com](https://github.com) et créez un compte gratuit
2. Créez un nouveau dépôt (repository) nommé `sardi-farm-manager`
3. Choisissez "Public" ou "Private" selon votre préférence

## Étape 3: Pousser le code sur GitHub

Ouvrez un terminal dans votre projet et exécutez:

```bash
# Initialiser git si pas déjà fait
git init

# Ajouter tous les fichiers
git add .

# Commiter
git commit -m "Initial commit - Sardi Farm Manager"

# Ajouter le dépôt distant (remplacez VOTRE_USERNAME)
git remote add origin https://github.com/VOTRE_USERNAME/sardi-farm-manager.git

# Pousser le code
git branch -M main
git push -u origin main
```

## Étape 4: Déployer sur Vercel (Gratuit)

### Option A: Via le site web Vercel

1. Allez sur [vercel.com](https://vercel.com) et créez un compte gratuit
2. Cliquez sur "Add New Project"
3. Importez votre dépôt GitHub
4. Vercel détectera automatiquement votre projet Vite/React
5. Configurez les variables d'environnement:
   - Dans Project Settings > Environment Variables
   - Ajoutez:
     - `VITE_SUPABASE_URL` → votre URL Supabase
     - `VITE_SUPABASE_ANON_KEY` → votre clé anon Supabase
6. Cliquez sur "Deploy"

### Option B: Via CLI (plus rapide)

```bash
# Installer Vercel CLI
npm i -g vercel

# Se connecter
vercel login

# Déployer
vercel
```

Suivez les instructions et Vercel déploiera votre site en quelques minutes.

## Étape 5: Configurer les variables d'environnement sur Vercel

Après le premier déploiement:

1. Allez sur votre projet Vercel
2. Cliquez sur Settings > Environment Variables
3. Ajoutez vos variables:
   - `VITE_SUPABASE_URL` = `https://votre-projet.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `votre-cle-anon`
4. Redéployez le projet

## Étape 6: Votre site est en ligne !

Vercel vous donnera une URL comme:
- `https://sardi-farm-manager.vercel.app`

Vous pouvez aussi ajouter un domaine personnalisé gratuit dans Settings > Domains.

## Alternative: Netlify

Si vous préférez Netlify:

1. Allez sur [netlify.com](https://netlify.com)
2. Connectez-vous avec GitHub
3. "Add new site" > "Import an existing project"
4. Sélectionnez votre dépôt GitHub
5. Configurez les variables d'environnement dans Site settings > Environment variables
6. Cliquez sur "Deploy site"

## Notes importantes

- Le déploiement est **100% gratuit** sur Vercel et Netlify
- HTTPS est automatique et gratuit
- Votre site sera accessible partout dans le monde
- Les mises à jour sont automatiques quand vous poussez sur GitHub
- Assurez-vous que vos clés Supabase sont correctes pour que l'application fonctionne

## Support

Si vous avez des problèmes:
1. Vérifiez que vos clés Supabase sont correctes
2. Vérifiez les logs de déploiement sur Vercel/Netlify
3. Assurez-vous que le build réussit localement (`npm run build`)
