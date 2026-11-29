/**
 * Script de migration SQLite vers Supabase
 * 
 * Usage:
 * 1. Assurez-vous que votre fichier SQLite est dans data/sardi_farm.sqlite
 * 2. Configurez vos variables d'environnement Supabase
 * 3. Lancez: node scripts/migrate-sqlite-to-supabase.js
 * 
 * Ce script:
 * - Lit les données du fichier SQLite existant
 * - Convertit les IDs integer en UUIDs
 * - Génère un fichier SQL d'insertion pour Supabase
 * - Préserve toutes les relations entre les tables
 */

const { v4: uuidv4 } = require('uuid');
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

// Configuration
const SQLITE_DB_PATH = path.join(__dirname, '../data/sardi_farm.sqlite');
const OUTPUT_SQL_PATH = path.join(__dirname, '../supabase/migration-data.sql');
const USER_ID = 'YOUR_USER_ID_HERE'; // À remplacer par votre UUID Supabase après création du compte

// Mapping des IDs SQLite vers UUIDs
const idMappings = {};

function generateUUID() {
  return uuidv4();
}

function mapId(table, oldId) {
  const key = `${table}:${oldId}`;
  if (!idMappings[key]) {
    idMappings[key] = generateUUID();
  }
  return idMappings[key];
}

function escapeString(str) {
  if (str === null || str === undefined) return 'NULL';
  return `'${String(str).replace(/'/g, "''")}'`;
}

function escapeNumber(num) {
  if (num === null || num === undefined) return 'NULL';
  return String(num);
}

function escapeDate(dateStr) {
  if (!dateStr || dateStr === '') return 'NULL';
  // Convertir YYYY-MM-DD en format PostgreSQL
  return `'${dateStr}'`;
}

function escapeJSON(jsonStr) {
  if (!jsonStr || jsonStr === '') return "'[]'::jsonb';
  try {
    // Valider que c'est du JSON valide
    JSON.parse(jsonStr);
    return `'${jsonStr}'::jsonb`;
  } catch {
    return "'[]'::jsonb";
  }
}

function escapeTimestamp(ts) {
  if (!ts || ts === '') return 'NOW()';
  return `'${ts}'`;
}

function escapeBoolean(bool) {
  if (bool === null || bool === undefined) return 'NULL';
  return bool ? 'TRUE' : 'FALSE';
}

// Fonction principale de migration
function migrate() {
  console.log('🔄 Début de la migration SQLite vers Supabase...\n');
  
  let db;
  try {
    // Ouvrir la base SQLite
    if (!fs.existsSync(SQLITE_DB_PATH)) {
      console.error(`❌ Fichier SQLite non trouvé: ${SQLITE_DB_PATH}`);
      console.log('💡 Assurez-vous que votre fichier .db est dans le dossier data/');
      process.exit(1);
    }
    
    db = new Database(SQLITE_DB_PATH);
    console.log('✅ Base SQLite ouverte\n');
    
    const sqlStatements = [];
    
    // ============================================
    // 1. MIGRATION ANIMAL_GROUPS
    // ============================================
    console.log('📦 Migration animal_groups...');
    const groups = db.prepare('SELECT * FROM animal_groups').all();
    groups.forEach(group => {
      const newId = mapId('animal_groups', group.id);
      sqlStatements.push(
        `INSERT INTO public.animal_groups (id, user_id, name, type, capacity, notes, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', ${escapeString(group.name)}, ${escapeString(group.type)}, 
                 ${escapeNumber(group.capacity)}, ${escapeString(group.notes)}, ${escapeTimestamp(group.created_at)}, 
                 ${escapeTimestamp(group.updated_at)});`
      );
    });
    console.log(`   ✅ ${groups.length} groupes migrés\n`);
    
    // ============================================
    // 2. MIGRATION ANIMALS
    // ============================================
    console.log('🐑 Migration animals...');
    const animals = db.prepare('SELECT * FROM animals').all();
    animals.forEach(animal => {
      const newId = mapId('animals', animal.id);
      const motherId = animal.mother_id ? mapId('animals', animal.mother_id) : 'NULL';
      const fatherId = animal.father_id ? mapId('animals', animal.father_id) : 'NULL';
      const groupId = animal.group_id ? mapId('animal_groups', animal.group_id) : 'NULL';
      
      sqlStatements.push(
        `INSERT INTO public.animals (id, user_id, tag_number, visual_id, name, breed, sex, birth_date,
         acquisition_type, purchase_price, purchase_date, souk_name, seller_name, status, mother_id, father_id,
         group_id, current_weight, photo_url, notes, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', ${escapeString(animal.tag_number)}, ${escapeString(animal.visual_id)},
                 ${escapeString(animal.name)}, ${escapeString(animal.breed)}, ${escapeString(animal.sex)},
                 ${escapeDate(animal.birth_date)}, ${escapeString(animal.acquisition_type)},
                 ${escapeNumber(animal.purchase_price)}, ${escapeDate(animal.purchase_date)},
                 ${escapeString(animal.souk_name)}, ${escapeString(animal.seller_name)},
                 ${escapeString(animal.status)}, ${motherId}, ${fatherId}, ${groupId},
                 ${escapeNumber(animal.current_weight)}, ${escapeString(animal.photo_url)},
                 ${escapeString(animal.notes)}, ${escapeTimestamp(animal.created_at)},
                 ${escapeTimestamp(animal.updated_at)});`
      );
    });
    console.log(`   ✅ ${animals.length} animaux migrés\n`);
    
    // ============================================
    // 3. MIGRATION WEIGHTS
    // ============================================
    console.log('⚖️ Migration weights...');
    const weights = db.prepare('SELECT * FROM weights').all();
    weights.forEach(weight => {
      const newId = mapId('weights', weight.id);
      const animalId = mapId('animals', weight.animal_id);
      
      sqlStatements.push(
        `INSERT INTO public.weights (id, user_id, animal_id, weight, date, notes, created_at)
         VALUES ('${newId}', '${USER_ID}', '${animalId}', ${escapeNumber(weight.weight)},
                 ${escapeDate(weight.date)}, ${escapeString(weight.notes)}, ${escapeTimestamp(weight.created_at)});`
      );
    });
    console.log(`   ✅ ${weights.length} pesées migrées\n`);
    
    // ============================================
    // 4. MIGRATION BREEDINGS
    // ============================================
    console.log('💕 Migration breedings...');
    const breedings = db.prepare('SELECT * FROM breedings').all();
    breedings.forEach(breeding => {
      const newId = mapId('breedings', breeding.id);
      const ramId = mapId('animals', breeding.ram_id);
      const eweId = mapId('animals', breeding.ewe_id);
      
      sqlStatements.push(
        `INSERT INTO public.breedings (id, user_id, ram_id, ewe_id, breeding_date, type, notes, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', '${ramId}', '${eweId}', ${escapeDate(breeding.breeding_date)},
                 ${escapeString(breeding.type)}, ${escapeString(breeding.notes)}, ${escapeTimestamp(breeding.created_at)},
                 ${escapeTimestamp(breeding.updated_at)});`
      );
    });
    console.log(`   ✅ ${breedings.length} saillies migrées\n`);
    
    // ============================================
    // 5. MIGRATION GESTATIONS
    // ============================================
    console.log('🤰 Migration gestations...');
    const gestations = db.prepare('SELECT * FROM gestations').all();
    gestations.forEach(gestation => {
      const newId = mapId('gestations', gestation.id);
      const eweId = mapId('animals', gestation.ewe_id);
      const breedingId = gestation.breeding_id ? mapId('breedings', gestation.breeding_id) : 'NULL';
      
      sqlStatements.push(
        `INSERT INTO public.gestations (id, user_id, ewe_id, breeding_id, confirmation_date, expected_due_date,
         status, notes, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', '${eweId}', ${breedingId}, ${escapeDate(gestation.confirmation_date)},
                 ${escapeDate(gestation.expected_due_date)}, ${escapeString(gestation.status)},
                 ${escapeString(gestation.notes)}, ${escapeTimestamp(gestation.created_at)},
                 ${escapeTimestamp(gestation.updated_at)});`
      );
    });
    console.log(`   ✅ ${gestations.length} gestations migrées\n`);
    
    // ============================================
    // 6. MIGRATION BIRTHS
    // ============================================
    console.log('👶 Migration births...');
    const births = db.prepare('SELECT * FROM births').all();
    births.forEach(birth => {
      const newId = mapId('births', birth.id);
      const eweId = mapId('animals', birth.ewe_id);
      const ramId = birth.ram_id ? mapId('animals', birth.ram_id) : 'NULL';
      const gestationId = birth.gestation_id ? mapId('gestations', birth.gestation_id) : 'NULL';
      
      sqlStatements.push(
        `INSERT INTO public.births (id, user_id, gestation_id, ewe_id, ram_id, birth_date, total_lambs,
         live_lambs, stillborn_lambs, delivery_type, notes, created_at)
         VALUES ('${newId}', '${USER_ID}', ${gestationId}, '${eweId}', ${ramId}, ${escapeDate(birth.birth_date)},
                 ${escapeNumber(birth.total_lambs)}, ${escapeNumber(birth.live_lambs)},
                 ${escapeNumber(birth.stillborn_lambs)}, ${escapeString(birth.delivery_type)},
                 ${escapeString(birth.notes)}, ${escapeTimestamp(birth.created_at)});`
      );
    });
    console.log(`   ✅ ${births.length} naissances migrées\n`);
    
    // ============================================
    // 7. MIGRATION HEALTH_TREATMENTS
    // ============================================
    console.log('💉 Migration health_treatments...');
    const treatments = db.prepare('SELECT * FROM health_treatments').all();
    treatments.forEach(treatment => {
      const newId = mapId('health_treatments', treatment.id);
      const animalId = mapId('animals', treatment.animal_id);
      
      sqlStatements.push(
        `INSERT INTO public.health_treatments (id, user_id, animal_id, treatment_type, medication_name,
         dosage, administered_date, withdrawal_days, vet_name, cost, notes, created_at)
         VALUES ('${newId}', '${USER_ID}', '${animalId}', ${escapeString(treatment.treatment_type)},
                 ${escapeString(treatment.medication_name)}, ${escapeString(treatment.dosage)},
                 ${escapeDate(treatment.administered_date)}, ${escapeNumber(treatment.withdrawal_days)},
                 ${escapeString(treatment.vet_name)}, ${escapeNumber(treatment.cost)},
                 ${escapeString(treatment.notes)}, ${escapeTimestamp(treatment.created_at)});`
      );
    });
    console.log(`   ✅ ${treatments.length} traitements migrés\n`);
    
    // ============================================
    // 8. MIGRATION HEALTH_CAMPAIGNS
    // ============================================
    console.log('🏥 Migration health_campaigns...');
    const campaigns = db.prepare('SELECT * FROM health_campaigns').all();
    campaigns.forEach(campaign => {
      const newId = mapId('health_campaigns', campaign.id);
      
      sqlStatements.push(
        `INSERT INTO public.health_campaigns (id, user_id, name, dosage, date_administered, rappel_date,
         withdrawal_days, notes, treated_animal_ids, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', ${escapeString(campaign.name)}, ${escapeString(campaign.dosage)},
                 ${escapeDate(campaign.date_administered)}, ${escapeDate(campaign.rappel_date)},
                 ${escapeNumber(campaign.withdrawal_days)}, ${escapeString(campaign.notes)},
                 ${escapeJSON(campaign.treated_animal_ids)}, ${escapeTimestamp(campaign.created_at)},
                 ${escapeTimestamp(campaign.updated_at)});`
      );
    });
    console.log(`   ✅ ${campaigns.length} campagnes migrées\n`);
    
    // ============================================
    // 9. MIGRATION MEDICATIONS
    // ============================================
    console.log('💊 Migration medications...');
    const medications = db.prepare('SELECT * FROM medications').all();
    medications.forEach(med => {
      const newId = mapId('medications', med.id);
      
      sqlStatements.push(
        `INSERT INTO public.medications (id, user_id, name, batch_number, expiry_date, quantity, unit,
         reorder_level, cost_per_unit, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', ${escapeString(med.name)}, ${escapeString(med.batch_number)},
                 ${escapeDate(med.expiry_date)}, ${escapeNumber(med.quantity)}, ${escapeString(med.unit)},
                 ${escapeNumber(med.reorder_level)}, ${escapeNumber(med.cost_per_unit)},
                 ${escapeTimestamp(med.created_at)}, ${escapeTimestamp(med.updated_at)});`
      );
    });
    console.log(`   ✅ ${medications.length} médicaments migrés\n`);
    
    // ============================================
    // 10. MIGRATION FEED_INVENTORY
    // ============================================
    console.log('🌾 Migration feed_inventory...');
    const feeds = db.prepare('SELECT * FROM feed_inventory').all();
    feeds.forEach(feed => {
      const newId = mapId('feed_inventory', feed.id);
      
      sqlStatements.push(
        `INSERT INTO public.feed_inventory (id, user_id, name, type, quantity_kg, unit_cost_per_kg,
         min_threshold_kg, last_restocked, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', ${escapeString(feed.name)}, ${escapeString(feed.type)},
                 ${escapeNumber(feed.quantity_kg)}, ${escapeNumber(feed.unit_cost_per_kg)},
                 ${escapeNumber(feed.min_threshold_kg)}, ${escapeDate(feed.last_restocked)},
                 ${escapeTimestamp(feed.created_at)}, ${escapeTimestamp(feed.updated_at)});`
      );
    });
    console.log(`   ✅ ${feeds.length} aliments migrés\n`);
    
    // ============================================
    // 11. MIGRATION TRANSACTIONS
    // ============================================
    console.log('💰 Migration transactions...');
    const transactions = db.prepare('SELECT * FROM transactions').all();
    transactions.forEach(tx => {
      const newId = mapId('transactions', tx.id);
      const animalId = tx.animal_id ? mapId('animals', tx.animal_id) : 'NULL';
      
      sqlStatements.push(
        `INSERT INTO public.transactions (id, user_id, type, category, amount, date, animal_id,
         counterparty_name, payment_method, notes, created_at, updated_at)
         VALUES ('${newId}', '${USER_ID}', ${escapeString(tx.type)}, ${escapeString(tx.category)},
                 ${escapeNumber(tx.amount)}, ${escapeDate(tx.date)}, ${animalId},
                 ${escapeString(tx.counterparty_name)}, ${escapeString(tx.payment_method)},
                 ${escapeString(tx.notes)}, ${escapeTimestamp(tx.created_at)}, ${escapeTimestamp(tx.updated_at)});`
      );
    });
    console.log(`   ✅ ${transactions.length} transactions migrées\n`);
    
    // ============================================
    // 12. MIGRATION FARM_SETTINGS
    // ============================================
    console.log('⚙️ Migration farm_settings...');
    const settings = db.prepare('SELECT * FROM farm_settings').all();
    if (settings.length > 0) {
      const setting = settings[0];
      sqlStatements.push(
        `INSERT INTO public.farm_settings (id, user_id, farm_name, owner_name, location, phone,
         registration_number, language, theme, created_at, updated_at)
         VALUES ('${generateUUID()}', '${USER_ID}', ${escapeString(setting.farm_name)},
                 ${escapeString(setting.owner_name)}, ${escapeString(setting.location)},
                 ${escapeString(setting.phone)}, ${escapeString(setting.registration_number)},
                 ${escapeString(setting.language)}, ${escapeString(setting.theme)},
                 ${escapeTimestamp(setting.created_at)}, ${escapeTimestamp(setting.updated_at)});`
      );
      console.log(`   ✅ Paramètres migrés\n`);
    } else {
      console.log(`   ⚠️ Aucun paramètre trouvé, valeurs par défaut seront utilisées\n`);
    }
    
    // ============================================
    // ÉCRIRE LE FICHIER SQL
    // ============================================
    console.log('📝 Écriture du fichier SQL...');
    const header = `-- Migration SQLite vers Supabase
-- Généré automatiquement le ${new Date().toISOString()}
-- IMPORTANT: Remplacez 'YOUR_USER_ID_HERE' par votre UUID Supabase réel

SET search_path TO public;

-- Désactiver temporairement les triggers
ALTER TABLE public.profiles DISABLE TRIGGER ALL;
ALTER TABLE public.animal_groups DISABLE TRIGGER ALL;
ALTER TABLE public.animals DISABLE TRIGGER ALL;
ALTER TABLE public.breedings DISABLE TRIGGER ALL;
ALTER TABLE public.gestations DISABLE TRIGGER ALL;
ALTER TABLE public.health_campaigns DISABLE TRIGGER ALL;
ALTER TABLE public.medications DISABLE TRIGGER ALL;
ALTER TABLE public.feed_inventory DISABLE TRIGGER ALL;
ALTER TABLE public.transactions DISABLE TRIGGER ALL;
ALTER TABLE public.sales DISABLE TRIGGER ALL;
ALTER TABLE public.customers DISABLE TRIGGER ALL;
ALTER TABLE public.employees DISABLE TRIGGER ALL;
ALTER TABLE public.tasks DISABLE TRIGGER ALL;
ALTER TABLE public.farm_settings DISABLE TRIGGER ALL;

`;
    
    const footer = `
-- Réactiver les triggers
ALTER TABLE public.profiles ENABLE TRIGGER ALL;
ALTER TABLE public.animal_groups ENABLE TRIGGER ALL;
ALTER TABLE public.animals ENABLE TRIGGER ALL;
ALTER TABLE public.breedings ENABLE TRIGGER ALL;
ALTER TABLE public.gestations ENABLE TRIGGER ALL;
ALTER TABLE public.health_campaigns ENABLE TRIGGER ALL;
ALTER TABLE public.medications ENABLE TRIGGER ALL;
ALTER TABLE public.feed_inventory ENABLE TRIGGER ALL;
ALTER TABLE public.transactions ENABLE TRIGGER ALL;
ALTER TABLE public.sales ENABLE TRIGGER ALL;
ALTER TABLE public.customers ENABLE TRIGGER ALL;
ALTER TABLE public.employees ENABLE TRIGGER ALL;
ALTER TABLE public.tasks ENABLE TRIGGER ALL;
ALTER TABLE public.farm_settings ENABLE TRIGGER ALL;

-- Migration terminée avec succès!
`;
    
    const fullSQL = header + sqlStatements.join('\n') + footer;
    fs.writeFileSync(OUTPUT_SQL_PATH, fullSQL, 'utf8');
    
    console.log(`✅ Fichier SQL généré: ${OUTPUT_SQL_PATH}`);
    console.log(`📊 Statistiques:`);
    console.log(`   - ${groups.length} groupes`);
    console.log(`   - ${animals.length} animaux`);
    console.log(`   - ${weights.length} pesées`);
    console.log(`   - ${breedings.length} saillies`);
    console.log(`   - ${gestations.length} gestations`);
    console.log(`   - ${births.length} naissances`);
    console.log(`   - ${treatments.length} traitements`);
    console.log(`   - ${campaigns.length} campagnes`);
    console.log(`   - ${medications.length} médicaments`);
    console.log(`   - ${feeds.length} aliments`);
    console.log(`   - ${transactions.length} transactions`);
    console.log(`\n⚠️ IMPORTANT:`);
    console.log(`1. Ouvrez ${OUTPUT_SQL_PATH}`);
    console.log(`2. Remplacez 'YOUR_USER_ID_HERE' par votre UUID Supabase réel`);
    console.log(`3. Copiez le contenu dans le SQL Editor de Supabase`);
    console.log(`4. Exécutez le SQL pour importer vos données\n`);
    
  } catch (error) {
    console.error('❌ Erreur lors de la migration:', error);
    process.exit(1);
  } finally {
    if (db) db.close();
  }
}

// Exécuter la migration
migrate();
