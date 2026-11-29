/**
 * Service pour la gestion de la santé avec Supabase
 */

import { getSupabaseAuthClient } from './auth';

export interface Treatment {
  id: string;
  animalId: string;
  treatmentType: string;
  medicationName: string;
  dosage?: string;
  administeredDate: string;
  withdrawalDays?: number;
  vetName?: string;
  cost?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Campaign {
  id: string;
  name: string;
  dosage: string;
  dateAdministered: string;
  rappelDate?: string;
  withdrawalDays?: number;
  treatedAnimalIds: string[];
  notes?: string;
  created_at: string;
  updated_at: string;
}

export async function getTreatments(): Promise<{ success: boolean; data?: Treatment[]; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    const { data, error } = await supabase
      .from('health_treatments')
      .select('*')
      .eq('user_id', user.id)
      .order('administered_date', { ascending: false });
    
    if (error) throw error;
    
    // Convert snake_case to camelCase
    const convertedData = (data || []).map((t: any) => ({
      id: t.id,
      animalId: t.animal_id,
      treatmentType: t.treatment_type,
      medicationName: t.medication_name,
      dosage: t.dosage,
      administeredDate: t.administered_date,
      withdrawalDays: t.withdrawal_days,
      vetName: t.vet_name,
      cost: t.cost,
      notes: t.notes,
      created_at: t.created_at,
      updated_at: t.updated_at,
    }));
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createTreatment(treatment: Omit<Treatment, 'id' | 'created_at' | 'updated_at'>): Promise<{ success: boolean; data?: Treatment; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    // Convert camelCase to snake_case
    const dbData = {
      animal_id: treatment.animalId,
      treatment_type: treatment.treatmentType,
      medication_name: treatment.medicationName,
      dosage: treatment.dosage,
      administered_date: treatment.administeredDate,
      withdrawal_days: treatment.withdrawalDays,
      vet_name: treatment.vetName,
      cost: treatment.cost,
      notes: treatment.notes,
      user_id: user.id,
    };
    
    const { data, error } = await supabase
      .from('health_treatments')
      .insert(dbData)
      .select()
      .single();
    
    if (error) throw error;
    
    // Convert back to camelCase
    const convertedData = {
      id: data.id,
      animalId: data.animal_id,
      treatmentType: data.treatment_type,
      medicationName: data.medication_name,
      dosage: data.dosage,
      administeredDate: data.administered_date,
      withdrawalDays: data.withdrawal_days,
      vetName: data.vet_name,
      cost: data.cost,
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateTreatment(id: string, treatment: Partial<Treatment>): Promise<{ success: boolean; data?: Treatment; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    
    // Convert camelCase to snake_case
    const dbData: any = {};
    if (treatment.animalId !== undefined) dbData.animal_id = treatment.animalId;
    if (treatment.treatmentType !== undefined) dbData.treatment_type = treatment.treatmentType;
    if (treatment.medicationName !== undefined) dbData.medication_name = treatment.medicationName;
    if (treatment.dosage !== undefined) dbData.dosage = treatment.dosage;
    if (treatment.administeredDate !== undefined) dbData.administered_date = treatment.administeredDate;
    if (treatment.withdrawalDays !== undefined) dbData.withdrawal_days = treatment.withdrawalDays;
    if (treatment.vetName !== undefined) dbData.vet_name = treatment.vetName;
    if (treatment.cost !== undefined) dbData.cost = treatment.cost;
    if (treatment.notes !== undefined) dbData.notes = treatment.notes;
    
    const { data, error } = await supabase
      .from('health_treatments')
      .update(dbData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    // Convert back to camelCase
    const convertedData = {
      id: data.id,
      animalId: data.animal_id,
      treatmentType: data.treatment_type,
      medicationName: data.medication_name,
      dosage: data.dosage,
      administeredDate: data.administered_date,
      withdrawalDays: data.withdrawal_days,
      vetName: data.vet_name,
      cost: data.cost,
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteTreatment(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { error } = await supabase
      .from('health_treatments')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function getCampaigns(): Promise<{ success: boolean; data?: Campaign[]; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    const { data, error } = await supabase
      .from('health_campaigns')
      .select('*')
      .eq('user_id', user.id)
      .order('date_administered', { ascending: false });
    
    if (error) throw error;
    
    // Convert snake_case to camelCase
    const convertedData = (data || []).map((c: any) => ({
      id: c.id,
      name: c.name,
      dosage: c.dosage,
      dateAdministered: c.date_administered,
      rappelDate: c.rappel_date,
      withdrawalDays: c.withdrawal_days,
      treatedAnimalIds: c.treated_animal_ids || [],
      notes: c.notes,
      created_at: c.created_at,
      updated_at: c.updated_at,
    }));
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createCampaign(campaign: Omit<Campaign, 'id' | 'created_at' | 'updated_at'>): Promise<{ success: boolean; data?: Campaign; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    // Convert camelCase to snake_case
    const dbData = {
      name: campaign.name,
      dosage: campaign.dosage,
      date_administered: campaign.dateAdministered,
      rappel_date: campaign.rappelDate,
      withdrawal_days: campaign.withdrawalDays,
      treated_animal_ids: campaign.treatedAnimalIds,
      notes: campaign.notes,
      user_id: user.id,
    };
    
    const { data, error } = await supabase
      .from('health_campaigns')
      .insert(dbData)
      .select()
      .single();
    
    if (error) throw error;
    
    // Convert back to camelCase
    const convertedData = {
      id: data.id,
      name: data.name,
      dosage: data.dosage,
      dateAdministered: data.date_administered,
      rappelDate: data.rappel_date,
      withdrawalDays: data.withdrawal_days,
      treatedAnimalIds: data.treated_animal_ids || [],
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateCampaign(id: string, campaign: Partial<Campaign>): Promise<{ success: boolean; data?: Campaign; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    
    // Convert camelCase to snake_case
    const dbData: any = {};
    if (campaign.name !== undefined) dbData.name = campaign.name;
    if (campaign.dosage !== undefined) dbData.dosage = campaign.dosage;
    if (campaign.dateAdministered !== undefined) dbData.date_administered = campaign.dateAdministered;
    if (campaign.rappelDate !== undefined) dbData.rappel_date = campaign.rappelDate;
    if (campaign.withdrawalDays !== undefined) dbData.withdrawal_days = campaign.withdrawalDays;
    if (campaign.treatedAnimalIds !== undefined) dbData.treated_animal_ids = campaign.treatedAnimalIds;
    if (campaign.notes !== undefined) dbData.notes = campaign.notes;
    
    const { data, error } = await supabase
      .from('health_campaigns')
      .update(dbData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    // Convert back to camelCase
    const convertedData = {
      id: data.id,
      name: data.name,
      dosage: data.dosage,
      dateAdministered: data.date_administered,
      rappelDate: data.rappel_date,
      withdrawalDays: data.withdrawal_days,
      treatedAnimalIds: data.treated_animal_ids || [],
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteCampaign(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { error } = await supabase
      .from('health_campaigns')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
