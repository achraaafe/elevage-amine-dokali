/**
 * Types unifiés pour l'application (camelCase côté app)
 * Ces types sont utilisés par l'UI, les stores et le repository
 */

// ============================================
// ANIMAUX
// ============================================
export interface Animal {
  id: string;
  userId: string;
  tagNumber: string;
  visualId?: string;
  name?: string;
  breed: string;
  sex: 'M' | 'F';
  birthDate?: string;
  acquisitionType: string;
  purchasePrice?: number;
  purchaseDate?: string;
  soukName?: string;
  sellerName?: string;
  status: string;
  motherId?: string;
  fatherId?: string;
  groupId?: string;
  currentWeight?: number;
  photoUrl?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// POIDS
// ============================================
export interface Weight {
  id: string;
  userId: string;
  animalId: string;
  weight: number;
  date: string;
  notes?: string;
  createdAt: string;
}

// ============================================
// SAILLIES
// ============================================
export interface Breeding {
  id: string;
  userId: string;
  ramId: string;
  eweId: string;
  breedingDate: string;
  type: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// GESTATIONS
// ============================================
export interface Gestation {
  id: string;
  userId: string;
  eweId: string;
  breedingId?: string;
  confirmationDate: string;
  expectedDueDate: string;
  status: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// MISES BAS
// ============================================
export interface Birth {
  id: string;
  userId: string;
  gestationId?: string;
  eweId: string;
  ramId?: string;
  birthDate: string;
  totalLambs: number;
  liveLambs: number;
  stillbornLambs: number;
  deliveryType: string;
  notes?: string;
  createdAt: string;
}

// ============================================
// TRAITEMENTS SANTÉ
// ============================================
export interface HealthTreatment {
  id: string;
  userId: string;
  animalId: string;
  treatmentType: string;
  medicationName: string;
  dosage?: string;
  administeredDate: string;
  withdrawalDays?: number;
  vetName?: string;
  cost?: number;
  notes?: string;
  createdAt: string;
}

// ============================================
// CAMPAGNES SANTÉ
// ============================================
export interface HealthCampaign {
  id: string;
  userId: string;
  name: string;
  dosage: string;
  dateAdministered: string;
  rappelDate?: string;
  withdrawalDays?: number;
  treatedAnimalIds: string[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// MÉDICAMENTS
// ============================================
export interface Medication {
  id: string;
  userId: string;
  name: string;
  batchNumber?: string;
  expiryDate?: string;
  quantity: number;
  unit: string;
  reorderLevel: number;
  costPerUnit?: number;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// STOCK ALIMENTS
// ============================================
export interface FeedInventory {
  id: string;
  userId: string;
  name: string;
  type: string;
  quantityKg: number;
  unitCostPerKg: number;
  minThresholdKg: number;
  lastRestocked?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// MOUVEMENTS STOCK
// ============================================
export interface StockMovement {
  id: string;
  userId: string;
  feedId: string;
  type: 'in' | 'out';
  quantity: number;
  costPerKg?: number;
  date: string;
  notes?: string;
  createdAt: string;
}

// ============================================
// TRANSACTIONS
// ============================================
export interface Transaction {
  id: string;
  userId: string;
  type: 'income' | 'expense';
  category: string;
  amount: number;
  date: string;
  animalId?: string;
  counterpartyName?: string;
  paymentMethod?: string;
  reference?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// GROUPES ANIMAUX
// ============================================
export interface AnimalGroup {
  id: string;
  userId: string;
  name: string;
  type: string;
  capacity?: number;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// PARAMÈTRES FERME
// ============================================
export interface FarmSettings {
  id: string;
  userId: string;
  farmName: string;
  ownerName: string;
  location: string;
  phone: string;
  registrationNumber: string;
  language: string;
  theme: string;
  telegramBotToken?: string;
  telegramChatId?: string;
  telegramNotificationsEnabled: boolean;
  telegramDailySummaryTime: string;
  createdAt: string;
  updatedAt: string;
}

// ============================================
// OUTBOX (pour sync)
// ============================================
export interface OutboxItem {
  id?: number;
  table: string;
  operation: 'create' | 'update' | 'delete';
  data: any;
  timestamp: number;
  synced: boolean;
}
