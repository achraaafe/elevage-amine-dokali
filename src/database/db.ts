import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';
import fs from 'fs';

let dbInstance: ReturnType<typeof drizzle<typeof schema>> | null = null;
let sqliteInstance: Database.Database | null = null;

export function getDatabasePath(userDataPath?: string): string {
  const baseDir = userDataPath || process.cwd();
  const dbDir = path.join(baseDir, 'data');
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  return path.join(dbDir, 'sardi_farm.sqlite');
}

export function initDatabase(userDataPath?: string) {
  if (dbInstance) return { db: dbInstance, sqlite: sqliteInstance! };

  const dbPath = getDatabasePath(userDataPath);
  sqliteInstance = new Database(dbPath);

  // Configure SQLite for high performance and integrity
  sqliteInstance.pragma('journal_mode = WAL');
  sqliteInstance.pragma('foreign_keys = ON');
  sqliteInstance.pragma('synchronous = NORMAL');

  // Create tables if they do not exist
  createTablesIfNotExist(sqliteInstance);

  dbInstance = drizzle(sqliteInstance, { schema });

  return { db: dbInstance, sqlite: sqliteInstance };
}

function createTablesIfNotExist(sqlite: Database.Database) {
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS animal_groups (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'barn',
      capacity INTEGER DEFAULT 0,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS animals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tag_number TEXT NOT NULL UNIQUE,
      visual_id TEXT,
      name TEXT,
      breed TEXT NOT NULL DEFAULT 'Sardi',
      sex TEXT NOT NULL,
      birth_date TEXT,
      acquisition_type TEXT NOT NULL DEFAULT 'born_on_farm',
      status TEXT NOT NULL DEFAULT 'active',
      mother_id INTEGER REFERENCES animals(id),
      father_id INTEGER REFERENCES animals(id),
      group_id INTEGER REFERENCES animal_groups(id),
      current_weight REAL DEFAULT 0,
      photo_url TEXT,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS weights (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
      weight REAL NOT NULL,
      date TEXT NOT NULL,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS breedings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ram_id INTEGER NOT NULL REFERENCES animals(id),
      ewe_id INTEGER NOT NULL REFERENCES animals(id),
      breeding_date TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'natural',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS gestations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      ewe_id INTEGER NOT NULL REFERENCES animals(id),
      breeding_id INTEGER REFERENCES breedings(id),
      confirmation_date TEXT NOT NULL,
      expected_due_date TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS births (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      gestation_id INTEGER REFERENCES gestations(id),
      ewe_id INTEGER NOT NULL REFERENCES animals(id),
      ram_id INTEGER REFERENCES animals(id),
      birth_date TEXT NOT NULL,
      total_lambs INTEGER NOT NULL DEFAULT 1,
      live_lambs INTEGER NOT NULL DEFAULT 1,
      stillborn_lambs INTEGER NOT NULL DEFAULT 0,
      delivery_type TEXT NOT NULL DEFAULT 'normal',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS health_treatments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      animal_id INTEGER NOT NULL REFERENCES animals(id) ON DELETE CASCADE,
      treatment_type TEXT NOT NULL,
      medication_name TEXT NOT NULL,
      dosage TEXT,
      administered_date TEXT NOT NULL,
      withdrawal_days INTEGER DEFAULT 0,
      vet_name TEXT,
      cost REAL DEFAULT 0,
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS medications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      batch_number TEXT,
      expiry_date TEXT,
      quantity REAL NOT NULL DEFAULT 0,
      unit TEXT NOT NULL DEFAULT 'flacon',
      reorder_level REAL DEFAULT 1,
      cost_per_unit REAL DEFAULT 0,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS feed_inventory (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity_kg REAL NOT NULL DEFAULT 0,
      unit_cost_per_kg REAL DEFAULT 0,
      min_threshold_kg REAL DEFAULT 100,
      last_restocked TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      category TEXT NOT NULL,
      amount REAL NOT NULL,
      date TEXT NOT NULL,
      animal_id INTEGER REFERENCES animals(id),
      counterparty_name TEXT,
      payment_method TEXT DEFAULT 'cash',
      notes TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS farm_settings (
      id INTEGER PRIMARY KEY,
      farm_name TEXT NOT NULL DEFAULT 'Élevage Ovin Sardi',
      owner_name TEXT NOT NULL DEFAULT 'Éleveur',
      location TEXT DEFAULT 'Settat / Chaouia, Maroc',
      phone TEXT DEFAULT '',
      registration_number TEXT DEFAULT '',
      language TEXT DEFAULT 'fr',
      theme TEXT DEFAULT 'light',
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );

    -- Insert default settings if empty
    INSERT OR IGNORE INTO farm_settings (id, farm_name, owner_name, location)
    VALUES (1, 'Élevage Ovin Sardi El Baraka', 'Éleveur Sardi', 'Région Chaouia-Ouardigha / Settat');
  `);
}

export function createBackup(destFilePath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!sqliteInstance) {
      return reject(new Error('Database not initialized'));
    }
    try {
      sqliteInstance.backup(destFilePath)
        .then(() => resolve())
        .catch(reject);
    } catch (err) {
      reject(err);
    }
  });
}
