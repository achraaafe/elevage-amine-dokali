import { supabase } from '../lib/supabase'
import { Gestation, GestationInput } from '../types/gestations'

export const gestationsApi = {
  async getAll(): Promise<Gestation[]> {
    const { data, error } = await supabase
      .from('gestations')
      .select('*')
      .order('expected_due_date', { ascending: true })

    if (error) throw error
    return data || []
  },

  async create(input: GestationInput): Promise<Gestation> {
    const { data, error } = await supabase
      .from('gestations')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<GestationInput>): Promise<Gestation> {
    const { data, error } = await supabase
      .from('gestations')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('gestations')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
