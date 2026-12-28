export interface Medication {
  id: string
  user_id: string
  name: string
  batch_number?: string
  expiry_date?: string
  quantity?: number
  unit?: string
  reorder_level?: number
  cost_per_unit?: number
  created_at: string
  updated_at: string
}

export interface MedicationInput {
  name: string
  batch_number?: string
  expiry_date?: string
  quantity?: number
  unit?: string
  reorder_level?: number
  cost_per_unit?: number
}

export interface HealthTreatment {
  id: string
  user_id: string
  animal_id: string
  treatment_type: string
  medication_name?: string
  dosage?: string
  administered_date: string
  withdrawal_days?: number
  withdrawal_end_date?: string
  vet_name?: string
  cost?: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface HealthTreatmentInput {
  animal_id: string
  treatment_type: string
  medication_name?: string
  dosage?: string
  administered_date?: string
  withdrawal_days?: number
  withdrawal_end_date?: string
  vet_name?: string
  cost?: number
  notes?: string
}

export interface HealthCampaign {
  id: string
  user_id: string
  name: string
  dosage?: string
  date_administered: string
  rappel_date?: string
  withdrawal_days?: number
  treated_animal_ids?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface HealthCampaignInput {
  name: string
  dosage?: string
  date_administered?: string
  rappel_date?: string
  withdrawal_days?: number
  treated_animal_ids?: string
  notes?: string
}
