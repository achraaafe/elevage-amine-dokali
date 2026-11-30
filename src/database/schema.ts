import { sqliteTable, text, integer, real } from 'drizzle-orm/sqlite-core';

export const animals = sqliteTable('animals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  tagNumber: text('tag_number').notNull(),
  visualId: text('visual_id'),
  name: text('name'),
  breed: text('breed').notNull(),
  sex: text('sex').notNull(), // 'M' | 'F'
  birthDate: text('birth_date'),
  acquisitionType: text('acquisition_type').notNull(),
  purchasePrice: real('purchase_price'),
  purchaseDate: text('purchase_date'),
  soukName: text('souk_name'),
  sellerName: text('seller_name'),
  status: text('status').notNull(),
  motherId: integer('mother_id'),
  fatherId: integer('father_id'),
  groupId: integer('group_id'),
  currentWeight: real('current_weight'),
  photoUrl: text('photo_url'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const weights = sqliteTable('weights', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  animalId: integer('animal_id').notNull(),
  weight: real('weight').notNull(),
  date: text('date').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
});

export const breedings = sqliteTable('breedings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  ramId: integer('ram_id').notNull(),
  eweId: integer('ewe_id').notNull(),
  breedingDate: text('breeding_date').notNull(),
  type: text('type').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const gestations = sqliteTable('gestations', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  eweId: integer('ewe_id').notNull(),
  breedingId: integer('breeding_id'),
  confirmationDate: text('confirmation_date').notNull(),
  expectedDueDate: text('expected_due_date').notNull(),
  status: text('status').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const births = sqliteTable('births', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  gestationId: integer('gestation_id'),
  eweId: integer('ewe_id').notNull(),
  ramId: integer('ram_id'),
  birthDate: text('birth_date').notNull(),
  totalLambs: integer('total_lambs').notNull(),
  liveLambs: integer('live_lambs').notNull(),
  stillbornLambs: integer('stillborn_lambs').notNull(),
  deliveryType: text('delivery_type').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
});

export const healthTreatments = sqliteTable('health_treatments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  animalId: integer('animal_id').notNull(),
  treatmentType: text('treatment_type').notNull(),
  medicationName: text('medication_name').notNull(),
  dosage: text('dosage'),
  administeredDate: text('administered_date').notNull(),
  withdrawalDays: integer('withdrawal_days').notNull(),
  vetName: text('vet_name'),
  cost: real('cost'),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
});

export const healthCampaigns = sqliteTable('health_campaigns', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  dosage: text('dosage').notNull(),
  dateAdministered: text('date_administered').notNull(),
  rappelDate: text('rappel_date'),
  withdrawalDays: integer('withdrawal_days').notNull(),
  notes: text('notes'),
  treatedAnimalIds: text('treated_animal_ids').notNull(), // JSON string
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const medications = sqliteTable('medications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  batchNumber: text('batch_number'),
  expiryDate: text('expiry_date'),
  quantity: real('quantity').notNull(),
  unit: text('unit').notNull(),
  reorderLevel: real('reorder_level').notNull(),
  costPerUnit: real('cost_per_unit'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const feedInventory = sqliteTable('feed_inventory', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  name: text('name').notNull(),
  type: text('type').notNull(),
  quantityKg: real('quantity_kg').notNull(),
  unitCostPerKg: real('unit_cost_per_kg').notNull(),
  minThresholdKg: real('min_threshold_kg').notNull(),
  lastRestocked: text('last_restocked'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const transactions = sqliteTable('transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  type: text('type').notNull(), // 'income' | 'expense'
  category: text('category').notNull(),
  amount: real('amount').notNull(),
  date: text('date').notNull(),
  animalId: integer('animal_id'),
  counterpartyName: text('counterparty_name'),
  paymentMethod: text('payment_method').notNull(),
  notes: text('notes'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const farmSettings = sqliteTable('farm_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').notNull(),
  farmName: text('farm_name').notNull(),
  ownerName: text('owner_name').notNull(),
  location: text('location').notNull(),
  phone: text('phone').notNull(),
  registrationNumber: text('registration_number').notNull(),
  language: text('language').notNull(),
  theme: text('theme').notNull(),
  currency: text('currency').notNull().default('MAD'),
  telegramBotToken: text('telegram_bot_token'),
  telegramChatId: text('telegram_chat_id'),
  telegramNotificationsEnabled: integer('telegram_notifications_enabled', { mode: 'boolean' }).notNull(),
  telegramDailySummaryTime: text('telegram_daily_summary_time').notNull(),
  telegramEnabled: integer('telegram_enabled', { mode: 'boolean' }).notNull().default(false),
  telegramLastSummaryDate: text('telegram_last_summary_date'),
  whatsappNumber: text('whatsapp_number'),
  whatsappEnabled: integer('whatsapp_enabled', { mode: 'boolean' }).notNull().default(false),
  whatsappDailySummaryTime: text('whatsapp_daily_summary_time').notNull().default('20:00'),
  whatsappLastSummaryDate: text('whatsapp_last_summary_date'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
});

// Mapping functions: camelCase (frontend) <-> snake_case (database)
export function camelToSnake<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key in obj) {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    result[snakeKey] = obj[key];
  }
  return result;
}

export function snakeToCamel<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key in obj) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    result[camelKey] = obj[key];
  }
  return result;
}
