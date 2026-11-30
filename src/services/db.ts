/**
 * Couche d'accès unique à la base de données Supabase
 * 
 * Cette abstraction cache les détails de Supabase du reste de l'application.
 * L'app appelle seulement getAnimals(), saveAnimal(), deleteAnimal()...
 * et ne connaît pas Supabase directement.
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Configuration Supabase depuis les variables d'environnement
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Client Supabase singleton
let supabaseClient: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (!supabaseClient) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Variables d\'environnement Supabase manquantes');
    }
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return supabaseClient;
}

// ============================================
// TYPES
// ============================================

export interface Animal {
  id: string;
  user_id: string;
  tag_number: string;
  visual_id?: string;
  name?: string;
  breed: string;
  sex: 'M' | 'F';
  birth_date?: string;
  acquisition_type: string;
  purchase_price?: number;
  purchase_date?: string;
  souk_name?: string;
  seller_name?: string;
  status: string;
  mother_id?: string;
  father_id?: string;
  group_id?: string;
  current_weight?: number;
  photo_url?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Weight {
  id: string;
  user_id: string;
  animal_id: string;
  weight: number;
  date: string;
  notes?: string;
  created_at: string;
}

export interface Breeding {
  id: string;
  user_id: string;
  ram_id: string;
  ewe_id: string;
  breeding_date: string;
  type: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Gestation {
  id: string;
  user_id: string;
  ewe_id: string;
  breeding_id?: string;
  confirmation_date: string;
  expected_due_date: string;
  status: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Birth {
  id: string;
  user_id: string;
  gestation_id?: string;
  ewe_id: string;
  ram_id?: string;
  birth_date: string;
  total_lambs: number;
  live_lambs: number;
  stillborn_lambs: number;
  delivery_type: string;
  notes?: string;
  created_at: string;
}

export interface HealthTreatment {
  id: string;
  user_id: string;
  animal_id: string;
  treatment_type: string;
  medication_name: string;
  dosage?: string;
  administered_date: string;
  withdrawal_days: number;
  vet_name?: string;
  cost?: number;
  notes?: string;
  created_at: string;
}

export interface HealthCampaign {
  id: string;
  user_id: string;
  name: string;
  dosage: string;
  date_administered: string;
  rappel_date?: string;
  withdrawal_days: number;
  notes?: string;
  treated_animal_ids: string; // JSON string
  created_at: string;
  updated_at: string;
}

export interface Medication {
  id: string;
  user_id: string;
  name: string;
  batch_number?: string;
  expiry_date?: string;
  quantity: number;
  unit: string;
  reorder_level: number;
  cost_per_unit?: number;
  created_at: string;
  updated_at: string;
}

export interface FeedInventory {
  id: string;
  user_id: string;
  name: string;
  type: string;
  quantity_kg: number;
  unit_cost_per_kg: number;
  min_threshold_kg: number;
  last_restocked?: string;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  type: string;
  category: string;
  amount: number;
  date: string;
  animal_id?: string;
  counterparty_name?: string;
  payment_method: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface FarmSettings {
  id: string;
  user_id: string;
  farm_name: string;
  owner_name: string;
  location: string;
  phone: string;
  registration_number: string;
  language: string;
  theme: string;
  currency: string;
  telegram_bot_token?: string;
  telegram_chat_id?: string;
  telegram_notifications_enabled: boolean;
  telegram_daily_summary_time: string;
  telegram_enabled: boolean;
  telegram_last_summary_date?: string;
  whatsapp_number?: string;
  whatsapp_enabled: boolean;
  whatsapp_daily_summary_time: string;
  whatsapp_last_summary_date?: string;
  created_at: string;
  updated_at: string;
}

// Frontend form data (camelCase)
export interface FarmSettingsFormData {
  farmName: string;
  ownerName: string;
  location: string;
  phone: string;
  registrationNumber: string;
  language: string;
  currency: string;
  telegramChatId?: string;
  telegramEnabled: boolean;
  telegramDailySummaryTime: string;
}

// Mapping functions: camelCase (frontend) <-> snake_case (database)
export function toDbFarmSettings(formData: FarmSettingsFormData): Partial<FarmSettings> {
  return {
    farm_name: formData.farmName,
    owner_name: formData.ownerName,
    location: formData.location,
    phone: formData.phone,
    registration_number: formData.registrationNumber,
    language: formData.language,
    currency: formData.currency,
    telegram_chat_id: formData.telegramChatId,
    telegram_enabled: formData.telegramEnabled,
    telegram_daily_summary_time: formData.telegramDailySummaryTime,
  };
}

export function fromDbFarmSettings(dbSettings: FarmSettings): FarmSettingsFormData {
  return {
    farmName: dbSettings.farm_name,
    ownerName: dbSettings.owner_name,
    location: dbSettings.location,
    phone: dbSettings.phone,
    registrationNumber: dbSettings.registration_number,
    language: dbSettings.language,
    currency: dbSettings.currency || 'MAD',
    telegramChatId: dbSettings.telegram_chat_id,
    telegramEnabled: dbSettings.telegram_enabled,
    telegramDailySummaryTime: dbSettings.telegram_daily_summary_time || '20:00',
  };
}

// ============================================
// ANIMAUX
// ============================================

export async function getAnimals(): Promise<Animal[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('animals')
    .select('*')
    .order('created_at', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function getAnimal(id: string): Promise<Animal | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('animals')
    .select('*')
    .eq('id', id)
    .single();
  
  if (error) throw error;
  return data;
}

export async function createAnimal(animal: Partial<Animal>): Promise<Animal> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('animals')
    .insert(animal)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateAnimal(id: string, animal: Partial<Animal>): Promise<Animal> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('animals')
    .update(animal)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteAnimal(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('animals')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ============================================
// POIDS
// ============================================

export async function getWeights(animalId?: string): Promise<Weight[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('weights')
    .select('*')
    .order('date', { ascending: false });
  
  if (animalId) {
    query = query.eq('animal_id', animalId);
  }
  
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createWeight(weight: Partial<Weight>): Promise<Weight> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('weights')
    .insert(weight)
    .select()
    .single();
  
  if (error) throw error;
  
  // Mettre à jour le poids actuel de l'animal
  if (weight.animal_id && weight.weight) {
    await updateAnimal(weight.animal_id, { current_weight: weight.weight });
  }
  
  return data;
}

export async function deleteWeight(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('weights')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ============================================
// REPRODUCTION
// ============================================

export async function getBreedings(): Promise<Breeding[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('breedings')
    .select('*')
    .order('breeding_date', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function createBreeding(breeding: Partial<Breeding>): Promise<Breeding> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('breedings')
    .insert(breeding)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getGestations(): Promise<Gestation[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gestations')
    .select('*')
    .order('expected_due_date', { ascending: true });
  
  if (error) throw error;
  return data || [];
}

export async function createGestation(gestation: Partial<Gestation>): Promise<Gestation> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gestations')
    .insert(gestation)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateGestation(id: string, gestation: Partial<Gestation>): Promise<Gestation> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('gestations')
    .update(gestation)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function getBirths(): Promise<Birth[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('births')
    .select('*')
    .order('birth_date', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function createBirth(birth: Partial<Birth>): Promise<Birth> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('births')
    .insert(birth)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// ============================================
// SANTÉ
// ============================================

export async function getHealthTreatments(animalId?: string): Promise<HealthTreatment[]> {
  const supabase = getSupabaseClient();
  let query = supabase
    .from('health_treatments')
    .select('*')
    .order('administered_date', { ascending: false });
  
  if (animalId) {
    query = query.eq('animal_id', animalId);
  }
  
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function createHealthTreatment(treatment: Partial<HealthTreatment>): Promise<HealthTreatment> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('health_treatments')
    .insert(treatment)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateHealthTreatment(id: string, treatment: Partial<HealthTreatment>): Promise<HealthTreatment> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('health_treatments')
    .update(treatment)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteHealthTreatment(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('health_treatments')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

export async function getHealthCampaigns(): Promise<HealthCampaign[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('health_campaigns')
    .select('*')
    .order('date_administered', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function createHealthCampaign(campaign: Partial<HealthCampaign>): Promise<HealthCampaign> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('health_campaigns')
    .insert(campaign)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateHealthCampaign(id: string, campaign: Partial<HealthCampaign>): Promise<HealthCampaign> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('health_campaigns')
    .update(campaign)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteHealthCampaign(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('health_campaigns')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ============================================
// MÉDICAMENTS
// ============================================

export async function getMedications(): Promise<Medication[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medications')
    .select('*')
    .order('name', { ascending: true });
  
  if (error) throw error;
  return data || [];
}

export async function createMedication(medication: Partial<Medication>): Promise<Medication> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medications')
    .insert(medication)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateMedication(id: string, medication: Partial<Medication>): Promise<Medication> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('medications')
    .update(medication)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// ============================================
// ALIMENTATION
// ============================================

export async function getFeedInventory(): Promise<FeedInventory[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('feed_inventory')
    .select('*')
    .order('name', { ascending: true });
  
  if (error) throw error;
  return data || [];
}

export async function createFeedInventory(feed: Partial<FeedInventory>): Promise<FeedInventory> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('feed_inventory')
    .insert(feed)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateFeedInventory(id: string, feed: Partial<FeedInventory>): Promise<FeedInventory> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('feed_inventory')
    .update(feed)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

// ============================================
// FINANCES
// ============================================

export async function getTransactions(): Promise<Transaction[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .order('date', { ascending: false });
  
  if (error) throw error;
  return data || [];
}

export async function createTransaction(transaction: Partial<Transaction>): Promise<Transaction> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('transactions')
    .insert(transaction)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function updateTransaction(id: string, transaction: Partial<Transaction>): Promise<Transaction> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('transactions')
    .update(transaction)
    .eq('id', id)
    .select()
    .single();
  
  if (error) throw error;
  return data;
}

export async function deleteTransaction(id: string): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('transactions')
    .delete()
    .eq('id', id);
  
  if (error) throw error;
}

// ============================================
// PARAMÈTRES
// ============================================

export async function getFarmSettings(): Promise<FarmSettings | null> {
  const supabase = getSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    return null;
  }
  
  const { data, error } = await supabase
    .from('farm_settings')
    .select('*')
    .eq('user_id', user.id)
    .single();
  
  if (error) {
    // Si pas de settings, retourner null
    if (error.code === 'PGRST116') return null;
    throw error;
  }
  return data;
}

export async function updateFarmSettings(settings: Partial<FarmSettings>): Promise<FarmSettings> {
  const supabase = getSupabaseClient();
  
  // Get current user ID from auth
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error('User not authenticated');
  }
  
  // Ensure user_id is included in settings
  const settingsWithUserId = { ...settings, user_id: user.id };
  
  // Upsert: soit update soit insert
  const { data: existing } = await supabase
    .from('farm_settings')
    .select('id')
    .eq('user_id', user.id)
    .single();
  
  if (existing) {
    const { data, error } = await supabase
      .from('farm_settings')
      .update(settingsWithUserId)
      .eq('id', existing.id)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('farm_settings')
      .insert(settingsWithUserId)
      .select()
      .single();
    
    if (error) throw error;
    return data;
  }
}

// ============================================
// STATS DASHBOARD
// ============================================

export interface DashboardStats {
  totalAnimals: number;
  activeRams: number;
  activeEwes: number;
  pregnantEwes: number;
  recentBirths: Birth[];
  financialSummary: {
    income: number;
    expense: number;
    balance: number;
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = getSupabaseClient();
  
  // Récupérer les animaux actifs
  const { data: animals, error: animalsError } = await supabase
    .from('animals')
    .select('id, sex, status')
    .eq('status', 'active');
  
  if (animalsError) throw animalsError;
  
  const totalAnimals = animals?.length || 0;
  const activeRams = animals?.filter(a => a.sex === 'M').length || 0;
  const activeEwes = animals?.filter(a => a.sex === 'F').length || 0;
  
  // Récupérer les gestations confirmées
  const { data: gestations, error: gestationsError } = await supabase
    .from('gestations')
    .select('id')
    .eq('status', 'confirmed');
  
  if (gestationsError) throw gestationsError;
  const pregnantEwes = gestations?.length || 0;
  
  // Récupérer les naissances récentes (30 derniers jours)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const { data: births, error: birthsError } = await supabase
    .from('births')
    .select('*')
    .gte('birth_date', thirtyDaysAgo.toISOString().split('T')[0])
    .order('birth_date', { ascending: false })
    .limit(5);
  
  if (birthsError) throw birthsError;
  
  // Récupérer les transactions financières
  const { data: transactions, error: transactionsError } = await supabase
    .from('transactions')
    .select('type, amount');
  
  if (transactionsError) throw transactionsError;
  
  const totalIncome = transactions
    ?.filter(t => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  
  const totalExpense = transactions
    ?.filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0) || 0;
  
  return {
    totalAnimals,
    activeRams,
    activeEwes,
    pregnantEwes,
    recentBirths: births || [],
    financialSummary: {
      income: totalIncome,
      expense: totalExpense,
      balance: totalIncome - totalExpense,
    },
  };
}
