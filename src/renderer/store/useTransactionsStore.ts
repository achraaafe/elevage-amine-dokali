import { create } from 'zustand';
import { transactionRepository } from '../../repository/repository';
import { Transaction } from '../../shared/types';

interface TransactionsStore {
  transactions: Transaction[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchTransactions: () => Promise<void>;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  updateTransactionData: (id: string, transaction: Partial<Transaction>) => Promise<boolean>;
  removeTransaction: (id: string) => Promise<boolean>;
  
  // Getters
  getIncomeTotal: () => number;
  getExpenseTotal: () => number;
  getBalance: () => number;
  getTransactionsByType: (type: 'income' | 'expense') => Transaction[];
  getTransactionsByCategory: (category: string) => Transaction[];
}

export const useTransactionsStore = create<TransactionsStore>((set, get) => ({
  transactions: [],
  loading: false,
  error: null,

  fetchTransactions: async () => {
    set({ loading: true, error: null });
    try {
      const transactions = await transactionRepository.getAll() as Transaction[];
      set({ transactions, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les transactions: ${error.message}`, loading: false });
      console.error('fetchTransactions error:', error);
    }
  },

  addTransaction: async (transaction) => {
    set({ loading: true, error: null });
    try {
      const created = await transactionRepository.create(transaction) as Transaction;
      set((state) => ({ 
        transactions: [created, ...state.transactions],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer la transaction: ${error.message}`, loading: false });
      console.error('addTransaction error:', error);
      return false;
    }
  },

  updateTransactionData: async (id, transaction) => {
    set({ loading: true, error: null });
    try {
      const updated = await transactionRepository.update(id, transaction) as Transaction;
      set((state) => ({
        transactions: state.transactions.map((t) => t.id === id ? updated : t),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de modifier la transaction: ${error.message}`, loading: false });
      console.error('updateTransactionData error:', error);
      return false;
    }
  },

  removeTransaction: async (id) => {
    set({ loading: true, error: null });
    try {
      await transactionRepository.remove(id);
      set((state) => ({
        transactions: state.transactions.filter((t) => t.id !== id),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de supprimer la transaction: ${error.message}`, loading: false });
      console.error('removeTransaction error:', error);
      return false;
    }
  },

  getIncomeTotal: () => {
    return get().transactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  getExpenseTotal: () => {
    return get().transactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  },

  getBalance: () => {
    return get().getIncomeTotal() - get().getExpenseTotal();
  },

  getTransactionsByType: (type) => {
    return get().transactions.filter((t) => t.type === type);
  },

  getTransactionsByCategory: (category) => {
    return get().transactions.filter((t) => t.category === category);
  },
}));
