export type SaleStatus = 'reserved' | 'sold' | 'cancelled'

export interface Customer {
  id: string
  user_id: string
  name: string
  phone?: string
  address?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface CustomerInput {
  name: string
  phone?: string
  address?: string
  notes?: string
}

export interface Sale {
  id: string
  user_id: string
  customer_id?: string
  animal_id?: string
  price: number
  sale_date: string
  status: SaleStatus
  season_year?: number
  delivery_date?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface SaleInput {
  customer_id?: string
  animal_id?: string
  price: number
  sale_date?: string
  status?: SaleStatus
  season_year?: number
  delivery_date?: string
  notes?: string
}

export interface Payment {
  id: string
  user_id: string
  sale_id?: string
  customer_id?: string
  amount: number
  payment_date: string
  payment_method?: string
  notes?: string
  kind?: 'advance' | 'payment'
  created_at: string
  updated_at: string
}

export interface PaymentInput {
  sale_id?: string
  customer_id?: string
  amount: number
  payment_date?: string
  payment_method?: string
  notes?: string
  kind?: 'advance' | 'payment'
}

export interface EidSettings {
  id: string
  user_id: string
  target_animals?: number
  target_revenue?: number
  eid_date?: string
  notes?: string
  created_at: string
  updated_at: string
}

export interface EidSettingsInput {
  target_animals?: number
  target_revenue?: number
  eid_date?: string
  notes?: string
}
