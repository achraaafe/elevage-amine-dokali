import { supabase } from '../lib/supabase'
import { Weight, WeightInput } from '../types/weights'

export const weightsApi = {
  async getAll(): Promise<Weight[]> {
    const { data, error } = await supabase
      .from('weights')
      .select('*')
      .order('date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async getByAnimalId(animalId: string): Promise<Weight[]> {
    const { data, error } = await supabase
      .from('weights')
      .select('*')
      .eq('animal_id', animalId)
      .order('date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async setAnimalWeight(animalId: string, weight: number, date?: string, notes?: string): Promise<Weight> {
    const { data, error } = await supabase
      .rpc('set_animal_weight', {
        p_animal_id: animalId,
        p_weight: weight,
        p_date: date || new Date().toISOString().slice(0, 10),
        p_note: notes,
      })

    if (error) throw error
    return data
  },

  async updateEntry(id: string, weight: number, date: string, notes?: string): Promise<Weight> {
    const { data, error } = await supabase
      .rpc('update_weight_entry', {
        p_weight_id: id,
        p_weight: weight,
        p_date: date,
        p_note: notes,
      })

    if (error) throw error
    return data
  },

  async deleteEntry(id: string): Promise<void> {
    const { error } = await supabase
      .rpc('delete_weight_entry', {
        p_weight_id: id,
      })

    if (error) throw error
  },

  async create(input: WeightInput): Promise<Weight> {
    // Use setAnimalWeight RPC for new weight entries
    return this.setAnimalWeight(input.animal_id, input.weight, input.date, input.notes)
  },

  async update(id: string, input: Partial<WeightInput>): Promise<Weight> {
    if (input.weight !== undefined && input.date) {
      return this.updateEntry(id, input.weight, input.date, input.notes)
    }
    // Fallback to direct update if only notes changed
    const { data, error } = await supabase
      .from('weights')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    return this.deleteEntry(id)
  },
}
