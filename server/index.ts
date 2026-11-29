import path from 'path';
import express from 'express';
import cors from 'cors';
import { initDatabase } from '../src/database/db';
import { animals, transactions, births, gestations } from '../src/database/schema';
import { eq, desc } from 'drizzle-orm';

const app = express();
app.use(cors());
app.use(express.json());

const { db } = initDatabase(process.cwd());

app.get('/api/animals', async (_req, res) => {
  try {
    const rows = await db.select().from(animals);
    res.json({ success: true, data: rows });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/animals', async (req, res) => {
  try {
    const rows = await db.insert(animals).values(req.body).returning();
    res.json({ success: true, data: rows[0] });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/transactions', async (_req, res) => {
  try {
    const rows = await db.select().from(transactions).orderBy(desc(transactions.date));
    res.json({ success: true, data: rows });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/transactions', async (req, res) => {
  try {
    const rows = await db.insert(transactions).values(req.body).returning();
    res.json({ success: true, data: rows[0] });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/births', async (_req, res) => {
  try {
    const rows = await db.select().from(births).orderBy(desc(births.birthDate));
    res.json({ success: true, data: rows });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/births', async (req, res) => {
  try {
    const rows = await db.insert(births).values(req.body).returning();
    res.json({ success: true, data: rows[0] });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.get('/api/gestations', async (_req, res) => {
  try {
    const rows = await db.select().from(gestations).orderBy(desc(gestations.expectedDueDate));
    res.json({ success: true, data: rows });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

app.post('/api/gestations', async (req, res) => {
  try {
    const rows = await db.insert(gestations).values(req.body).returning();
    res.json({ success: true, data: rows[0] });
  } catch (e: any) {
    res.status(500).json({ success: false, error: e.message });
  }
});

const dist = path.join(process.cwd(), 'dist');
app.use(express.static(dist));
app.get('/*splat', (_req, res) => res.sendFile(path.join(dist, 'index.html')));

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
