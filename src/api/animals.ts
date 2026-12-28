import { supabase } from '../lib/supabase'
import { Animal, AnimalInput } from '../types/animals'

export const animalsApi = {
  async getAll(): Promise<Animal[]> {
    const { data, error } = await supabase
      .from('animals')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  async getById(id: string): Promise<Animal | null> {
    const { data, error } = await supabase
      .from('animals')
      .select('*')
      .eq('id', id)
      .single()

    if (error) throw error
    return data
  },

  async create(input: AnimalInput): Promise<Animal> {
    const { data, error } = await supabase
      .from('animals')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<AnimalInput>): Promise<Animal> {
    const { data, error } = await supabase
      .from('animals')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('animals')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
