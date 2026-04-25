const router = require('express').Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

// Categories
const catRouter = require('express').Router();

catRouter.get('/', (req, res) => {
  res.json(db.prepare('SELECT * FROM categories ORDER BY name').all());
});
catRouter.post('/', auth, (req, res) => {
  const { name } = req.body;
  const slug = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-');
  const id = uuidv4();
  db.prepare('INSERT INTO categories (id, name, slug) VALUES (?, ?, ?)').run(id, name, slug);
  res.status(201).json({ id, name, slug });
});
catRouter.delete('/:id', auth, (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ message: 'Categoria removida' });
});

// Settings
const settingsRouter = require('express').Router();

settingsRouter.get('/', (req, res) => {
  const rows = db.prepare('SELECT * FROM settings').all();
  const settings = {};
  rows.forEach(r => settings[r.key] = r.value);
  res.json(settings);
});
settingsRouter.put('/', auth, (req, res) => {
  const entries = Object.entries(req.body);
  const upsert = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  const tx = db.transaction(() => entries.forEach(([k, v]) => upsert.run(k, v)));
  tx();
  res.json({ message: 'Configurações salvas' });
});

// Dashboard stats
const statsRouter = require('express').Router();
statsRouter.get('/', auth, (req, res) => {
  const totalOrders = db.prepare("SELECT COUNT(*) as c FROM orders").get().c;
  const totalRevenue = db.prepare("SELECT COALESCE(SUM(total),0) as s FROM orders WHERE status IN ('paid','processing','shipped')").get().s;
  const pendingOrders = db.prepare("SELECT COUNT(*) as c FROM orders WHERE status = 'pending'").get().c;
  const totalProducts = db.prepare("SELECT COUNT(*) as c FROM products WHERE active = 1").get().c;
  const recentOrders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC LIMIT 5").all()
    .map(o => ({ ...o, items: JSON.parse(o.items) }));
  res.json({ totalOrders, totalRevenue, pendingOrders, totalProducts, recentOrders });
});

module.exports = { catRouter, settingsRouter, statsRouter };
