import { supabase } from '../lib/supabase'
import { Birth, BirthInput } from '../types/births'

export const birthsApi = {
  async getAll(): Promise<Birth[]> {
    const { data, error } = await supabase
      .from('births')
      .select('*')
      .order('birth_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async registerBirth(
    eweId: string,
    ramId?: string,
    gestationId?: string,
    birthDate?: string,
    maleLambs?: number,
    femaleLambs?: number,
    stillbornLambs?: number,
    deliveryType?: string,
    notes?: string,
    registerLambsAsAnimimals?: boolean,
    lambsData?: any[]
  ): Promise<Birth> {
    const { data, error } = await supabase
      .rpc('register_birth', {
        p_ewe_id: eweId,
        p_ram_id: ramId,
        p_gestation_id: gestationId,
        p_birth_date: birthDate || new Date().toISOString().slice(0, 10),
        p_male_lambs: maleLambs || 0,
        p_female_lambs: femaleLambs || 0,
        p_stillborn_lambs: stillbornLambs || 0,
        p_delivery_type: deliveryType,
        p_notes: notes,
        p_register_lambs_as_animals: registerLambsAsAnimimals || false,
        p_lambs_data: lambsData || [],
      })

    if (error) throw error
    return data
  },

  async create(input: BirthInput): Promise<Birth> {
    // Use registerBirth RPC for new births
    return this.registerBirth(
      input.ewe_id,
      input.ram_id || input.father_id,
      input.gestation_id,
      input.birth_date,
      input.male_lambs,
      input.female_lambs,
      input.stillborn_lambs,
      input.delivery_type,
      input.notes
    )
  },

  async update(id: string, input: Partial<BirthInput>): Promise<Birth> {
    const { data, error } = await supabase
      .from('births')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('births')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
