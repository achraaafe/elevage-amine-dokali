export type BreedingType = 'natural' | 'artificial'

export interface Breeding {
  id: string
  user_id: string
  ram_id: string
  ewe_id: string
  breeding_date: string
  type: BreedingType
  notes?: string
  created_at: string
  updated_at: string
}

export interface BreedingInput {
  ram_id: string
  ewe_id: string
  breeding_date?: string
  type?: BreedingType
  notes?: string
}
