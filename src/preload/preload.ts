import { contextBridge, ipcRenderer } from 'electron';

export const api = {
  // --- DASHBOARD ---
  getDashboardStats: () => ipcRenderer.invoke('dashboard:getStats'),

  // --- ANIMALS ---
  getAnimals: (filter?: any) => ipcRenderer.invoke('animals:getAll', filter),
  getAnimalById: (id: number) => ipcRenderer.invoke('animals:getById', id),
  createAnimal: (data: any) => ipcRenderer.invoke('animals:create', data),
  updateAnimal: (id: number, data: any) => ipcRenderer.invoke('animals:update', id, data),
  deleteAnimal: (id: number) => ipcRenderer.invoke('animals:delete', id),

  // --- WEIGHTS ---
  recordWeight: (data: any) => ipcRenderer.invoke('weights:record'),
  getWeights: (animalId?: number) => animalId ? ipcRenderer.invoke('weights:getByAnimal', animalId) : ipcRenderer.invoke('weights:getAll'),

  // --- BREEDING & GESTATION ---
  getBreedings: () => ipcRenderer.invoke('breeding:getAll'),
  createBreeding: (data: any) => ipcRenderer.invoke('breeding:create', data),
  getGestations: () => ipcRenderer.invoke('gestations:getAll'),
  createGestation: (data: any) => ipcRenderer.invoke('gestations:create', data),
  getBirths: () => ipcRenderer.invoke('births:getAll'),
  createBirth: (data: any) => ipcRenderer.invoke('births:create', data),

  // --- HEALTH ---
  getTreatments: (animalId?: number) => ipcRenderer.invoke('health:getTreatments', animalId),
  createTreatment: (data: any) => ipcRenderer.invoke('health:createTreatment', data),
  getCampaigns: () => ipcRenderer.invoke('health:getCampaigns'),
  createCampaign: (data: any) => ipcRenderer.invoke('health:createCampaign', data),

  // --- FEED & INVENTORY ---
  getFeedInventory: () => ipcRenderer.invoke('feed:getAll'),
  createFeedItem: (data: any) => ipcRenderer.invoke('feed:create', data),
  updateFeedInventory: (id: number, data: any) => ipcRenderer.invoke('feed:update', id, data),
  deleteFeedItem: (id: number) => ipcRenderer.invoke('feed:delete', id),

  // --- FINANCE ---
  getTransactions: (filter?: any) => ipcRenderer.invoke('finance:getTransactions', filter),
  createTransaction: (data: any) => ipcRenderer.invoke('finance:createTransaction', data),

  // --- SETTINGS & BACKUP ---
  getFarmSettings: () => ipcRenderer.invoke('settings:get'),
  updateFarmSettings: (data: any) => ipcRenderer.invoke('settings:update', data),
  createDatabaseBackup: () => ipcRenderer.invoke('backup:create'),
};

contextBridge.exposeInMainWorld('api', api);
