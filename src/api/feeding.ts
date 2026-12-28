import { supabase } from '../lib/supabase'
import { FeedInventory, FeedInventoryInput, StockMovement, StockMovementInput } from '../types/feeding'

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

export const stockMovementsApi = {
  async getAll(): Promise<StockMovement[]> {
    const { data, error } = await supabase
      .from('stock_movements')
      .select('*')
      .order('date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async getByFeedId(feedId: string): Promise<StockMovement[]> {
    const { data, error } = await supabase
      .from('stock_movements')
      .select('*')
      .eq('feed_id', feedId)
      .order('date', { ascending: false })

    if (error) throw error
    return data || []
  },

  async create(input: StockMovementInput): Promise<StockMovement> {
    const { data, error } = await supabase
      .from('stock_movements')
      .insert(input)
      .select()
      .single()

    if (error) throw error

    // Stock sync is now handled by database trigger
    return data
  },

  async update(id: string, input: Partial<StockMovementInput>): Promise<StockMovement> {
    const { data, error } = await supabase
      .from('stock_movements')
      .update(input)
      .eq('id', id)
      .select()
      .single()

    if (error) throw error
    // Stock sync is now handled by database trigger
    return data
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('stock_movements')
      .delete()
      .eq('id', id)

    if (error) throw error
    // Stock sync is now handled by database trigger
  },
}
