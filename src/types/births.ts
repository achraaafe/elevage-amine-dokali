export interface Birth {
  id: string
  user_id: string
  ewe_id: string
  ram_id?: string
  father_id?: string
  gestation_id?: string
  birth_date: string
  total_lambs: number
  live_lambs: number
  stillborn_lambs: number
  number_of_lambs: number
  male_lambs: number
  female_lambs: number
  delivery_type?: string
  notes?: string
  created_at: string
  deleted_at?: string
}

export interface BirthInput {
  ewe_id: string
  ram_id?: string
  father_id?: string
  gestation_id?: string
  birth_date: string
  total_lambs?: number
  live_lambs?: number
  stillborn_lambs?: number
  number_of_lambs?: number
  male_lambs?: number
  female_lambs?: number
  delivery_type?: string
  notes?: string
}
