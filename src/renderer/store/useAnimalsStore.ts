import { create } from 'zustand';
import { animalRepository, initializeFromSupabase } from '../../repository/repository';
import { Animal } from '../../shared/types';

export type { Animal };

interface AnimalsStore {
  animals: Animal[];
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchAnimals: () => Promise<void>;
  addAnimal: (animal: Omit<Animal, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  updateAnimalData: (id: string, animal: Partial<Animal>) => Promise<boolean>;
  removeAnimal: (id: string) => Promise<boolean>;
  
  // Getters
  getActiveAnimals: () => Animal[];
  getAnimalsBySex: (sex: 'M' | 'F') => Animal[];
  getAnimalById: (id: string) => Animal | undefined;
}

export const useAnimalsStore = create<AnimalsStore>((set, get) => ({
  animals: [],
  loading: false,
  error: null,

  fetchAnimals: async () => {
    set({ loading: true, error: null });
    try {
      const animals = await animalRepository.getAll() as Animal[];
      set({ animals, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les animaux: ${error.message}`, loading: false });
      console.error('fetchAnimals error:', error);
    }
  },

  addAnimal: async (animal) => {
    set({ loading: true, error: null });
    try {
      const created = await animalRepository.create(animal) as Animal;
      set((state) => ({ 
        animals: [created, ...state.animals],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer l'animal: ${error.message}`, loading: false });
      console.error('addAnimal error:', error);
      return false;
    }
  },

  updateAnimalData: async (id, animal) => {
    set({ loading: true, error: null });
    try {
      const updated = await animalRepository.update(id, animal) as Animal;
      set((state) => ({
        animals: state.animals.map((a) => a.id === id ? updated : a),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de modifier l'animal: ${error.message}`, loading: false });
      console.error('updateAnimalData error:', error);
      return false;
    }
  },

  removeAnimal: async (id) => {
    set({ loading: true, error: null });
    try {
      await animalRepository.remove(id);
      set((state) => ({
        animals: state.animals.filter((a) => a.id !== id),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de supprimer l'animal: ${error.message}`, loading: false });
      console.error('removeAnimal error:', error);
      return false;
    }
  },

  getActiveAnimals: () => {
    return get().animals.filter((a) => a.status === 'active');
  },

  getAnimalsBySex: (sex) => {
    return get().animals.filter((a) => a.sex === sex && a.status === 'active');
  },

  getAnimalById: (id) => {
    return get().animals.find((a) => a.id === id);
  },
}));
