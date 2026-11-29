import express from 'express';
import cors from 'cors';
import path from 'path';
import { initDatabase } from './src/database/db';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'dist')));

// Initialize database
const { db } = initDatabase();

// --- ANIMALS ---
app.get('/api/animals', async (req, res) => {
  try {
    const { animals } = await import('./src/database/schema');
    const data = await db.select().from(animals);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/animals', async (req, res) => {
  try {
    const { animals } = await import('./src/database/schema');
    const data = await db.insert(animals).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- WEIGHTS ---
app.get('/api/weights', async (req, res) => {
  try {
    const { weights } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const { animalId } = req.query;
    let data;
    if (animalId) {
      data = await db.select().from(weights).where(eq(weights.animalId, Number(animalId)));
    } else {
      data = await db.select().from(weights);
    }
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/weights', async (req, res) => {
  try {
    const { weights, animals } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const data = await db.insert(weights).values(req.body).returning();
    
    // Update animal current weight
    if (req.body.animalId && req.body.weight) {
      await db.update(animals)
        .set({ currentWeight: req.body.weight })
        .where(eq(animals.id, req.body.animalId));
    }
    
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- BREEDING ---
app.get('/api/breedings', async (req, res) => {
  try {
    const { breedings } = await import('./src/database/schema');
    const data = await db.select().from(breedings);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/breedings', async (req, res) => {
  try {
    const { breedings } = await import('./src/database/schema');
    const data = await db.insert(breedings).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Alias for singular form
app.get('/api/breeding', async (req, res) => {
  try {
    const { breedings } = await import('./src/database/schema');
    const data = await db.select().from(breedings);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/breeding', async (req, res) => {
  try {
    const { breedings } = await import('./src/database/schema');
    const data = await db.insert(breedings).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- GESTATIONS ---
app.get('/api/gestations', async (req, res) => {
  try {
    const { gestations } = await import('./src/database/schema');
    const data = await db.select().from(gestations);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/gestations', async (req, res) => {
  try {
    const { gestations } = await import('./src/database/schema');
    const data = await db.insert(gestations).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- BIRTHS ---
app.get('/api/births', async (req, res) => {
  try {
    const { births } = await import('./src/database/schema');
    const data = await db.select().from(births);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/births', async (req, res) => {
  try {
    const { births } = await import('./src/database/schema');
    const data = await db.insert(births).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- HEALTH ---
app.get('/api/health/treatments', async (req, res) => {
  try {
    const { healthTreatments } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const { animalId } = req.query;
    let data;
    if (animalId) {
      data = await db.select().from(healthTreatments).where(eq(healthTreatments.animalId, Number(animalId)));
    } else {
      data = await db.select().from(healthTreatments);
    }
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/health/treatments', async (req, res) => {
  try {
    const { healthTreatments } = await import('./src/database/schema');
    const data = await db.insert(healthTreatments).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/health/treatments/:id', async (req, res) => {
  try {
    const { healthTreatments } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const data = await db.update(healthTreatments)
      .set(req.body)
      .where(eq(healthTreatments.id, Number(req.params.id)))
      .returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/health/treatments/:id', async (req, res) => {
  try {
    const { healthTreatments } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    await db.delete(healthTreatments).where(eq(healthTreatments.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/health/campaigns', async (req, res) => {
  try {
    const { healthCampaigns } = await import('./src/database/schema');
    const data = await db.select().from(healthCampaigns);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/health/campaigns', async (req, res) => {
  try {
    const { healthCampaigns } = await import('./src/database/schema');
    const data = await db.insert(healthCampaigns).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/health/campaigns/:id', async (req, res) => {
  try {
    const { healthCampaigns } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const data = await db.update(healthCampaigns)
      .set(req.body)
      .where(eq(healthCampaigns.id, Number(req.params.id)))
      .returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/health/campaigns/:id', async (req, res) => {
  try {
    const { healthCampaigns } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    await db.delete(healthCampaigns).where(eq(healthCampaigns.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- FEED ---
app.get('/api/feed', async (req, res) => {
  try {
    const { feedInventory } = await import('./src/database/schema');
    const data = await db.select().from(feedInventory);
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/feed', async (req, res) => {
  try {
    const { feedInventory } = await import('./src/database/schema');
    const data = await db.insert(feedInventory).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/feed/:id', async (req, res) => {
  try {
    const { feedInventory } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const data = await db.update(feedInventory)
      .set(req.body)
      .where(eq(feedInventory.id, Number(req.params.id)))
      .returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/feed/:id', async (req, res) => {
  try {
    const { feedInventory } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    await db.delete(feedInventory).where(eq(feedInventory.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- FINANCE ---
app.get('/api/transactions', async (req, res) => {
  try {
    const { transactions } = await import('./src/database/schema');
    const { desc } = await import('drizzle-orm');
    const data = await db.select().from(transactions).orderBy(desc(transactions.date));
    res.json({ success: true, data });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/transactions', async (req, res) => {
  try {
    const { transactions } = await import('./src/database/schema');
    const data = await db.insert(transactions).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/transactions/:id', async (req, res) => {
  try {
    const { transactions } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const data = await db.update(transactions)
      .set({ ...req.body, updatedAt: new Date().toISOString().slice(0, 10) })
      .where(eq(transactions.id, Number(req.params.id)))
      .returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/transactions/:id', async (req, res) => {
  try {
    const { transactions } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    await db.delete(transactions).where(eq(transactions.id, Number(req.params.id)));
    res.json({ success: true });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- SETTINGS ---
app.get('/api/settings', async (req, res) => {
  try {
    const { farmSettings } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const data = await db.select().from(farmSettings).where(eq(farmSettings.id, 1));
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const { farmSettings } = await import('./src/database/schema');
    const { eq } = await import('drizzle-orm');
    const data = await db.update(farmSettings)
      .set(req.body)
      .where(eq(farmSettings.id, 1))
      .returning();
    res.json({ success: true, data: data[0] });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- DASHBOARD ---
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const { animals, weights, births, transactions } = await import('./src/database/schema');
    const { eq, sql } = await import('drizzle-orm');
    
    const animalCount = await db.select({ count: sql`count(*)` }).from(animals).where(eq(animals.status, 'active'));
    const weightData = await db.select().from(weights);
    const birthData = await db.select().from(births);
    const transactionData = await db.select().from(transactions);
    
    const avgWeight = weightData.length > 0 
      ? weightData.reduce((sum: number, w: any) => sum + w.weight, 0) / weightData.length 
      : 0;
    
    const totalIncome = transactionData
      .filter((t: any) => t.type === 'income')
      .reduce((sum: number, t: any) => sum + t.amount, 0);
    
    const totalExpense = transactionData
      .filter((t: any) => t.type === 'expense')
      .reduce((sum: number, t: any) => sum + t.amount, 0);
    
    res.json({
      success: true,
      data: {
        totalAnimals: animalCount[0]?.count || 0,
        activeRams: 0,
        activeEwes: 0,
        pregnantEwes: 0,
        recentBirths: [],
        financialSummary: {
          income: totalIncome,
          expense: totalExpense,
          balance: totalIncome - totalExpense,
        },
      }
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve frontend for all other routes
app.use((req, res, next) => {
  if (!req.path.startsWith('/api')) {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  } else {
    next();
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
