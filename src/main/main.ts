import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import fs from 'fs';
import { initDatabase, createBackup } from '../database/db';
import {
  animals, weights, breedings, gestations, births, healthTreatments, healthCampaigns, medications, feedInventory, transactions, farmSettings,
  camelToSnake, snakeToCamel
} from '../database/schema';
import { eq, desc, sql } from 'drizzle-orm';

let mainWindow: BrowserWindow | null = null;
let db: any = null;

function createWindow() {
  console.log('>>> Launching SARDI FARM MANAGER window...');
  const devUrl = process.env.VITE_DEV_SERVER_URL || process.env['ELECTRON_RENDERER_URL'];
  console.log('>>> Dev server URL:', devUrl);

  mainWindow = new BrowserWindow({
    width: 1366,
    height: 860,
    minWidth: 1024,
    minHeight: 700,
    show: true, // Show immediately
    center: true,
    autoHideMenuBar: true,
    title: 'SARDI FARM MANAGER',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription) => {
    console.error('>>> Window failed to load:', errorCode, errorDescription);
  });

  mainWindow.webContents.on('did-finish-load', () => {
    console.log('>>> Window finished loading successfully.');
  });

  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    const htmlPath = path.join(__dirname, '../dist/index.html');
    console.log('>>> Loading local build file:', htmlPath);
    mainWindow.loadFile(htmlPath);
  }

  mainWindow.show();
  mainWindow.focus();
}

// Initialize SQLite database
app.whenReady().then(() => {
  const userDataPath = app.getPath('userData');
  const dbInit = initDatabase(userDataPath);
  db = dbInit.db;

  registerIpcHandlers();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

function registerIpcHandlers() {
  // --- DASHBOARD STATS ---
  ipcMain.handle('dashboard:getStats', async () => {
    try {
      const allAnimals = await db.select().from(animals);
      const activeFlock = allAnimals.filter((a: any) => a.status === 'active');
      const rams = activeFlock.filter((a: any) => a.sex === 'M' && a.breed === 'Sardi');
      const ewes = activeFlock.filter((a: any) => a.sex === 'F');

      const activeGestations = await db.select().from(gestations).where(eq(gestations.status, 'confirmed'));
      const allBirths = await db.select().from(births).orderBy(desc(births.birthDate)).limit(5);

      // Financial balance
      const allTransactions = await db.select().from(transactions);
      const totalIncome = allTransactions
        .filter((t: any) => t.type === 'income')
        .reduce((sum: number, t: any) => sum + (t.amount || 0), 0);
      const totalExpense = allTransactions
        .filter((t: any) => t.type === 'expense')
        .reduce((sum: number, t: any) => sum + (t.amount || 0), 0);

      return {
        success: true,
        data: {
          totalAnimals: activeFlock.length,
          activeRams: rams.length,
          activeEwes: ewes.length,
          pregnantEwes: activeGestations.length,
          recentBirths: allBirths,
          financialSummary: {
            income: totalIncome,
            expense: totalExpense,
            balance: totalIncome - totalExpense,
          },
        },
      };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // --- ANIMALS CRUD ---
  ipcMain.handle('animals:getAll', async (_event, filter) => {
    try {
      let query = db.select().from(animals).orderBy(desc(animals.createdAt));
      const res = await query;
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('animals:getById', async (_event, id: number) => {
    try {
      const res = await db.select().from(animals).where(eq(animals.id, id));
      return { success: true, data: res[0] || null };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('animals:create', async (_event, data) => {
    try {
      console.log('[animals:create] Received data:', data);
      const dbData = camelToSnake(data);
      const res = await db.insert(animals).values(dbData).returning();
      const camelResult = snakeToCamel(res[0]);

      // Auto-record purchase expense in transactions if purchasePrice > 0
      if (data.purchasePrice && Number(data.purchasePrice) > 0) {
        try {
          await db.insert(transactions).values({
            type: 'expense',
            category: 'animal_purchase',
            amount: Number(data.purchasePrice),
            date: data.purchaseDate || new Date().toISOString().slice(0, 10),
            animalId: camelResult.id,
            counterpartyName: data.sellerName || data.soukName || 'Souk',
            notes: `Achat ovin ${camelResult.tagNumber} (${data.soukName ? 'Souk: ' + data.soukName : 'Achat direct'})`,
          });
        } catch (txErr) {
          console.error('[animals:create] Failed to record purchase expense transaction:', txErr);
        }
      }

      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[animals:create] Failed:', error, error?.name, error?.message);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('animals:update', async (_event, id: number, data) => {
    try {
      const dbData = camelToSnake(data);
      const res = await db.update(animals).set(dbData).where(eq(animals.id, id)).returning();
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('animals:delete', async (_event, id: number) => {
    try {
      await db.delete(animals).where(eq(animals.id, id));
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // --- WEIGHTS ---
  ipcMain.handle('weights:record', async (_event, data) => {
    try {
      console.log('[weights:record] Received data:', data);
      const dbData = camelToSnake(data);
      const res = await db.insert(weights).values(dbData).returning();
      // Also update current_weight on the animal
      await db.update(animals).set({ current_weight: data.weight }).where(eq(animals.id, data.animalId));
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[weights:record] Failed:', error, error?.name, error?.message);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('weights:getAll', async () => {
    try {
      const res = await db.select().from(weights).orderBy(desc(weights.date));
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('weights:getByAnimal', async (_event, animalId: number) => {
    try {
      const res = await db.select().from(weights).where(eq(weights.animalId, animalId)).orderBy(weights.date);
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // --- BREEDING & GESTATION ---
  ipcMain.handle('breeding:getAll', async () => {
    try {
      const res = await db.select().from(breedings).orderBy(desc(breedings.breedingDate));
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('breeding:create', async (_event, data) => {
    try {
      console.log('[breeding:create] Received data:', data);
      const dbData = camelToSnake(data);
      const res = await db.insert(breedings).values(dbData).returning();
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[breeding:create] Failed:', error, error?.name, error?.message);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('gestations:getAll', async () => {
    try {
      const res = await db.select().from(gestations).orderBy(desc(gestations.expectedDueDate));
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('gestations:create', async (_event, data) => {
    try {
      console.log('[gestations:create] Received data:', data);
      const dbData = camelToSnake(data);
      const res = await db.insert(gestations).values(dbData).returning();
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[gestations:create] Failed:', error, error?.name, error?.message);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('births:getAll', async () => {
    try {
      const res = await db.select().from(births).orderBy(desc(births.birthDate));
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('births:create', async (_event, data) => {
    try {
      console.log('[births:create] Received data:', data);
      const dbData = camelToSnake(data);
      const res = await db.insert(births).values(dbData).returning();
      // If linked to a gestation, mark gestation as completed
      if (data.gestationId) {
        await db.update(gestations).set({ status: 'completed' }).where(eq(gestations.id, data.gestationId));
      }
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[births:create] Failed:', error, error?.name, error?.message);
      return { success: false, error: error.message };
    }
  });

  // --- HEALTH & TREATMENTS ---
  ipcMain.handle('health:getTreatments', async (_event, animalId?: number) => {
    try {
      if (animalId) {
        const res = await db.select().from(healthTreatments).where(eq(healthTreatments.animalId, animalId)).orderBy(desc(healthTreatments.administeredDate));
        const camelData = res.map((item: any) => snakeToCamel(item));
        return { success: true, data: camelData };
      } else {
        const res = await db.select().from(healthTreatments).orderBy(desc(healthTreatments.administeredDate));
        const camelData = res.map((item: any) => snakeToCamel(item));
        return { success: true, data: camelData };
      }
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('health:createTreatment', async (_event, data) => {
    try {
      console.log('[health:createTreatment] Received data:', data);
      const dbData = camelToSnake(data);
      const res = await db.insert(healthTreatments).values(dbData).returning();
      // If cost > 0, optionally record an expense transaction automatically
      if (data.cost && data.cost > 0) {
        await db.insert(transactions).values({
          type: 'expense',
          category: 'medication',
          amount: data.cost,
          date: data.administeredDate,
          animalId: data.animalId,
          notes: `Traitement: ${data.medicationName} (${data.treatmentType})`,
        });
      }
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[health:createTreatment] Failed:', error, error?.name, error?.message);
      return { success: false, error: error.message };
    }
  });

  // --- FEED & INVENTORY ---
  ipcMain.handle('feed:getAll', async () => {
    try {
      const res = await db.select().from(feedInventory);
      // Convert snake_case to camelCase for frontend
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('feed:create', async (_event, data) => {
    try {
      console.log('[feed:create] Received data:', data);
      // Convert camelCase to snake_case for database
      const dbData = camelToSnake(data);
      console.log('[feed:create] Converted to snake_case:', dbData);
      const res = await db.insert(feedInventory).values(dbData).returning();
      console.log('[feed:create] Insert result:', res);
      // Convert back to camelCase for frontend
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[feed:create] Failed:', error, error?.name, error?.message, error?.code);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('feed:update', async (_event, id: number, data) => {
    try {
      const dbData = camelToSnake(data);
      const res = await db.update(feedInventory).set(dbData).where(eq(feedInventory.id, id)).returning();
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('feed:delete', async (_event, id: number) => {
    try {
      await db.delete(feedInventory).where(eq(feedInventory.id, id));
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // --- TRANSACTIONS ---
  ipcMain.handle('finance:getTransactions', async () => {
    try {
      const res = await db.select().from(transactions).orderBy(desc(transactions.date));
      const camelData = res.map((item: any) => snakeToCamel(item));
      return { success: true, data: camelData };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('finance:createTransaction', async (_event, data) => {
    try {
      console.log('[finance:createTransaction] Received data:', data);
      const dbData = camelToSnake(data);
      const res = await db.insert(transactions).values(dbData).returning();
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      console.error('[finance:createTransaction] Failed:', error, error?.name, error?.message);
      return { success: false, error: error.message };
    }
  });

  // --- SETTINGS ---
  ipcMain.handle('settings:get', async () => {
    try {
      const res = await db.select().from(farmSettings).where(eq(farmSettings.id, 1));
      if (res[0]) {
        const camelResult = snakeToCamel(res[0]);
        return { success: true, data: camelResult };
      }
      return { success: true, data: null };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('settings:update', async (_event, data) => {
    try {
      const dbData = camelToSnake(data);
      const res = await db.update(farmSettings).set(dbData).where(eq(farmSettings.id, 1)).returning();
      const camelResult = snakeToCamel(res[0]);
      return { success: true, data: camelResult };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });

  // --- BACKUP ---
  ipcMain.handle('backup:create', async () => {
    try {
      const { filePath, canceled } = await dialog.showSaveDialog(mainWindow!, {
        title: 'Sauvegarde de la base de données SARDI FARM',
        defaultPath: `sardi_farm_backup_${new Date().toISOString().slice(0, 10)}.sqlite`,
        filters: [{ name: 'Fichier SQLite', extensions: ['sqlite', 'db'] }],
      });

      if (canceled || !filePath) return { success: false, canceled: true };

      await createBackup(filePath);
      return { success: true, path: filePath };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  });
}
