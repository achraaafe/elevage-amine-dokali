export type AnimalSex = 'M' | 'F'
export type AnimalSource = 'born_on_farm' | 'purchased'
export type AnimalStatus = 'active' | 'sold' | 'dead' | 'sick' | 'transferred'

export interface Animal {
  id: string
  user_id: string
  tag_number: string
  name?: string
  breed: string
  sex: AnimalSex
  birth_date?: string
  source?: AnimalSource
  initial_weight?: number
  notes?: string
  status: AnimalStatus
  mother_id?: string
  father_id?: string
  group_id?: string
  current_weight?: number
  photo_url?: string
  purchase_price?: number
  purchase_date?: string
  souk_name?: string
  seller_name?: string
  created_at: string
  updated_at: string
}

export interface AnimalInput {
  tag_number: string
  name?: string
  breed?: string
  sex: AnimalSex
  birth_date?: string
  source?: AnimalSource
  initial_weight?: number
  notes?: string
  status?: AnimalStatus
  mother_id?: string
  father_id?: string
  group_id?: string
  current_weight?: number
  photo_url?: string
  purchase_price?: number
  purchase_date?: string
  souk_name?: string
  seller_name?: string
}
