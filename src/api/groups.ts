import { supabase } from '../lib/supabase'
import { AnimalGroup, AnimalGroupInput } from '../types/groups'

export const groupsApi = {
  async getAll(): Promise<AnimalGroup[]> {
    const { data, error } = await supabase
      .from('animal_groups')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: AnimalGroupInput): Promise<AnimalGroup> {
    const { data, error } = await supabase
      .from('animal_groups')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<AnimalGroupInput>): Promise<AnimalGroup> {
    const { data, error } = await supabase
      .from('animal_groups')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('animal_groups')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
