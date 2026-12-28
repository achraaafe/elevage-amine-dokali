export interface Weight {
  id: string
  user_id: string
  animal_id: string
  weight: number
  previous_weight?: number
  date: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface WeightInput {
  animal_id: string
  weight: number
  date?: string
  notes?: string
}
