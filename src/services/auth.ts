/**
 * Service d'authentification Supabase
 * Gère login, signup, logout, et session
 */

import { createClient, SupabaseClient, User } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Key:', supabaseAnonKey ? 'Present' : 'Missing');

let supabaseClient: SupabaseClient | null = null;

export function getSupabaseAuthClient(): SupabaseClient {
  if (!supabaseClient) {
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new Error('Variables d\'environnement Supabase manquantes');
    }
    supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return supabaseClient;
}

export interface AuthState {
  user: User | null;
  session: any | null;
  loading: boolean;
}

export async function signIn(email: string, password: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    
    if (error) throw error;
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Erreur de connexion' };
  }
}

export async function signUp(email: string, password: string, fullName?: string): Promise<{ success: boolean; error?: string }> {
  try {
    const supabase = getSupabaseAuthClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName || '',
        },
      },
    });
    
    if (error) throw error;
    
    return { success: true };
  } catch (error: any) {
    return { success: false, error: error.message || 'Erreur d\'inscription' };
  }
}

export async function signOut(): Promise<void> {
  const supabase = getSupabaseAuthClient();
  await supabase.auth.signOut();
}

export async function getCurrentSession(): Promise<{ user: User | null; session: any | null }> {
  const supabase = getSupabaseAuthClient();
  const { data: { session } } = await supabase.auth.getSession();
  const user = session?.user || null;
  return { user, session };
}

export async function getCurrentUser(): Promise<User | null> {
  const supabase = getSupabaseAuthClient();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export function onAuthStateChange(callback: (event: string, session: any) => void) {
  const supabase = getSupabaseAuthClient();
  return supabase.auth.onAuthStateChange(callback);
}
