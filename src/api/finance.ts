import { supabase } from '../lib/supabase'
import { FeedInventory, FeedInventoryInput, Transaction, TransactionInput } from '../types/finance'

export const feedInventoryApi = {
  async getAll(): Promise<FeedInventory[]> {
    const { data, error } = await supabase
      .from('feed_inventory')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: FeedInventoryInput): Promise<FeedInventory> {
    const { data, error } = await supabase
      .from('feed_inventory')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<FeedInventoryInput>): Promise<FeedInventory> {
    const { data, error } = await supabase
      .from('feed_inventory')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('feed_inventory')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}

export const transactionsApi = {
  async getAll(): Promise<Transaction[]> {
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('transaction_date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: TransactionInput): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .insert(input)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async update(id: string, input: Partial<TransactionInput>): Promise<Transaction> {
    const { data, error } = await supabase
      .from('transactions')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('transactions')
      .delete()
      .eq('id', id)

    if (error) throw error
  },
}
