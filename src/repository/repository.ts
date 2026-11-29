/**
 * Repository générique pour toutes les entités
 * UI -> store -> repository -> Dexie (local) -> outbox -> sync -> Supabase
 */

import Dexie, { Table } from 'dexie';
import { v4 as uuidv4 } from 'uuid';
import { getSupabaseClient } from '../services/db';
import { OutboxItem } from '../shared/types';

// ============================================
// DEXIE DB - SCHÉMA COMPLET
// ============================================
class SardiFarmDB extends Dexie {
  animals!: Table<any>;
  weights!: Table<any>;
  breedings!: Table<any>;
  gestations!: Table<any>;
  births!: Table<any>;
  healthTreatments!: Table<any>;
  healthCampaigns!: Table<any>;
  medications!: Table<any>;
  feedInventory!: Table<any>;
  stockMovements!: Table<any>;
  transactions!: Table<any>;
  animalGroups!: Table<any>;
  farmSettings!: Table<any>;
  outbox!: Table<OutboxItem>;

  constructor() {
    super('SardiFarmDB');
    this.version(2).stores({
      animals: 'id, user_id, tag_number, status, sex, breed',
      weights: 'id, user_id, animal_id, date',
      breedings: 'id, user_id, breeding_date, ram_id, ewe_id',
      gestations: 'id, user_id, ewe_id, expected_due_date, breeding_id',
      births: 'id, user_id, birth_date, ewe_id, gestation_id',
      healthTreatments: 'id, user_id, animal_id, administered_date',
      healthCampaigns: 'id, user_id, date_administered',
      medications: 'id, user_id, name',
      feedInventory: 'id, user_id, name',
      stockMovements: 'id, user_id, feed_id, date',
      transactions: 'id, user_id, date, type',
      animalGroups: 'id, user_id, name',
      farmSettings: 'id, user_id',
      outbox: '++id, table, synced, timestamp',
    });
  }
}

const db = new SardiFarmDB();

// ============================================
// UTILITAIRES
// ============================================
async function getUserId(): Promise<string> {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Session expirée, reconnectez-vous');
  return user.id;
}

function now(): string {
  return new Date().toISOString();
}

// ============================================
// OUTBOX
// ============================================
async function addToOutbox(table: string, operation: 'create' | 'update' | 'delete', data: any): Promise<void> {
  await db.outbox.add({
    table,
    operation,
    data,
    timestamp: Date.now(),
    synced: false,
  });
}

// ============================================
// REPOSITORY GÉNÉRIQUE
// ============================================
export class Repository<T extends { id: string; userId: string }> {
  private tableName: keyof SardiFarmDB;
  private mapper: { toDb: (data: any) => any; fromDb: (data: any) => any };

  constructor(tableName: keyof SardiFarmDB, mapper: { toDb: (data: any) => any; fromDb: (data: any) => any }) {
    this.tableName = tableName;
    this.mapper = mapper;
  }

  /**
   * Créer une entité
   * - Génère id, userId, createdAt, updatedAt
   * - Écrit dans Dexie
   * - Ajoute à l'outbox
   * - Ne bloque jamais sur l'erreur Supabase
   */
  async create(data: Omit<T, 'id' | 'userId' | 'createdAt' | 'updatedAt'>): Promise<T> {
    const userId = await getUserId();
    const id = uuidv4();
    const createdAt = now();
    const updatedAt = now();

    const entity = {
      ...data,
      id,
      userId,
      createdAt,
      updatedAt,
    } as unknown as T;

    // Écriture locale (Dexie) - avec tous les champs
    await db.table(this.tableName).add(this.mapper.toDb(entity));

    // Ajout à l'outbox pour sync - SANS created_at et updated_at (Supabase les génère via triggers)
    const dbData = this.mapper.toDb(entity);
    delete (dbData as any).created_at;
    delete (dbData as any).updated_at;
    await addToOutbox(this.tableName as string, 'create', dbData);

    return entity;
  }

  /**
   * Mettre à jour une entité
   */
  async update(id: string, data: Partial<T>): Promise<T> {
    const updatedAt = now();
    const updated = { ...data, id, updatedAt } as unknown as T;

    // Écriture locale
    await db.table(this.tableName).update(id, this.mapper.toDb(updated));

    // Ajout à l'outbox
    await addToOutbox(this.tableName as string, 'update', this.mapper.toDb(updated));

    return updated;
  }

  /**
   * Supprimer une entité
   */
  async remove(id: string): Promise<void> {
    // Suppression locale
    await db.table(this.tableName).delete(id);

    // Ajout à l'outbox
    await addToOutbox(this.tableName as string, 'delete', { id });
  }

  /**
   * Récupérer toutes les entités (depuis Dexie)
   */
  async getAll(): Promise<any[]> {
    const data = await db.table(this.tableName).toArray();
    return data.map(item => this.mapper.fromDb(item));
  }

  /**
   * Récupérer une entité par id (depuis Dexie)
   */
  async getById(id: string): Promise<any | null> {
    const item = await db.table(this.tableName).get(id);
    return item ? this.mapper.fromDb(item) : null;
  }

  /**
   * Récupérer les entités filtrées (depuis Dexie)
   */
  async where(filter: Partial<Record<string, any>>): Promise<any[]> {
    const data = await db.table(this.tableName).toArray();
    return data
      .map(item => this.mapper.fromDb(item))
      .filter(item => {
        for (const key in filter) {
          if (item[key] !== filter[key]) return false;
        }
        return true;
      });
  }
}

// ============================================
// INSTANCES DE REPOSITORY
// ============================================
import { AnimalMapper, WeightMapper, BreedingMapper, GestationMapper, BirthMapper, HealthTreatmentMapper, HealthCampaignMapper, MedicationMapper, FeedInventoryMapper, StockMovementMapper, TransactionMapper, AnimalGroupMapper, FarmSettingsMapper } from '../shared/mappers';

export const animalRepository = new Repository('animals', AnimalMapper);
export const weightRepository = new Repository('weights', WeightMapper);
export const breedingRepository = new Repository('breedings', BreedingMapper);
export const gestationRepository = new Repository('gestations', GestationMapper);
export const birthRepository = new Repository('births', BirthMapper);
export const healthTreatmentRepository = new Repository('healthTreatments', HealthTreatmentMapper);
export const healthCampaignRepository = new Repository('healthCampaigns', HealthCampaignMapper);
export const medicationRepository = new Repository('medications', MedicationMapper);
export const feedInventoryRepository = new Repository('feedInventory', FeedInventoryMapper);
export const stockMovementRepository = new Repository('stockMovements', StockMovementMapper);
export const transactionRepository = new Repository('transactions', TransactionMapper);
export const animalGroupRepository = new Repository('animalGroups', AnimalGroupMapper);
export const farmSettingsRepository = new Repository('farmSettings', FarmSettingsMapper);

// ============================================
// SYNC SERVICE
// ============================================
export async function syncOutbox(): Promise<{ success: number; failed: number }> {
  const pendingItems = await db.outbox.filter(item => item.synced === false).toArray();
  const supabase = getSupabaseClient();
  let success = 0;
  let failed = 0;

  console.log(`🔄 Synchronisation de ${pendingItems.length} items en attente...`);

  for (const item of pendingItems) {
    try {
      const table = item.table as string;
      const data = item.data;

      console.log(`📤 Sync: ${item.operation} ${table}`, data);

      let result;
      switch (item.operation) {
        case 'create':
          result = await supabase.from(table).insert(data).select().single();
          break;
        case 'update':
          result = await supabase.from(table).update(data).eq('id', data.id).select().single();
          break;
        case 'delete':
          result = await supabase.from(table).delete().eq('id', data.id);
          break;
      }

      if (result.error) {
        console.error(`❌ Erreur sync ${item.operation} ${table}:`, result.error);
        console.error('Données envoyées:', data);
        failed++;
      } else {
        if (item.id) {
          await db.outbox.update(item.id, { synced: true });
        }
        console.log(`✅ Sync réussi: ${item.operation} ${table}`);
        success++;
      }
    } catch (error: any) {
      console.error(`❌ Erreur sync ${item.table} ${item.operation}:`, error);
      failed++;
    }
  }

  // Nettoyer les items synchronisés
  await db.outbox.filter(item => item.synced === true).delete();

  console.log(`📊 Sync terminé: ${success} succès, ${failed} échecs`);
  return { success, failed };
}

export async function getPendingSyncCount(): Promise<number> {
  return await db.outbox.filter(item => item.synced === false).count();
}

// ============================================
// INITIALISATION - CHARGER DE SUPABASE AU DÉMARRAGE
// ============================================
export async function initializeFromSupabase(): Promise<void> {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;

  const userId = user.id;

  // Charger chaque table depuis Supabase et remplacer Dexie
  const tables = [
    'animals',
    'weights',
    'breedings',
    'gestations',
    'births',
    'health_treatments',
    'health_campaigns',
    'medications',
    'feed_inventory',
    'transactions',
    'animal_groups',
    'farm_settings',
  ];

  for (const table of tables) {
    try {
      const { data } = await supabase.from(table).select('*').eq('user_id', userId);
      if (data) {
        const dexieTable = table.replace('_treatments', 'Treatments').replace('_campaigns', 'Campaigns').replace('_inventory', 'Inventory').replace('_groups', 'Groups').replace('_settings', 'Settings') as keyof SardiFarmDB;
        await db.table(dexieTable).clear();
        await db.table(dexieTable).bulkAdd(data);
        console.log(`Loaded ${data.length} items from ${table}`);
      }
    } catch (error) {
      console.error(`Failed to load ${table}:`, error);
    }
  }
}
