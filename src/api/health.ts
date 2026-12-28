import { supabase } from '../lib/supabase'
import { Medication, MedicationInput, HealthTreatment, HealthTreatmentInput, HealthCampaign, HealthCampaignInput } from '../types/health'

export const medicationsApi = {
  async getAll(): Promise<Medication[]> {
    const { data, error } = await supabase
      .from('medications')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: MedicationInput): Promise<Medication> {
    const { data, error } = await supabase
      .from('medications')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<MedicationInput>): Promise<Medication> {
    const { data, error } = await supabase
      .from('medications')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('medications')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}

export const healthTreatmentsApi = {
  async getAll(): Promise<HealthTreatment[]> {
    const { data, error } = await supabase
      .from('health_treatments')
      .select('*')
      .order('administered_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async getByAnimalId(animalId: string): Promise<HealthTreatment[]> {
    const { data, error } = await supabase
      .from('health_treatments')
      .select('*')
      .eq('animal_id', animalId)
      .order('administered_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: HealthTreatmentInput): Promise<HealthTreatment> {
    // Auto-calculate withdrawal_end_date from withdrawal_days
    const dataToSave = { ...input }
    if (input.administered_date && input.withdrawal_days) {
      const administeredDate = new Date(input.administered_date)
      const withdrawalEndDate = new Date(administeredDate)
      withdrawalEndDate.setDate(withdrawalEndDate.getDate() + input.withdrawal_days)
      dataToSave.withdrawal_end_date = withdrawalEndDate.toISOString().slice(0, 10)
    }

    const { data, error } = await supabase
      .from('health_treatments')
      .insert(dataToSave)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<HealthTreatmentInput>): Promise<HealthTreatment> {
    // Auto-calculate withdrawal_end_date from withdrawal_days
    const dataToSave = { ...input }
    if (input.administered_date && input.withdrawal_days) {
      const administeredDate = new Date(input.administered_date)
      const withdrawalEndDate = new Date(administeredDate)
      withdrawalEndDate.setDate(withdrawalEndDate.getDate() + input.withdrawal_days)
      dataToSave.withdrawal_end_date = withdrawalEndDate.toISOString().slice(0, 10)
    }

    const { data, error } = await supabase
      .from('health_treatments')
      .update(dataToSave)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('health_treatments')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}

export const healthCampaignsApi = {
  async getAll(): Promise<HealthCampaign[]> {
    const { data, error } = await supabase
      .from('health_campaigns')
      .select('*')
      .order('date_administered', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: HealthCampaignInput): Promise<HealthCampaign> {
    const { data, error } = await supabase
      .from('health_campaigns')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<HealthCampaignInput>): Promise<HealthCampaign> {
    const { data, error } = await supabase
      .from('health_campaigns')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('health_campaigns')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
