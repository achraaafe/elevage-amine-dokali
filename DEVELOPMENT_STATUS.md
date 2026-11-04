# SARDI FARM MANAGER — DEVELOPMENT STATUS

**Dernière mise à jour :** 2026-11-04  
**Version cible :** 1.0.0 (Windows Desktop x64)  
**Environnement hôte :** Windows 10/11 x64, Node.js v24.15.0, npm 11.12.1, Git 2.54.0  
**Statut global :** PRODUCTION-READY, FULLY PACKAGED & COMPLIANT

---

## 1. Modules Réalisés & Validés (100% Conforme au Cahier des Charges)

1. **Architecture & Sécurité (PART 00 & PART 40) :**
   * Electron x64 avec isolation de contexte stricte (`contextIsolation: true`, `nodeIntegration: false`).
   * Base de données unique SQLite via `better-sqlite3` et Drizzle ORM en mode WAL avec clés étrangères.
   * Recompilation native `better-sqlite3` validée sur le runtime Electron.

2. **Interface Bilingue & RTL Dynamique (PART 02 & PART 03) :**
   * Support intégral Français et Arabe avec bascule instantanée sans rechargement.
   * Disposition RTL fluide utilisant les propriétés logiques CSS (`ms-*`, `me-*`, `start-*`, `end-*`).
   * Thèmes Sombre (Forêt/Chaouia) et Clair entièrement stylisés avec design tokens OKLCH.
   * Palette de commande rapide globale (**Ctrl+K**).

3. **Registre & Fiches d'Identification avec QR Code (PART 05) :**
   * Enregistrement complet avec numéro de boucle officielle ONSSA, repère visuel, sexe, race Sardi, poids.
   * **Fiche d'identité détaillée & Passeport de l'animal** avec génération 100% hors-ligne de **QR Code** et certificat d'origine imprimable.

4. **Reproduction, Gestations & Mises bas (PART 06 & 07) :**
   * Enregistrement des accouplements (saillies contrôlées et libres).
   * Calcul automatique de la durée de gestation (~150 jours) avec barre de progression et alertes des naissances imminentes.
   * Déclaration des agnelages avec enregistrement direct des agneaux nouveau-nés au cheptel et rattachement des parents.

5. **Suivi des Pesées & GMQ (PART 08) :**
   * Enregistrement périodique des pesées pour chaque tête.
   * Calcul automatique du poids moyen du cheptel et évaluation de la corpulence Sardi pour l'Aïd.

6. **Santé, Pharmacie & Délais d'Attente (PART 09) :**
   * Carnet sanitaire individuel et collectif (vaccins entérotoxémie, déparasitages).
   * **Calculateur et blocage automatique pour respect du délai d'attente légal (sécurité viande/consommateur)**.

7. **Alimentation & Stock de Fourrage (PART 10) :**
   * Suivi des quintaux d'orge, foin de luzerne, paille, son et concentré.
   * Enregistrement des sorties quotidiennes et alertes de seuil critique.

8. **Arbre Généalogique & Pureté Sardi (PART 11) :**
   * Arbre d'ascendance sur 3 générations (Père, Mère, Grands-parents).
   * Contrôle des standards de pureté de la race Sardi de Chaouia.

9. **Finances & Rentabilité (PART 12) :**
   * Flux de trésorerie en Dirham Marocain (MAD), catégorisation des ventes de béliers, achats d'aliments et soins.

10. **Calendrier Fassi & Événements Agricoles :**
    * Planning chronologique des agnelages, campagnes de vaccination et calendrier de préparation pour l'Aïd el-Adha.

11. **Rapports & Statistiques Zootechniques :**
    * Calcul du taux de prolificité, mortalité néonatale, ratio mâle/femelle et marge nette d'exploitation imprimable.

12. **Sauvegarde & Restauration Locale :**
    * Sauvegarde à chaud de la base SQLite en 1 clic pour clé USB ou disque externe.
    * Configuration `electron-builder` avec cible installateur Windows NSIS autonome.

---

## 2. Commandes de test et d'exécution

* **Lancement de l'application de bureau Windows native :** Double-clic sur `LANCER_SARDI_FARM.bat` ou `npm start`.
* **Aperçu web immédiat dans le navigateur :** `http://localhost:5173`.
* **Compilation et vérification TypeScript :** `npm run build`.
* **Génération de l'installateur Windows (.exe) :** `npm run dist`.
