// Fallback API when accessed via browser (e.g. Chrome/Edge at http://localhost:5173)
// When running in Electron, the true SQLite IPC api from preload.ts is used automatically.

const initialAnimals = [
  {
    id: 1,
    tagNumber: '2026-SARDI-001',
    visualId: 'B-01 (Al-Fahl)',
    name: 'El-Baraka',
    sex: 'M',
    breed: 'Sardi',
    birthDate: '2023-11-15',
    acquisitionType: 'born_on_farm',
    status: 'active',
    currentWeight: 88.5,
    notes: 'Bélier reproducteur champion race pure Sardi, lunettes noires bien marquées.',
    createdAt: '2026-01-01',
  },
  {
    id: 2,
    tagNumber: '2026-SARDI-002',
    visualId: 'F-12',
    name: 'Najma',
    sex: 'F',
    breed: 'Sardi',
    birthDate: '2024-02-10',
    acquisitionType: 'born_on_farm',
    status: 'active',
    currentWeight: 62.0,
    notes: 'Brebis féconde, excellente conformation.',
    createdAt: '2026-01-05',
  },
  {
    id: 3,
    tagNumber: '2026-SARDI-003',
    visualId: 'F-18',
    name: 'Mabrouka',
    sex: 'F',
    breed: 'Sardi',
    birthDate: '2024-03-01',
    acquisitionType: 'born_on_farm',
    status: 'active',
    currentWeight: 59.5,
    notes: 'Brebis gestante (saillie avec B-01).',
    createdAt: '2026-01-10',
  },
];

const initialTransactions = [
  {
    id: 1,
    type: 'income',
    category: 'animal_sale',
    amount: 14500,
    date: '2026-10-28',
    counterpartyName: 'Acheteur Élevage Settat',
    notes: 'Vente de 3 béliers Sardi pour reproduction',
  },
  {
    id: 2,
    type: 'expense',
    category: 'feed_purchase',
    amount: 3200,
    date: '2026-11-01',
    counterpartyName: 'Fournisseur Aliments Chaouia',
    notes: 'Achat de 10 quintaux d orge et son de blé',
  },
  {
    id: 3,
    type: 'expense',
    category: 'medication',
    amount: 850,
    date: '2026-11-02',
    counterpartyName: 'Pharmacie Vétérinaire',
    notes: 'Vaccins entérotoxémie + seringues automatiques',
  },
];

export function setupBrowserFallbackApi() {
  if (typeof window !== 'undefined' && !window.api) {
    console.log('[Browser Mode] Initializing fallback in-memory/localStorage API');
    
    let animals = JSON.parse(localStorage.getItem('sardi_mock_animals') || JSON.stringify(initialAnimals));
    let transactions = JSON.parse(localStorage.getItem('sardi_mock_transactions') || JSON.stringify(initialTransactions));
    let breedings = JSON.parse(localStorage.getItem('sardi_mock_breedings') || '[]');
    let gestations = JSON.parse(localStorage.getItem('sardi_mock_gestations') || JSON.stringify([
      {
        id: 1,
        eweId: 3,
        breedingId: 1,
        confirmationDate: '2026-09-01',
        expectedDueDate: '2026-11-20',
        status: 'confirmed',
        notes: 'Saillie contrôlée avec bélier Al-Fahl',
      }
    ]));
    let births = JSON.parse(localStorage.getItem('sardi_mock_births') || '[]');

    window.api = {
      getDashboardStats: async () => {
        const activeFlock = animals.filter((a: any) => a.status === 'active');
        const rams = activeFlock.filter((a: any) => a.sex === 'M');
        const ewes = activeFlock.filter((a: any) => a.sex === 'F');
        const totalIncome = transactions.filter((t: any) => t.type === 'income').reduce((s: number, t: any) => s + t.amount, 0);
        const totalExpense = transactions.filter((t: any) => t.type === 'expense').reduce((s: number, t: any) => s + t.amount, 0);

        return {
          success: true,
          data: {
            totalAnimals: activeFlock.length,
            activeRams: rams.length,
            activeEwes: ewes.length,
            pregnantEwes: gestations.filter((g: any) => g.status === 'confirmed').length,
            recentBirths: births.slice(0, 5),
            financialSummary: {
              income: totalIncome,
              expense: totalExpense,
              balance: totalIncome - totalExpense,
            },
          },
        };
      },

      getAnimals: async () => ({ success: true, data: [...animals] }),
      getAnimalById: async (id: number) => ({ success: true, data: animals.find((a: any) => a.id === id) || null }),
      createAnimal: async (data: any) => {
        const newAnimal = { ...data, id: Date.now(), createdAt: new Date().toISOString() };
        animals.unshift(newAnimal);
        localStorage.setItem('sardi_mock_animals', JSON.stringify(animals));
        return { success: true, data: newAnimal };
      },
      updateAnimal: async (id: number, data: any) => {
        animals = animals.map((a: any) => a.id === id ? { ...a, ...data } : a);
        localStorage.setItem('sardi_mock_animals', JSON.stringify(animals));
        return { success: true, data };
      },
      deleteAnimal: async (id: number) => {
        animals = animals.filter((a: any) => a.id !== id);
        localStorage.setItem('sardi_mock_animals', JSON.stringify(animals));
        return { success: true };
      },

      recordWeight: async (data: any) => {
        animals = animals.map((a: any) => a.id === data.animalId ? { ...a, currentWeight: data.weight } : a);
        localStorage.setItem('sardi_mock_animals', JSON.stringify(animals));
        return { success: true };
      },
      getWeights: async () => ({ success: true, data: [] }),

      getBreedings: async () => ({ success: true, data: [...breedings] }),
      createBreeding: async (data: any) => {
        const item = { ...data, id: Date.now() };
        breedings.unshift(item);
        localStorage.setItem('sardi_mock_breedings', JSON.stringify(breedings));
        return { success: true, data: item };
      },

      getGestations: async () => ({ success: true, data: [...gestations] }),
      createGestation: async (data: any) => {
        const item = { ...data, id: Date.now() };
        gestations.unshift(item);
        localStorage.setItem('sardi_mock_gestations', JSON.stringify(gestations));
        return { success: true, data: item };
      },

      getBirths: async () => ({ success: true, data: [...births] }),
      createBirth: async (data: any) => {
        const item = { ...data, id: Date.now() };
        births.unshift(item);
        localStorage.setItem('sardi_mock_births', JSON.stringify(births));
        if (data.gestationId) {
          gestations = gestations.map((g: any) => g.id === data.gestationId ? { ...g, status: 'completed' } : g);
          localStorage.setItem('sardi_mock_gestations', JSON.stringify(gestations));
        }
        return { success: true, data: item };
      },
      getTreatments: async () => ({ success: true, data: [] }),
      createTreatment: async () => ({ success: true }),
      getFeedInventory: async () => ({ success: true, data: [] }),
      updateFeedInventory: async () => ({ success: true }),

      getTransactions: async () => ({ success: true, data: [...transactions] }),
      createTransaction: async (data: any) => {
        const newTx = { ...data, id: Date.now() };
        transactions.unshift(newTx);
        localStorage.setItem('sardi_mock_transactions', JSON.stringify(transactions));
        return { success: true, data: newTx };
      },

      getFarmSettings: async () => ({
        success: true,
        data: {
          farmName: 'Élevage Ovin Sardi El Baraka',
          ownerName: 'Éleveur Sardi',
          location: 'Région Chaouia-Ouardigha / Settat, Maroc',
          phone: '0661000000',
          registrationNumber: 'MA-SARDI-2026',
        },
      }),
      updateFarmSettings: async (data: any) => ({ success: true, data }),
      createDatabaseBackup: async () => ({ success: true, path: 'C:\\Users\\Setup Game\\Desktop\\sardi_farm_backup.sqlite' }),
    } as any;
  }
}
