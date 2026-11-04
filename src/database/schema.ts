import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// --- GROUPES ET PARCS ---
export const animalGroups = sqliteTable('animal_groups', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  type: text('type').notNull().default('barn'), // 'barn', 'pasture', 'lambing_pen', 'quarantine', 'fattening'
  capacity: integer('capacity').default(0),
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- CHEPTEL (ANIMAUX) ---
export const animals = sqliteTable('animals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  tagNumber: text('tag_number').notNull().unique(), // Numéro de boucle officielle (ONSSA / Ferme)
  visualId: text('visual_id'), // Numéro visuel / Collier
  name: text('name'),
  breed: text('breed').notNull().default('Sardi'),
  sex: text('sex').notNull(), // 'M' ou 'F'
  birthDate: text('birth_date'),
  acquisitionType: text('acquisition_type').notNull().default('born_on_farm'), // 'born_on_farm', 'purchased', 'gift'
  status: text('status').notNull().default('active'), // 'active', 'sold', 'culled', 'dead', 'quarantine'
  motherId: integer('mother_id').references((): any => animals.id),
  fatherId: integer('father_id').references((): any => animals.id),
  groupId: integer('group_id').references(() => animalGroups.id),
  currentWeight: real('current_weight').default(0),
  photoUrl: text('photo_url'),
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- SUIVI DU POIDS ---
export const weights = sqliteTable('weights', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  animalId: integer('animal_id').notNull().references(() => animals.id, { onDelete: 'cascade' }),
  weight: real('weight').notNull(),
  date: text('date').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- REPRODUCTION & SAILLIES ---
export const breedings = sqliteTable('breedings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ramId: integer('ram_id').notNull().references(() => animals.id),
  eweId: integer('ewe_id').notNull().references(() => animals.id),
  breedingDate: text('breeding_date').notNull(),
  type: text('type').notNull().default('natural'), // 'natural', 'controlled', 'insemination'
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- GESTATIONS ---
export const gestations = sqliteTable('gestations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  eweId: integer('ewe_id').notNull().references(() => animals.id),
  breedingId: integer('breeding_id').references(() => breedings.id),
  confirmationDate: text('confirmation_date').notNull(),
  expectedDueDate: text('expected_due_date').notNull(), // 150 jours environ pour la brebis
  status: text('status').notNull().default('confirmed'), // 'confirmed', 'completed', 'aborted', 'false_alarm'
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- MISES BAS & NAISSANCES ---
export const births = sqliteTable('births', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  gestationId: integer('gestation_id').references(() => gestations.id),
  eweId: integer('ewe_id').notNull().references(() => animals.id),
  ramId: integer('ram_id').references(() => animals.id),
  birthDate: text('birth_date').notNull(),
  totalLambs: integer('total_lambs').notNull().default(1),
  liveLambs: integer('live_lambs').notNull().default(1),
  stillbornLambs: integer('stillborn_lambs').notNull().default(0),
  deliveryType: text('delivery_type').notNull().default('normal'), // 'normal', 'assisted', 'cesarean'
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- SANTÉ & TRAITEMENTS ---
export const healthTreatments = sqliteTable('health_treatments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  animalId: integer('animal_id').notNull().references(() => animals.id, { onDelete: 'cascade' }),
  treatmentType: text('treatment_type').notNull(), // 'vaccination', 'deworming', 'antibiotic', 'surgery', 'hoof_trimming', 'other'
  medicationName: text('medication_name').notNull(),
  dosage: text('dosage'),
  administeredDate: text('administered_date').notNull(),
  withdrawalDays: integer('withdrawal_days').default(0), // Délai d'attente (viande)
  vetName: text('vet_name'),
  cost: real('cost').default(0),
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- INVENTAIRE DES MÉDICAMENTS ---
export const medications = sqliteTable('medications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  batchNumber: text('batch_number'),
  expiryDate: text('expiry_date'),
  quantity: real('quantity').notNull().default(0),
  unit: text('unit').notNull().default('flacon'), // 'ml', 'flacon', 'dose', 'sachet'
  reorderLevel: real('reorder_level').default(1),
  costPerUnit: real('cost_per_unit').default(0),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- INVENTAIRE DES ALIMENTS (FOURRAGE, ALIMENTS COMPOSÉS) ---
export const feedInventory = sqliteTable('feed_inventory', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(), // 'Orge', 'Foin de luzerne', 'Paille', 'Son', 'Aliment concentré'
  quantityKg: real('quantity_kg').notNull().default(0),
  unitCostPerKg: real('unit_cost_per_kg').default(0),
  minThresholdKg: real('min_threshold_kg').default(100),
  lastRestocked: text('last_restocked'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- TRANSACTIONS FINANCIÈRES ---
export const transactions = sqliteTable('transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  type: text('type').notNull(), // 'income', 'expense'
  category: text('category').notNull(), // 'animal_sale', 'wool_sale', 'feed_purchase', 'medication', 'equipment', 'labor', 'vet', 'other'
  amount: real('amount').notNull(),
  date: text('date').notNull(),
  animalId: integer('animal_id').references(() => animals.id),
  counterpartyName: text('counterparty_name'), // Client ou Fournisseur
  paymentMethod: text('payment_method').default('cash'), // 'cash', 'check', 'transfer'
  notes: text('notes'),
  createdAt: text('created_at').default(sql`CURRENT_TIMESTAMP`),
});

// --- PARAMÈTRES DE LA FERME ---
export const farmSettings = sqliteTable('farm_settings', {
  id: integer('id').primaryKey().default(1),
  farmName: text('farm_name').notNull().default('Élevage Ovin Sardi'),
  ownerName: text('owner_name').notNull().default('Éleveur'),
  location: text('location').default('Settat / Chaouia, Maroc'),
  phone: text('phone').default(''),
  registrationNumber: text('registration_number').default(''),
  language: text('language').default('fr'),
  theme: text('theme').default('light'),
  updatedAt: text('updated_at').default(sql`CURRENT_TIMESTAMP`),
});
