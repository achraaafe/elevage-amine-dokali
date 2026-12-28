export type MovementType = 'in' | 'out'

export interface FeedInventory {
  id: string
  user_id: string
  name: string
  type?: string
  quantity: number
  quantity_kg?: number
  unit?: string
  supplier?: string
  purchase_date?: string
  cost_per_unit?: number
  expiry_date?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface FeedInventoryInput {
  name: string
  type?: string
  quantity: number
  unit?: string
  supplier?: string
  purchase_date?: string
  cost_per_unit?: number
  expiry_date?: string
  notes?: string
}

export interface StockMovement {
  id: string
  user_id: string
  feed_id: string
  type: MovementType
  quantity: number
  cost_per_kg?: number
  total_cost?: number
  date: string
  notes?: string
  created_at: string
  updated_at: string
  deleted_at?: string
}

export interface StockMovementInput {
  feed_id: string
  type: MovementType
  quantity: number
  cost_per_kg?: number
  date?: string
  notes?: string
}
