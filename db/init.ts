import { expoDb } from './client';

export async function initDatabase() {
    try {
        await expoDb.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS categories (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        icon_slug TEXT NOT NULL,
        hex_color TEXT NOT NULL,
        is_system BOOLEAN DEFAULT 0 NOT NULL
      );
      CREATE TABLE IF NOT EXISTS transactions (
        id TEXT PRIMARY KEY,
        amount_cents INTEGER NOT NULL,
        currency_iso TEXT DEFAULT 'USD' NOT NULL,
        merchant_raw TEXT,
        merchant_clean TEXT,
        date TEXT NOT NULL,
        category_id INTEGER REFERENCES categories(id),
        receipt_uri TEXT,
        is_verified BOOLEAN DEFAULT 0 NOT NULL,
        created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000) NOT NULL
      );
    `);
        console.log('Database initialized successfully');
    } catch (error) {
        console.error('Error initializing database:', error);
    }
}
