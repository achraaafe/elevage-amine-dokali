const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./src/database/db');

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
    const { animals } = require('./dist/database/schema');
    const data = await db.select().from(animals);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/animals', async (req, res) => {
  try {
    const { animals } = require('./dist/database/schema');
    const data = await db.insert(animals).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- WEIGHTS ---
app.get('/api/weights', async (req, res) => {
  try {
    const { weights } = require('./dist/database/schema');
    const { animalId } = req.query;
    let data;
    if (animalId) {
      data = await db.select().from(weights).where(eq(weights.animalId, animalId));
    } else {
      data = await db.select().from(weights);
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/weights', async (req, res) => {
  try {
    const { weights, animals } = require('./dist/database/schema');
    const { eq } = require('drizzle-orm');
    const data = await db.insert(weights).values(req.body).returning();
    
    // Update animal current weight
    if (req.body.animalId && req.body.weight) {
      await db.update(animals)
        .set({ currentWeight: req.body.weight })
        .where(eq(animals.id, req.body.animalId));
    }
    
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- BREEDING ---
app.get('/api/breedings', async (req, res) => {
  try {
    const { breedings } = require('./dist/database/schema');
    const data = await db.select().from(breedings);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/breedings', async (req, res) => {
  try {
    const { breedings } = require('./dist/database/schema');
    const data = await db.insert(breedings).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- GESTATIONS ---
app.get('/api/gestations', async (req, res) => {
  try {
    const { gestations } = require('./dist/database/schema');
    const data = await db.select().from(gestations);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/gestations', async (req, res) => {
  try {
    const { gestations } = require('./dist/database/schema');
    const data = await db.insert(gestations).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- BIRTHS ---
app.get('/api/births', async (req, res) => {
  try {
    const { births } = require('./dist/database/schema');
    const data = await db.select().from(births);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/births', async (req, res) => {
  try {
    const { births } = require('./dist/database/schema');
    const data = await db.insert(births).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- HEALTH ---
app.get('/api/health/treatments', async (req, res) => {
  try {
    const { healthTreatments } = require('./dist/database/schema');
    const { animalId } = req.query;
    let data;
    if (animalId) {
      const { eq } = require('drizzle-orm');
      data = await db.select().from(healthTreatments).where(eq(healthTreatments.animalId, animalId));
    } else {
      data = await db.select().from(healthTreatments);
    }
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/health/treatments', async (req, res) => {
  try {
    const { healthTreatments } = require('./dist/database/schema');
    const data = await db.insert(healthTreatments).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/health/campaigns', async (req, res) => {
  try {
    const { healthCampaigns } = require('./dist/database/schema');
    const data = await db.select().from(healthCampaigns);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/health/campaigns', async (req, res) => {
  try {
    const { healthCampaigns } = require('./dist/database/schema');
    const data = await db.insert(healthCampaigns).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- FEED ---
app.get('/api/feed', async (req, res) => {
  try {
    const { feedInventory } = require('./dist/database/schema');
    const data = await db.select().from(feedInventory);
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/feed', async (req, res) => {
  try {
    const { feedInventory } = require('./dist/database/schema');
    const data = await db.insert(feedInventory).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/feed/:id', async (req, res) => {
  try {
    const { feedInventory } = require('./dist/database/schema');
    const { eq } = require('drizzle-orm');
    const data = await db.update(feedInventory)
      .set(req.body)
      .where(eq(feedInventory.id, req.params.id))
      .returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/feed/:id', async (req, res) => {
  try {
    const { feedInventory } = require('./dist/database/schema');
    const { eq } = require('drizzle-orm');
    await db.delete(feedInventory).where(eq(feedInventory.id, req.params.id));
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- FINANCE ---
app.get('/api/transactions', async (req, res) => {
  try {
    const { transactions } = require('./dist/database/schema');
    const { desc } = require('drizzle-orm');
    const data = await db.select().from(transactions).orderBy(desc(transactions.date));
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/transactions', async (req, res) => {
  try {
    const { transactions } = require('./dist/database/schema');
    const data = await db.insert(transactions).values(req.body).returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- SETTINGS ---
app.get('/api/settings', async (req, res) => {
  try {
    const { farmSettings } = require('./dist/database/schema');
    const { eq } = require('drizzle-orm');
    const data = await db.select().from(farmSettings).where(eq(farmSettings.id, 1));
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/settings', async (req, res) => {
  try {
    const { farmSettings } = require('./dist/database/schema');
    const { eq } = require('drizzle-orm');
    const data = await db.update(farmSettings)
      .set(req.body)
      .where(eq(farmSettings.id, 1))
      .returning();
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// --- DASHBOARD ---
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const { animals, weights, births, transactions } = require('./dist/database/schema');
    const { eq, sql } = require('drizzle-orm');
    
    const animalCount = await db.select({ count: sql`count(*)` }).from(animals).where(eq(animals.status, 'active'));
    const weightData = await db.select().from(weights);
    const birthData = await db.select().from(births);
    const transactionData = await db.select().from(transactions);
    
    const avgWeight = weightData.length > 0 
      ? weightData.reduce((sum, w) => sum + w.weight, 0) / weightData.length 
      : 0;
    
    const totalIncome = transactionData
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpense = transactionData
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    res.json({
      success: true,
      data: {
        totalAnimals: animalCount[0]?.count || 0,
        avgWeight,
        totalBirths: birthData.length,
        totalIncome,
        totalExpense,
        netBalance: totalIncome - totalExpense
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
