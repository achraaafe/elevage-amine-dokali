const API_BASE = 'http://localhost:3000/api';

export const api = {
  // --- DASHBOARD ---
  getDashboardStats: () => fetch(`${API_BASE}/dashboard/stats`).then(r => r.json()),

  // --- ANIMALS ---
  getAnimals: (filter?: any) => fetch(`${API_BASE}/animals`).then(r => r.json()),
  getAnimalById: (id: number) => fetch(`${API_BASE}/animals/${id}`).then(r => r.json()),
  createAnimal: (data: any) => fetch(`${API_BASE}/animals`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  updateAnimal: (id: number, data: any) => fetch(`${API_BASE}/animals/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  deleteAnimal: (id: number) => fetch(`${API_BASE}/animals/${id}`, {
    method: 'DELETE'
  }).then(r => r.json()),

  // --- WEIGHTS ---
  recordWeight: (data: any) => fetch(`${API_BASE}/weights`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  getWeights: (animalId?: number) => {
    const url = animalId ? `${API_BASE}/weights?animalId=${animalId}` : `${API_BASE}/weights`;
    return fetch(url).then(r => r.json());
  },

  // --- BREEDING & GESTATION ---
  getBreedings: () => fetch(`${API_BASE}/breedings`).then(r => r.json()),
  createBreeding: (data: any) => fetch(`${API_BASE}/breedings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  getGestations: () => fetch(`${API_BASE}/gestations`).then(r => r.json()),
  createGestation: (data: any) => fetch(`${API_BASE}/gestations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  getBirths: () => fetch(`${API_BASE}/births`).then(r => r.json()),
  createBirth: (data: any) => fetch(`${API_BASE}/births`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // --- HEALTH ---
  getTreatments: (animalId?: number) => {
    const url = animalId ? `${API_BASE}/health/treatments?animalId=${animalId}` : `${API_BASE}/health/treatments`;
    return fetch(url).then(r => r.json());
  },
  createTreatment: (data: any) => fetch(`${API_BASE}/health/treatments`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  getCampaigns: () => fetch(`${API_BASE}/health/campaigns`).then(r => r.json()),
  createCampaign: (data: any) => fetch(`${API_BASE}/health/campaigns`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // --- FEED & INVENTORY ---
  getFeedInventory: () => fetch(`${API_BASE}/feed`).then(r => r.json()),
  createFeedItem: (data: any) => fetch(`${API_BASE}/feed`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  updateFeedInventory: (id: number, data: any) => fetch(`${API_BASE}/feed/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  deleteFeedItem: (id: number) => fetch(`${API_BASE}/feed/${id}`, {
    method: 'DELETE'
  }).then(r => r.json()),

  // --- FINANCE ---
  getTransactions: (filter?: any) => fetch(`${API_BASE}/transactions`).then(r => r.json()),
  createTransaction: (data: any) => fetch(`${API_BASE}/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),

  // --- SETTINGS & BACKUP ---
  getFarmSettings: () => fetch(`${API_BASE}/settings`).then(r => r.json()),
  updateFarmSettings: (data: any) => fetch(`${API_BASE}/settings`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(r => r.json()),
  createDatabaseBackup: () => fetch(`${API_BASE}/backup`).then(r => r.json()),
};
