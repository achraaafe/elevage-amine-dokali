import { supabase } from '../lib/supabase'
import { Breeding, BreedingInput } from '../types/breeding'

export const breedingsApi = {
  async getAll(): Promise<Breeding[]> {
    const { data, error } = await supabase
      .from('breedings')
      .select('*')
      .order('breeding_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: BreedingInput): Promise<Breeding> {
    const { data, error } = await supabase
      .from('breedings')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<BreedingInput>): Promise<Breeding> {
    const { data, error } = await supabase
      .from('breedings')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('breedings')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
