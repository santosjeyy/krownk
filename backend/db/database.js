const Database = require('better-sqlite3');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'krownk.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      name TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      original_price REAL,
      category_id TEXT,
      sizes TEXT DEFAULT '[]',
      colors TEXT DEFAULT '[]',
      images TEXT DEFAULT '[]',
      featured INTEGER DEFAULT 0,
      active INTEGER DEFAULT 1,
      stock INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT,
      customer_cpf TEXT,
      customer_address TEXT,
      items TEXT NOT NULL,
      subtotal REAL NOT NULL,
      shipping REAL DEFAULT 0,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      payment_method TEXT,
      payment_id TEXT,
      asaas_payment_id TEXT,
      asaas_invoice_url TEXT,
      asaas_pix_qrcode TEXT,
      asaas_pix_payload TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    );
  `);

  // Seed admin
  const adminExists = db.prepare('SELECT id FROM admins WHERE email = ?').get(process.env.ADMIN_EMAIL || 'admin@krownk.com');
  if (!adminExists) {
    const { v4: uuidv4 } = require('uuid');
    const hash = bcrypt.hashSync(process.env.ADMIN_PASSWORD || 'admin123', 10);
    db.prepare('INSERT INTO admins (id, email, password, name) VALUES (?, ?, ?, ?)').run(
      uuidv4(), process.env.ADMIN_EMAIL || 'admin@krownk.com', hash, 'Admin KRØWNK'
    );
    console.log('✅ Admin criado:', process.env.ADMIN_EMAIL || 'admin@krownk.com');
  }

  // Seed categories
  const catCount = db.prepare('SELECT COUNT(*) as c FROM categories').get();
  if (catCount.c === 0) {
    const { v4: uuidv4 } = require('uuid');
    const cats = [
      { id: uuidv4(), name: 'Camisetas', slug: 'camisetas' },
      { id: uuidv4(), name: 'Moletons', slug: 'moletons' },
      { id: uuidv4(), name: 'Calças', slug: 'calcas' },
      { id: uuidv4(), name: 'Acessórios', slug: 'acessorios' },
    ];
    const ins = db.prepare('INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)');
    cats.forEach(c => ins.run(c.id, c.name, c.slug));
    console.log('✅ Categorias criadas');
  }

  // Default settings
  const defaults = [
    ['store_name', 'KRØWNK'],
    ['store_subtitle', 'Crown The Streets'],
    ['shipping_price', '25.00'],
    ['free_shipping_above', '299.00'],
    ['whatsapp', ''],
    ['instagram', ''],
  ];
  const setSetting = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  defaults.forEach(([k, v]) => setSetting.run(k, v));

  console.log('✅ Banco de dados inicializado');
}

initDb();

module.exports = db;
