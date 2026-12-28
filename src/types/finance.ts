export type TransactionType = 'income' | 'expense'

export interface FeedInventory {
  id: string
  user_id: string
  name: string
  type?: string
  quantity: number
  unit: string
  cost_per_unit?: number
  supplier?: string
  purchase_date?: string
  expiry_date?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface FeedInventoryInput {
  name: string
  type?: string
  quantity: number
  unit: string
  cost_per_unit?: number
  supplier?: string
  purchase_date?: string
  expiry_date?: string
  notes?: string
}

export interface Transaction {
  id: string
  user_id: string
  type: TransactionType
  category: string
  amount: number
  description?: string
  transaction_date: string
  reference?: string
  animal_id?: string
  counterparty?: string
  payment_method?: string
  notes?: string
  source_table?: string
  source_id?: string
  is_auto?: boolean
  created_at: string
  updated_at: string
}

export interface TransactionInput {
  type: TransactionType
  category: string
  amount: number
  description?: string
  transaction_date?: string
  reference?: string
  animal_id?: string
  counterparty?: string
  payment_method?: string
  notes?: string
}
