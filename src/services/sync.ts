/**
 * Service de synchronisation hors-ligne avec IndexedDB
 * 
 * Ce service:
 * - Cache les données localement dans IndexedDB via Dexie
 * - Maintient une file d'attente des modifications hors-ligne
 * - Synchronise automatiquement au retour du réseau
 * - Fournit un indicateur de statut de synchronisation
 */

import Dexie, { Table } from 'dexie';

// ============================================
// FONCTIONS DE MAPPING
// ============================================
function camelToSnake(obj: any): any {
  const result: any = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
      result[snakeKey] = obj[key];
    }
  }
  return result;
}

// ============================================
// INTERFACE DE LA BASE IndexedDB
// ============================================

interface SyncQueueItem {
  id?: number;
  table: string;
  operation: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
  synced: boolean;
}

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
  transactions!: Table<any>;
  farmSettings!: Table<any>;
  syncQueue!: Table<SyncQueueItem>;

  constructor() {
    super('SardiFarmDB');
    this.version(1).stores({
      animals: 'id, user_id, tag_number, status, sex',
      weights: 'id, user_id, animal_id, date',
      breedings: 'id, user_id, breeding_date',
      gestations: 'id, user_id, ewe_id, expected_due_date',
      births: 'id, user_id, birth_date',
      healthTreatments: 'id, user_id, animal_id, administered_date',
      healthCampaigns: 'id, user_id, date_administered',
      medications: 'id, user_id, name',
      feedInventory: 'id, user_id, name',
      transactions: 'id, user_id, date, type',
      farmSettings: 'id, user_id',
      syncQueue: '++id, table, synced, timestamp',
    });
  }
}

const db = new SardiFarmDB();

// ============================================
// ÉTAT DE SYNCHRONISATION
// ============================================

export type SyncStatus = 'synced' | 'syncing' | 'offline' | 'pending';

let currentSyncStatus: SyncStatus = 'synced';
let syncStatusListeners: ((status: SyncStatus) => void)[] = [];

export function getSyncStatus(): SyncStatus {
  return currentSyncStatus;
}

export function onSyncStatusChange(callback: (status: SyncStatus) => void) {
  syncStatusListeners.push(callback);
  return () => {
    syncStatusListeners = syncStatusListeners.filter(cb => cb !== callback);
  };
}

function setSyncStatus(status: SyncStatus) {
  currentSyncStatus = status;
  syncStatusListeners.forEach(cb => cb(status));
}

// ============================================
// DÉTECTION DU RÉSEAU
// ============================================

function isOnline(): boolean {
  return navigator.onLine;
}

window.addEventListener('online', () => {
  console.log('🌐 Réseau rétabli, synchronisation...');
  setSyncStatus('syncing');
  syncPendingChanges();
});

window.addEventListener('offline', () => {
  console.log('📡 Réseau perdu, mode hors-ligne');
  setSyncStatus('offline');
});

// ============================================
// CACHE LOCAL
// ============================================

export async function cacheData(table: string, data: any[]): Promise<void> {
  try {
    const tableName = table as keyof SardiFarmDB;
    await db.table(tableName).clear();
    await db.table(tableName).bulkAdd(data);
    console.log(`💾 Données ${table} mises en cache (${data.length} items)`);
  } catch (error) {
    console.error(`Erreur lors du cache de ${table}:`, error);
  }
}

export async function getCachedData(table: string): Promise<any[]> {
  try {
    const tableName = table as keyof SardiFarmDB;
    return await db.table(tableName).toArray();
  } catch (error) {
    console.error(`Erreur lors de la lecture du cache ${table}:`, error);
    return [];
  }
}

export async function getCachedItem(table: string, id: string): Promise<any | null> {
  try {
    const tableName = table as keyof SardiFarmDB;
    return await db.table(tableName).get(id) || null;
  } catch (error) {
    console.error(`Erreur lors de la lecture de l'item ${table}/${id}:`, error);
    return null;
  }
}

// ============================================
// FILE D'ATTENTE DE SYNCHRONISATION
// ============================================

export async function addToSyncQueue(
  table: string,
  operation: 'create' | 'update' | 'delete',
  data: any
): Promise<void> {
  try {
    await db.syncQueue.add({
      table,
      operation,
      data,
      timestamp: Date.now(),
      synced: false,
    });
    
    const pendingCount = await db.syncQueue.where('synced').equals(0).count();
    if (pendingCount > 0) {
      setSyncStatus('pending');
    }
    
    console.log(`📤 Ajouté à la file d'attente: ${operation} ${table}`);
  } catch (error) {
    console.error('Erreur lors de l\'ajout à la file d\'attente:', error);
  }
}

export async function getPendingSyncCount(): Promise<number> {
  return await db.syncQueue.where('synced').equals(0).count();
}

export async function syncPendingChanges(): Promise<void> {
  if (!isOnline()) {
    setSyncStatus('offline');
    return;
  }

  const pendingItems = await db.syncQueue.where('synced').equals(0).toArray();
  
  if (pendingItems.length === 0) {
    setSyncStatus('synced');
    return;
  }

  console.log(`🔄 Synchronisation de ${pendingItems.length} modifications en attente...`);
  setSyncStatus('syncing');

  // Importer dynamiquement les fonctions db pour éviter les dépendances circulaires
  const { getSupabaseClient } = await import('./db');
  const supabase = getSupabaseClient();

  for (const item of pendingItems) {
    try {
      let result;
      
      // Les données sont déjà en snake_case (converties par le repository)
      // Mais on s'assure qu'elles sont bien formatées pour Supabase
      const dataToSend = item.data;
      
      switch (item.operation) {
        case 'create':
          result = await supabase
            .from(item.table)
            .insert(dataToSend)
            .select()
            .single();
          break;
          
        case 'update':
          result = await supabase
            .from(item.table)
            .update(dataToSend)
            .eq('id', dataToSend.id)
            .select()
            .single();
          break;
          
        case 'delete':
          result = await supabase
            .from(item.table)
            .delete()
            .eq('id', dataToSend.id);
          break;
      }
      
      if (result.error) {
        console.error(`Erreur de sync pour ${item.table} ${item.operation}:`, result.error);
        console.error('Données envoyées:', dataToSend);
      } else {
        // Marquer comme synchronisé
        await db.syncQueue.update(item.id!, { synced: true });
        console.log(`✅ Synchronisé: ${item.operation} ${item.table}`);
      }
    } catch (error) {
      console.error(`Erreur lors de la sync de ${item.table}:`, error);
    }
  }

  // Nettoyer les items synchronisés
  await db.syncQueue.filter(item => item.synced === true).delete();
  
  const remainingCount = await db.syncQueue.filter(item => item.synced === false).count();
  if (remainingCount === 0) {
    setSyncStatus('synced');
  } else {
    setSyncStatus('pending');
  }
}

// ============================================
// INITIALISATION
// ============================================

export async function initializeSync(): Promise<void> {
  console.log('🚀 Initialisation du service de synchronisation...');
  
  if (!isOnline()) {
    setSyncStatus('offline');
  } else {
    const pendingCount = await getPendingSyncCount();
    if (pendingCount > 0) {
      setSyncStatus('pending');
      await syncPendingChanges();
    } else {
      setSyncStatus('synced');
    }
  }
}

// Initialiser au chargement
initializeSync();
