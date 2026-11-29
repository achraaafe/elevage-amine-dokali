import { create } from 'zustand';
import { weightRepository, animalRepository } from '../../repository/repository';
import { Weight, Animal } from '../../shared/types';

interface WeightsStore {
  weights: Weight[];
  loading: boolean;
  error: string | null;
  
  fetchWeights: (animalId?: string) => Promise<void>;
  addWeight: (weight: Omit<Weight, 'id' | 'userId' | 'createdAt'>) => Promise<boolean>;
  removeWeight: (id: string) => Promise<boolean>;
}

export const useWeightsStore = create<WeightsStore>((set, get) => ({
  weights: [],
  loading: false,
  error: null,

  fetchWeights: async (animalId?: string) => {
    set({ loading: true, error: null });
    try {
      let weights;
      if (animalId) {
        weights = await weightRepository.where({ animalId }) as Weight[];
      } else {
        weights = await weightRepository.getAll() as Weight[];
      }
      set({ weights, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les pesées: ${error.message}`, loading: false });
      console.error('fetchWeights error:', error);
    }
  },

  addWeight: async (weight) => {
    set({ loading: true, error: null });
    try {
      const created = await weightRepository.create(weight) as Weight;
      
      // Mettre à jour le poids actuel de l'animal
      const animal = await animalRepository.getById(weight.animalId) as Animal | null;
      if (animal) {
        await animalRepository.update(animal.id, { currentWeight: weight.weight } as Partial<Animal>);
      }
      
      set((state) => ({ 
        weights: [created, ...state.weights],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer la pesée: ${error.message}`, loading: false });
      console.error('addWeight error:', error);
      return false;
    }
  },

  removeWeight: async (id) => {
    set({ loading: true, error: null });
    try {
      await weightRepository.remove(id);
      set((state) => ({
        weights: state.weights.filter((w) => w.id !== id),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de supprimer la pesée: ${error.message}`, loading: false });
      console.error('removeWeight error:', error);
      return false;
    }
  },
}));
