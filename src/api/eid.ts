import { supabase } from '../lib/supabase'
import { Customer, CustomerInput, Sale, SaleInput, Payment, PaymentInput, EidSettings, EidSettingsInput } from '../types/eid'

export const customersApi = {
  async getAll(): Promise<Customer[]> {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: CustomerInput): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<CustomerInput>): Promise<Customer> {
    const { data, error } = await supabase
      .from('customers')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('customers')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}

export const salesApi = {
  async getAll(): Promise<Sale[]> {
    const { data, error } = await supabase
      .from('sales')
      .select('*')
      .order('sale_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: SaleInput): Promise<Sale> {
    const { data, error } = await supabase
      .from('sales')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<SaleInput>): Promise<Sale> {
    const { data, error } = await supabase
      .from('sales')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('sales')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}

export const paymentsApi = {
  async getAll(): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .order('payment_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async getBySaleId(saleId: string): Promise<Payment[]> {
    const { data, error } = await supabase
      .from('payments')
      .select('*')
      .eq('sale_id', saleId)
      .order('payment_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: PaymentInput): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<PaymentInput>): Promise<Payment> {
    const { data, error } = await supabase
      .from('payments')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('payments')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}

export const eidSettingsApi = {
  async get(): Promise<EidSettings | null> {
    const { data, error } = await supabase
      .from('eid_settings')
      .select('*')
      .single()

    if (error) {
      if (error.code === 'PGRST116') return null // No rows returned
      throw error
    }
    return data
  },

  async create(input: EidSettingsInput): Promise<EidSettings> {
    const { data, error } = await supabase
      .from('eid_settings')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(input: Partial<EidSettingsInput>): Promise<EidSettings> {
    const { data, error } = await supabase
      .from('eid_settings')
      .update(input)
      .select()
      .single()

    if (error) throw error
    return data
  },
}
