import { create } from 'zustand';
import { healthTreatmentRepository, healthCampaignRepository } from '../../repository/repository';
import { HealthTreatment, HealthCampaign } from '../../shared/types';

interface HealthStore {
  treatments: HealthTreatment[];
  campaigns: HealthCampaign[];
  loading: boolean;
  error: string | null;
  
  fetchTreatments: (animalId?: string) => Promise<void>;
  fetchCampaigns: () => Promise<void>;
  addTreatment: (treatment: Omit<HealthTreatment, 'id' | 'userId' | 'createdAt'>) => Promise<boolean>;
  addCampaign: (campaign: Omit<HealthCampaign, 'id' | 'userId' | 'createdAt' | 'updatedAt'>) => Promise<boolean>;
  removeTreatment: (id: string) => Promise<boolean>;
  removeCampaign: (id: string) => Promise<boolean>;
}

export const useHealthStore = create<HealthStore>((set, get) => ({
  treatments: [],
  campaigns: [],
  loading: false,
  error: null,

  fetchTreatments: async (animalId?: string) => {
    set({ loading: true, error: null });
    try {
      let treatments;
      if (animalId) {
        treatments = await healthTreatmentRepository.where({ animalId }) as HealthTreatment[];
      } else {
        treatments = await healthTreatmentRepository.getAll() as HealthTreatment[];
      }
      set({ treatments, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les traitements: ${error.message}`, loading: false });
      console.error('fetchTreatments error:', error);
    }
  },

  fetchCampaigns: async () => {
    set({ loading: true, error: null });
    try {
      const campaigns = await healthCampaignRepository.getAll() as HealthCampaign[];
      set({ campaigns, loading: false });
    } catch (error: any) {
      set({ error: `Impossible de charger les campagnes: ${error.message}`, loading: false });
      console.error('fetchCampaigns error:', error);
    }
  },

  addTreatment: async (treatment) => {
    set({ loading: true, error: null });
    try {
      const created = await healthTreatmentRepository.create(treatment) as HealthTreatment;
      set((state) => ({ 
        treatments: [created, ...state.treatments],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer le traitement: ${error.message}`, loading: false });
      console.error('addTreatment error:', error);
      return false;
    }
  },

  addCampaign: async (campaign) => {
    set({ loading: true, error: null });
    try {
      const created = await healthCampaignRepository.create(campaign) as HealthCampaign;
      set((state) => ({ 
        campaigns: [created, ...state.campaigns],
        loading: false 
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible d'enregistrer la campagne: ${error.message}`, loading: false });
      console.error('addCampaign error:', error);
      return false;
    }
  },

  removeTreatment: async (id) => {
    set({ loading: true, error: null });
    try {
      await healthTreatmentRepository.remove(id);
      set((state) => ({
        treatments: state.treatments.filter((t) => t.id !== id),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de supprimer le traitement: ${error.message}`, loading: false });
      console.error('removeTreatment error:', error);
      return false;
    }
  },

  removeCampaign: async (id) => {
    set({ loading: true, error: null });
    try {
      await healthCampaignRepository.remove(id);
      set((state) => ({
        campaigns: state.campaigns.filter((c) => c.id !== id),
        loading: false
      }));
      return true;
    } catch (error: any) {
      set({ error: `Impossible de supprimer la campagne: ${error.message}`, loading: false });
      console.error('removeCampaign error:', error);
      return false;
    }
  },
}));
