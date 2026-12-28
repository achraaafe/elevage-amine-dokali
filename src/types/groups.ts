export type GroupType = 'barn' | 'pasture' | 'pen'

export interface AnimalGroup {
  id: string
  user_id: string
  name: string
  type?: GroupType
  capacity?: number
  notes?: string
  created_at: string
  updated_at: string
}

export interface AnimalGroupInput {
  name: string
  type?: GroupType
  capacity?: number
  notes?: string
}
