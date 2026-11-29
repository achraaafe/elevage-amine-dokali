/**
 * Fonctions de mapping camelCase <-> snake_case
 * SEUL endroit où la conversion existe
 */

// ============================================
// CAMELCASE -> SNAKE_CASE (pour Supabase/Dexie)
// ============================================
export function camelToSnake<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      result[snakeKey] = obj[key];
    }
  }
  return result;
}

// ============================================
// SNAKE_CASE -> CAMELCASE (pour l'app)
// ============================================
export function snakeToCamel<T extends Record<string, any>>(obj: T): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
      result[camelKey] = obj[key];
    }
  }
  return result;
}

// ============================================
// MAPPERS SPÉCIFIQUES PAR ENTITÉ
// ============================================
export const AnimalMapper = {
  toDb: (animal: any) => camelToSnake(animal),
  fromDb: (db: any) => snakeToCamel(db),
};

export const WeightMapper = {
  toDb: (weight: any) => camelToSnake(weight),
  fromDb: (db: any) => snakeToCamel(db),
};

export const BreedingMapper = {
  toDb: (breeding: any) => camelToSnake(breeding),
  fromDb: (db: any) => snakeToCamel(db),
};

export const GestationMapper = {
  toDb: (gestation: any) => camelToSnake(gestation),
  fromDb: (db: any) => snakeToCamel(db),
};

export const BirthMapper = {
  toDb: (birth: any) => camelToSnake(birth),
  fromDb: (db: any) => snakeToCamel(db),
};

export const HealthTreatmentMapper = {
  toDb: (treatment: any) => camelToSnake(treatment),
  fromDb: (db: any) => snakeToCamel(db),
};

export const HealthCampaignMapper = {
  toDb: (campaign: any) => camelToSnake(campaign),
  fromDb: (db: any) => snakeToCamel(db),
};

export const MedicationMapper = {
  toDb: (medication: any) => camelToSnake(medication),
  fromDb: (db: any) => snakeToCamel(db),
};

export const FeedInventoryMapper = {
  toDb: (feed: any) => camelToSnake(feed),
  fromDb: (db: any) => snakeToCamel(db),
};

export const StockMovementMapper = {
  toDb: (movement: any) => camelToSnake(movement),
  fromDb: (db: any) => snakeToCamel(db),
};

export const TransactionMapper = {
  toDb: (transaction: any) => camelToSnake(transaction),
  fromDb: (db: any) => snakeToCamel(db),
};

export const AnimalGroupMapper = {
  toDb: (group: any) => camelToSnake(group),
  fromDb: (db: any) => snakeToCamel(db),
};

export const FarmSettingsMapper = {
  toDb: (settings: any) => camelToSnake(settings),
  fromDb: (db: any) => snakeToCamel(db),
};
