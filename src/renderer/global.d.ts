interface Window {
  api: {
    getDashboardStats: () => Promise<any>;
    getAnimals: (filter?: any) => Promise<any>;
    getAnimalById: (id: number) => Promise<any>;
    createAnimal: (data: any) => Promise<any>;
    updateAnimal: (id: number, data: any) => Promise<any>;
    deleteAnimal: (id: number) => Promise<any>;
    recordWeight: (data: any) => Promise<any>;
    getWeights: (animalId?: number) => Promise<any>;
    getBreedings: () => Promise<any>;
    createBreeding: (data: any) => Promise<any>;
    getGestations: () => Promise<any>;
    createGestation: (data: any) => Promise<any>;
    getBirths: () => Promise<any>;
    createBirth: (data: any) => Promise<any>;
    getTreatments: (animalId?: number) => Promise<any>;
    createTreatment: (data: any) => Promise<any>;
    updateTreatment: (id: number, data: any) => Promise<any>;
    deleteTreatment: (id: number) => Promise<any>;
    getCampaigns: () => Promise<any>;
    createCampaign: (data: any) => Promise<any>;
    updateCampaign: (id: number, data: any) => Promise<any>;
    deleteCampaign: (id: number) => Promise<any>;
    getFeedInventory: () => Promise<any>;
    createFeedItem: (data: any) => Promise<any>;
    updateFeedInventory: (id: number, data: any) => Promise<any>;
    deleteFeedItem: (id: number) => Promise<any>;
    getTransactions: (filter?: any) => Promise<any>;
    createTransaction: (data: any) => Promise<any>;
    updateTransaction: (id: number, data: any) => Promise<any>;
    deleteTransaction: (id: number) => Promise<any>;
    getFarmSettings: () => Promise<any>;
    updateFarmSettings: (data: any) => Promise<any>;
    createDatabaseBackup: () => Promise<any>;
  };
}
