// Web API - uses Supabase when running in web mode
// When running in Electron, the true SQLite IPC api from preload.ts is used automatically.

import { getSupabaseClient, toDbFarmSettings, fromDbFarmSettings } from '../services/db';

const supabase = getSupabaseClient();

export function setupBrowserFallbackApi() {
  if (typeof window !== 'undefined' && !window.api) {
    console.log('[Web Mode] Initializing Supabase API client');
    
    window.api = {
      // --- DASHBOARD ---
      getDashboardStats: async () => {
        const { data: animals } = await supabase.from('animals').select('count');
        const { data: breedings } = await supabase.from('breedings').select('count');
        const { data: transactions } = await supabase.from('transactions').select('amount, type');
        
        const income = transactions?.filter(t => t.type === 'income').reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
        const expense = transactions?.filter(t => t.type === 'expense').reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
        
        return { 
          success: true, 
          data: { 
            totalAnimals: animals?.[0]?.count || 0,
            activeRams: 0,
            activeEwes: 0,
            pregnantEwes: 0,
            recentBirths: [],
            financialSummary: { income, expense, balance: income - expense }
          } 
        };
      },

      // --- ANIMALS ---
      getAnimals: async (filter?: any) => {
        const { data } = await supabase.from('animals').select('*');
        return { success: true, data: data || [] };
      },
      getAnimalById: async (id: number) => {
        const { data } = await supabase.from('animals').select('*').eq('id', id).single();
        return { success: true, data };
      },
      createAnimal: async (data: any) => {
        const { data: result, error } = await supabase.from('animals').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      updateAnimal: async (id: number, data: any) => {
        const { data: result, error } = await supabase.from('animals').update(data).eq('id', id).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      deleteAnimal: async (id: number) => {
        const { error } = await supabase.from('animals').delete().eq('id', id);
        if (error) return { success: false, error: error.message };
        return { success: true };
      },

      // --- WEIGHTS ---
      recordWeight: async (data: any) => {
        const { data: result, error } = await supabase.from('weights').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      getWeights: async (animalId?: number) => {
        let query = supabase.from('weights').select('*');
        if (animalId) query = query.eq('animal_id', animalId);
        const { data } = await query.order('date', { ascending: false });
        return { success: true, data: data || [] };
      },

      // --- BREEDING & GESTATION ---
      getBreedings: async () => {
        const { data } = await supabase.from('breedings').select('*').order('breeding_date', { ascending: false });
        return { success: true, data: data || [] };
      },
      createBreeding: async (data: any) => {
        const { data: result, error } = await supabase.from('breedings').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      getGestations: async () => {
        const { data } = await supabase.from('gestations').select('*').order('expected_due_date', { ascending: false });
        return { success: true, data: data || [] };
      },
      createGestation: async (data: any) => {
        const { data: result, error } = await supabase.from('gestations').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      getBirths: async () => {
        const { data } = await supabase.from('births').select('*').order('birth_date', { ascending: false });
        return { success: true, data: data || [] };
      },
      createBirth: async (data: any) => {
        const { data: result, error } = await supabase.from('births').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },

      // --- HEALTH ---
      getTreatments: async (animalId?: number) => {
        let query = supabase.from('health_treatments').select('*');
        if (animalId) query = query.eq('animal_id', animalId);
        const { data } = await query.order('administered_date', { ascending: false });
        return { success: true, data: data || [] };
      },
      createTreatment: async (data: any) => {
        const { data: result, error } = await supabase.from('health_treatments').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      updateTreatment: async (id: number, data: any) => {
        const { data: result, error } = await supabase.from('health_treatments').update(data).eq('id', id).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      deleteTreatment: async (id: number) => {
        const { error } = await supabase.from('health_treatments').delete().eq('id', id);
        if (error) return { success: false, error: error.message };
        return { success: true };
      },
      getCampaigns: async () => {
        const { data } = await supabase.from('health_campaigns').select('*').order('date_administered', { ascending: false });
        return { success: true, data: data || [] };
      },
      createCampaign: async (data: any) => {
        const { data: result, error } = await supabase.from('health_campaigns').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      updateCampaign: async (id: number, data: any) => {
        const { data: result, error } = await supabase.from('health_campaigns').update(data).eq('id', id).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      deleteCampaign: async (id: number) => {
        const { error } = await supabase.from('health_campaigns').delete().eq('id', id);
        if (error) return { success: false, error: error.message };
        return { success: true };
      },

      // --- FEED & INVENTORY ---
      getFeedInventory: async () => {
        const { data } = await supabase.from('feed_inventory').select('*');
        return { success: true, data: data || [] };
      },
      createFeedItem: async (data: any) => {
        console.log('[Web Mode] createFeedItem called with:', data);
        const { data: result, error } = await supabase.from('feed_inventory').insert(data).select().single();
        if (error) {
          console.error('[Web Mode] createFeedItem error:', error);
          return { success: false, error: error.message };
        }
        console.log('[Web Mode] createFeedItem success:', result);
        return { success: true, data: result };
      },
      updateFeedInventory: async (id: number, data: any) => {
        const { data: result, error } = await supabase.from('feed_inventory').update(data).eq('id', id).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      deleteFeedItem: async (id: number) => {
        const { error } = await supabase.from('feed_inventory').delete().eq('id', id);
        if (error) return { success: false, error: error.message };
        return { success: true };
      },

      // --- FINANCE ---
      getTransactions: async (filter?: any) => {
        const { data } = await supabase.from('transactions').select('*').order('date', { ascending: false });
        return { success: true, data: data || [] };
      },
      createTransaction: async (data: any) => {
        const { data: result, error } = await supabase.from('transactions').insert(data).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      updateTransaction: async (id: number, data: any) => {
        const { data: result, error } = await supabase.from('transactions').update(data).eq('id', id).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      deleteTransaction: async (id: number) => {
        const { error } = await supabase.from('transactions').delete().eq('id', id);
        if (error) return { success: false, error: error.message };
        return { success: true };
      },

      // --- SETTINGS & BACKUP ---
      getFarmSettings: async () => {
        const { data } = await supabase.from('farm_settings').select('*').single();
        if (data) {
          const formData = fromDbFarmSettings(data);
          return { success: true, data: { ...data, ...formData } };
        }
        return { success: true, data };
      },
      updateFarmSettings: async (data: any) => {
        const dbData = toDbFarmSettings(data);
        const { data: result, error } = await supabase.from('farm_settings').upsert(dbData).select().single();
        if (error) return { success: false, error: error.message };
        return { success: true, data: result };
      },
      createDatabaseBackup: async () => {
        return { success: false, error: 'Backup not available in web mode' };
      },
    } as any;
  }
}
