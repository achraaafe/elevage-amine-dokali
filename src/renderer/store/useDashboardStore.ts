import { create } from 'zustand';
import { animalRepository, transactionRepository } from '../../repository/repository';
import { Animal, Transaction } from '../../shared/types';

interface DashboardStats {
  totalAnimals: number;
  activeRams: number;
  activeEwes: number;
  pregnantEwes: number;
  recentBirths: any[];
  financialSummary: {
    income: number;
    expense: number;
    balance: number;
  };
}

interface DashboardStore {
  stats: DashboardStats;
  setStats: (stats: DashboardStats) => void;
  refreshStats: () => Promise<void>;
}

const defaultStats: DashboardStats = {
  totalAnimals: 0,
  activeRams: 0,
  activeEwes: 0,
  pregnantEwes: 0,
  recentBirths: [],
  financialSummary: { income: 0, expense: 0, balance: 0 },
};

export { defaultStats };

export const useDashboardStore = create<DashboardStore>((set, get) => ({
  stats: defaultStats,
  setStats: (stats) => set({ stats }),
  refreshStats: async () => {
    try {
      const animals = await animalRepository.getAll() as Animal[];
      const transactions = await transactionRepository.getAll() as Transaction[];
      
      const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      const expense = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
      
      set({ 
        stats: {
          totalAnimals: animals.length,
          activeRams: animals.filter(a => a.sex === 'M' && a.status === 'active').length,
          activeEwes: animals.filter(a => a.sex === 'F' && a.status === 'active').length,
          pregnantEwes: 0, // TODO: calculer depuis gestations
          recentBirths: [],
          financialSummary: { income, expense, balance: income - expense }
        }
      });
    } catch (e) {
      console.error('Failed to refresh stats', e);
    }
  },
}));
