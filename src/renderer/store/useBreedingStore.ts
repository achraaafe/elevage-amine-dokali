import { create } from 'zustand';
import { breedingRepository, gestationRepository, birthRepository } from '../../repository/repository';
import { Breeding, Gestation, Birth } from '../../shared/types';

interface BreedingStore {
  breedings: Breeding[];
  gestations: Gestation[];
  births: Birth[];
  loading: boolean;
  error: string | null;
  
  fetchBreedings: () => Promise<void>;
  fetchGestations: () => Promise<void>;
  fetchBirths: () => Promise<void>;
  addBreeding: (breeding: Omit<Breeding, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  addGestation: (gestation: Omit<Gestation, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  addBirth: (birth: Omit<Birth, 'id' | 'userId' | 'createdAt'>) => Promise<boolean>;
}

export const useBreedingStore = create<BreedingStore>((set, get) => ({
  breedings: [],
  gestations: [],
  births: [],
  loading: false,
  error: null,

  fetchBreedings: async () => {
    set({ loading: true, error: null });
    try {
      const breedings = await breedingRepository.getAll() as Breeding[];
      set({ breedings, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les saillies: ${error.message}`, loading: false });
      console.error('fetchBreedings error:', error);
    }
  },

  fetchGestations: async () => {
    set({ loading: true, error: null });
    try {
      const gestations = await gestationRepository.getAll() as Gestation[];
      set({ gestations, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les gestations: ${error.message}`, loading: false });
      console.error('fetchGestations error:', error);
    }
  },

  fetchBirths: async () => {
    set({ loading: true, error: null });
    try {
      const births = await birthRepository.getAll() as Birth[];
      set({ births, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les mises bas: ${error.message}`, loading: false });
      console.error('fetchBirths error:', error);
    }
  },

  addBreeding: async (breeding) => {
    set({ loading: true, error: null });
    try {
      const created = await breedingRepository.create(breeding) as Breeding;
      set((state) => ({ 
        breedings: [created, ...state.breedings],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer la saillie: ${error.message}`, loading: false });
      console.error('addBreeding error:', error);
      return false;
    }
  },

  addGestation: async (gestation) => {
    set({ loading: true, error: null });
    try {
      const created = await gestationRepository.create(gestation) as Gestation;
      set((state) => ({ 
        gestations: [created, ...state.gestations],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer la gestation: ${error.message}`, loading: false });
      console.error('addGestation error:', error);
      return false;
    }
  },

  addBirth: async (birth) => {
    set({ loading: true, error: null });
    try {
      const created = await birthRepository.create(birth) as Birth;
      set((state) => ({ 
        births: [created, ...state.births],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer la mise bas: ${error.message}`, loading: false });
      console.error('addBirth error:', error);
      return false;
    }
  },
}));
