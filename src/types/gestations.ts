export type GestationStatus = 'active' | 'confirmed' | 'completed' | 'lost' | 'aborted' | 'born'

export interface Gestation {
  id: string
  user_id: string
  ewe_id: string
  breeding_id?: string
  confirmation_date?: string
  expected_due_date?: string
  status: GestationStatus
  birth_id?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface GestationInput {
  ewe_id: string
  breeding_id?: string
  confirmation_date?: string
  expected_due_date?: string
  status?: GestationStatus
  notes?: string
}
