/**
 * Service pour la gestion des animaux avec Supabase
 */

import { getSupabaseAuthClient } from './auth';

export interface Animal {
  id: string;
  tag_number: string;
  visual_id?: string;
  name?: string;
  breed: string;
  sex: string;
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

export async function getAnimals(): Promise<{ success: boolean; data?: Animal[]; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    const { data, error } = await supabase
      .from('animals')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Supabase error:', error);
      throw error;
    }
    
    // Convert snake_case to camelCase
    const convertedData = (data || []).map((a: any) => ({
      id: a.id,
      tag_number: a.tag_number,
      visual_id: a.visual_id,
      name: a.name,
      breed: a.breed,
      sex: a.sex,
      birth_date: a.birth_date,
      acquisition_type: a.acquisition_type,
      purchase_price: a.purchase_price,
      purchase_date: a.purchase_date,
      souk_name: a.souk_name,
      seller_name: a.seller_name,
      status: a.status,
      mother_id: a.mother_id,
      father_id: a.father_id,
      group_id: a.group_id,
      current_weight: a.current_weight,
      photo_url: a.photo_url,
      notes: a.notes,
      created_at: a.created_at,
      updated_at: a.updated_at,
    }));
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    console.error('getAnimals error:', error);
    return { success: false, error: error.message };
  }
}

export async function createAnimal(animal: Omit<Animal, 'id' | 'created_at' | 'updated_at'>): Promise<{ success: boolean; data?: Animal; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    const { data, error } = await supabase
      .from('animals')
      .insert({ ...animal, user_id: user.id })
      .select()
      .single();
    
    if (error) throw error;
    
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateAnimal(id: string, animal: Partial<Animal>): Promise<{ success: boolean; data?: Animal; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data, error } = await supabase
      .from('animals')
      .update(animal)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    return { success: true, data };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteAnimal(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { error } = await supabase
      .from('animals')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
