/**
 * Service pour la gestion financière avec Supabase
 */

import { getSupabaseAuthClient } from './auth';

export interface Transaction {
  id: string;
  type: 'income' | 'expense';
  amount: number;
  category: string;
  date: string;
  animalId?: string;
  counterpartyName?: string;
  paymentMethod?: string;
  reference?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export async function getTransactions(): Promise<{ success: boolean; data?: Transaction[]; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .eq('user_id', user.id)
      .order('date', { ascending: false });
    
    if (error) throw error;
    
    // Convert snake_case to camelCase
    const convertedData = (data || []).map((t: any) => ({
      id: t.id,
      type: t.type,
      amount: t.amount,
      category: t.category,
      date: t.date,
      animalId: t.animal_id,
      counterpartyName: t.counterparty_name,
      paymentMethod: t.payment_method,
      reference: t.reference,
      notes: t.notes,
      created_at: t.created_at,
      updated_at: t.updated_at,
    }));
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function createTransaction(transaction: Omit<Transaction, 'id' | 'created_at' | 'updated_at'>): Promise<{ success: boolean; data?: Transaction; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      return { success: false, error: 'Utilisateur non authentifié' };
    }
    
    // Convert camelCase to snake_case
    const dbData = {
      type: transaction.type,
      amount: transaction.amount,
      category: transaction.category,
      date: transaction.date,
      animal_id: transaction.animalId,
      counterparty_name: transaction.counterpartyName,
      payment_method: transaction.paymentMethod,
      reference: transaction.reference,
      notes: transaction.notes,
      user_id: user.id,
    };
    
    const { data, error } = await supabase
      .from('transactions')
      .insert(dbData)
      .select()
      .single();
    
    if (error) throw error;
    
    // Convert back to camelCase
    const convertedData = {
      id: data.id,
      type: data.type,
      amount: data.amount,
      category: data.category,
      date: data.date,
      animalId: data.animal_id,
      counterpartyName: data.counterparty_name,
      paymentMethod: data.payment_method,
      reference: data.reference,
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function updateTransaction(id: string, transaction: Partial<Transaction>): Promise<{ success: boolean; data?: Transaction; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    
    // Convert camelCase to snake_case
    const dbData: any = {};
    if (transaction.type !== undefined) dbData.type = transaction.type;
    if (transaction.amount !== undefined) dbData.amount = transaction.amount;
    if (transaction.category !== undefined) dbData.category = transaction.category;
    if (transaction.date !== undefined) dbData.date = transaction.date;
    if (transaction.animalId !== undefined) dbData.animal_id = transaction.animalId;
    if (transaction.counterpartyName !== undefined) dbData.counterparty_name = transaction.counterpartyName;
    if (transaction.paymentMethod !== undefined) dbData.payment_method = transaction.paymentMethod;
    if (transaction.reference !== undefined) dbData.reference = transaction.reference;
    if (transaction.notes !== undefined) dbData.notes = transaction.notes;
    
    const { data, error } = await supabase
      .from('transactions')
      .update(dbData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) throw error;
    
    // Convert back to camelCase
    const convertedData = {
      id: data.id,
      type: data.type,
      amount: data.amount,
      category: data.category,
      date: data.date,
      animalId: data.animal_id,
      counterpartyName: data.counterparty_name,
      paymentMethod: data.payment_method,
      reference: data.reference,
      notes: data.notes,
      created_at: data.created_at,
      updated_at: data.updated_at,
    };
    
    return { success: true, data: convertedData };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export async function deleteTransaction(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id);
    
    if (error) throw error;
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
