import { create } from 'zustand';
import { feedInventoryRepository, stockMovementRepository } from '../../repository/repository';
import { FeedInventory, StockMovement } from '../../shared/types';

export type { FeedInventory, StockMovement };

interface StockStore {
  items: FeedInventory[];
  movements: StockMovement[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchStock: () => Promise<void>;
  addStockItem: (item: Omit<FeedInventory, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  updateStockItem: (id: string, item: Partial<FeedInventory>) => Promise<boolean>;
  deleteStockItem: (id: string) => Promise<boolean>;
  recordMovement: (movement: Omit<StockMovement, 'id' | 'userId' | 'createdAt'>) => Promise<boolean>;
  
  // Getters
  getLowStockItems: () => FeedInventory[];
  getItemById: (id: string) => FeedInventory | undefined;
}

export const useStockStore = create<StockStore>((set, get) => ({
  items: [],
  movements: [],
  loading: false,
  error: null,

  fetchStock: async () => {
    set({ loading: true, error: null });
    try {
      const items = await feedInventoryRepository.getAll() as FeedInventory[];
      const movements = await stockMovementRepository.getAll() as StockMovement[];
      set({ items, movements, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger le stock: ${error.message}`, loading: false });
      console.error('fetchStock error:', error);
    }
  },

  addStockItem: async (item) => {
    set({ loading: true, error: null });
    try {
      const created = await feedInventoryRepository.create(item) as FeedInventory;
      set((state) => ({ 
        items: [created, ...state.items],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer l'aliment: ${error.message}`, loading: false });
      console.error('addStockItem error:', error);
      return false;
    }
  },

  updateStockItem: async (id, item) => {
    set({ loading: true, error: null });
    try {
      const updated = await feedInventoryRepository.update(id, item) as FeedInventory;
      set((state) => ({
        items: state.items.map((i) => i.id === id ? updated : i),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de modifier l'aliment: ${error.message}`, loading: false });
      console.error('updateStockItem error:', error);
      return false;
    }
  },

  deleteStockItem: async (id) => {
    set({ loading: true, error: null });
    try {
      await feedInventoryRepository.remove(id);
      set((state) => ({
        items: state.items.filter((i) => i.id !== id),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de supprimer l'aliment: ${error.message}`, loading: false });
      console.error('deleteStockItem error:', error);
      return false;
    }
  },

  recordMovement: async (movement) => {
    try {
      const created = await stockMovementRepository.create(movement) as StockMovement;
      set((state) => ({
        movements: [created, ...state.movements]
      }));
      return true;
    } catch (error: any) {
      console.error('recordMovement error:', error);
      return false;
    }
  },

  getLowStockItems: () => {
    return get().items.filter((item) => item.quantityKg <= item.minThresholdKg);
  },

  getItemById: (id) => {
    return get().items.find((i) => i.id === id);
  },
}));
