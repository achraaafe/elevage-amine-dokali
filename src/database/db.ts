import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

let db: ReturnType<typeof drizzle> | null = null;

export function initDatabase(basePath: string = process.cwd()) {
  const dbPath = path.join(basePath, 'data', 'sardi-farm.db');
  const dbDir = path.dirname(dbPath);

  // Ensure data directory exists
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const sqlite = new Database(dbPath);
  db = drizzle(sqlite);

  console.log('Database initialized at:', dbPath);

  return { db, sqlite };
}

export function getDb() {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export function createBackup(filePath: string) {
  const { sqlite } = initDatabase();
  const data = sqlite.serialize();
  fs.writeFileSync(filePath, data);
  console.log('Backup created at:', filePath);
}
