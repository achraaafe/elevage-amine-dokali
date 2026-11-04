# Architectural Decision Records (ADR) — SARDI FARM MANAGER

## ADR 001: Architecture globale de l'application de bureau
- **Statut :** Accepté
- **Contexte :** SARDI FARM MANAGER doit fonctionner 100% hors-ligne sur Windows 10/11 x64 pour des éleveurs de moutons Sardi au Maroc. L'interface doit être bilingue (Français/Arabe avec bascule instantanée et support RTL complet) avec un niveau de finition premium.
- **Décision :** Utiliser Electron avec séparation stricte des processus :
  - **Processus Principal (Main) :** Node.js avec accès direct sécurisé au système de fichiers, base SQLite locale, gestion des sauvegardes et génération de documents.
  - **Preload Script :** Pont sécurisé exposant une API typée via `contextBridge.exposeInMainWorld('api', ...)`. `contextIsolation` activé, `nodeIntegration` désactivé.
  - **Processus de Rendu (Renderer) :** React 19 + TypeScript + Vite + Tailwind CSS v4 + Radix UI / Lucide Icons.

## ADR 002: Choix unique de persistance des données
- **Statut :** Accepté
- **Contexte :** Le système nécessite des transactions ACID, une intégrité référentielle stricte pour les généalogies animales, une rapidité hors-ligne et zéro dépendance cloud ou serveur externe.
- **Décision :** Adopter SQLite via `better-sqlite3` et l'ORM Drizzle (`drizzle-orm`).
  - Aucun ORM secondaire (pas de Prisma, pas de TypeORM).
  - Mode WAL activé (`PRAGMA journal_mode = WAL`) pour une concurrence et une rapidité optimales.
  - Clés étrangères systématiquement appliquées (`PRAGMA foreign_keys = ON`).

## ADR 003: Stratégie d'Internationalisation et RTL
- **Statut :** Accepté
- **Contexte :** L'éleveur peut basculer entre l'Arabe et le Français à tout moment. L'Arabe requiert une disposition Right-to-Left (RTL) irréprochable.
- **Décision :**
  - Utiliser `i18next` avec `react-i18next`.
  - Pas d'utilisation de classes CSS directionnelles fixes (`left`, `right`), utilisation exclusive de propriétés logiques CSS (`margin-inline`, `padding-inline`, `border-inline`) et des utilitaires Tailwind `ms-*`, `me-*`, `ps-*`, `pe-*`, `start-*`, `end-*`.
  - Attributs `dir` ("rtl" ou "ltr") et `lang` ("ar" ou "fr") synchronisés dynamiquement sur la balise `<html>`.
  - Miroitage automatique des icônes directionnelles (flèches, chevrons).

## ADR 004: Tolérance aux pannes et sauvegarde locale
- **Statut :** Accepté
- **Contexte :** Les données d'un cheptel et les bilans financiers sont critiques pour l'éleveur.
- **Décision :**
  - Sauvegarde à chaud via l'API SQLite Backup / VACUUM INTO.
  - Horodatage des sauvegardes dans un dossier utilisateur standard (`AppData/Roaming/SardiFarmManager/backups`).
  - Restauration avec contrôle d'intégrité avant écrasement.
