const router = require('express').Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, '../uploads');
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});
const upload = multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });

function slugify(text) {
  return text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

// PUBLIC: list active products
router.get('/', (req, res) => {
  const { category, featured, search, limit = 50, offset = 0 } = req.query;
  let q = 'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.active = 1';
  const params = [];
  if (category) { q += ' AND c.slug = ?'; params.push(category); }
  if (featured) { q += ' AND p.featured = 1'; }
  if (search) { q += ' AND (p.name LIKE ? OR p.description LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
  q += ' ORDER BY p.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));
  const products = db.prepare(q).all(...params).map(p => ({ ...p, images: JSON.parse(p.images || '[]'), sizes: JSON.parse(p.sizes || '[]'), colors: JSON.parse(p.colors || '[]') }));
  res.json(products);
});

// PUBLIC: get single product by slug or id
router.get('/:idOrSlug', (req, res) => {
  const { idOrSlug } = req.params;
  let p = db.prepare('SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.slug = ? AND p.active = 1').get(idOrSlug);
  if (!p) p = db.prepare('SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ? AND p.active = 1').get(idOrSlug);
  if (!p) return res.status(404).json({ error: 'Produto não encontrado' });
  res.json({ ...p, images: JSON.parse(p.images || '[]'), sizes: JSON.parse(p.sizes || '[]'), colors: JSON.parse(p.colors || '[]') });
});

// ADMIN: list ALL products
router.get('/admin/all', auth, (req, res) => {
  const products = db.prepare('SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC').all()
    .map(p => ({ ...p, images: JSON.parse(p.images || '[]'), sizes: JSON.parse(p.sizes || '[]'), colors: JSON.parse(p.colors || '[]') }));
  res.json(products);
});

// ADMIN: create product
router.post('/', auth, upload.array('images', 10), (req, res) => {
  try {
    const { name, description, price, original_price, category_id, sizes, colors, featured, active, stock } = req.body;
    const id = uuidv4();
    let slug = slugify(name);
    const existing = db.prepare('SELECT id FROM products WHERE slug = ?').get(slug);
    if (existing) slug = `${slug}-${id.slice(0, 6)}`;
    const images = req.files ? req.files.map(f => `/uploads/${f.filename}`) : [];
    db.prepare(`INSERT INTO products (id, name, slug, description, price, original_price, category_id, sizes, colors, images, featured, active, stock)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(id, name, slug, description || '', Number(price), original_price ? Number(original_price) : null, category_id || null,
        sizes || '[]', colors || '[]', JSON.stringify(images), featured === 'true' ? 1 : 0, active === 'false' ? 0 : 1, Number(stock) || 0);
    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.status(201).json({ ...product, images: JSON.parse(product.images), sizes: JSON.parse(product.sizes), colors: JSON.parse(product.colors) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ADMIN: update product
router.put('/:id', auth, upload.array('images', 10), (req, res) => {
  try {
    const { id } = req.params;
    const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Produto não encontrado' });
    const { name, description, price, original_price, category_id, sizes, colors, featured, active, stock, keep_images } = req.body;
    let images = keep_images ? JSON.parse(keep_images) : JSON.parse(existing.images);
    if (req.files && req.files.length > 0) {
      const newImgs = req.files.map(f => `/uploads/${f.filename}`);
      images = [...images, ...newImgs];
    }
    let slug = existing.slug;
    if (name && name !== existing.name) {
      slug = slugify(name);
      const dup = db.prepare('SELECT id FROM products WHERE slug = ? AND id != ?').get(slug, id);
      if (dup) slug = `${slug}-${id.slice(0, 6)}`;
    }
    db.prepare(`UPDATE products SET name=?, slug=?, description=?, price=?, original_price=?, category_id=?, sizes=?, colors=?, images=?, featured=?, active=?, stock=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`)
      .run(name || existing.name, slug, description ?? existing.description, price ? Number(price) : existing.price,
        original_price ? Number(original_price) : existing.original_price, category_id || existing.category_id,
        sizes || existing.sizes, colors || existing.colors, JSON.stringify(images),
        featured !== undefined ? (featured === 'true' ? 1 : 0) : existing.featured,
        active !== undefined ? (active === 'false' ? 0 : 1) : existing.active,
        stock !== undefined ? Number(stock) : existing.stock, id);
    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json({ ...updated, images: JSON.parse(updated.images), sizes: JSON.parse(updated.sizes), colors: JSON.parse(updated.colors) });
  } catch (e) { res.status(500).json({ error: e.message }); }
});

// ADMIN: delete product
router.delete('/:id', auth, (req, res) => {
  const p = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Produto não encontrado' });
  const imgs = JSON.parse(p.images || '[]');
  imgs.forEach(img => {
    const fp = path.join(__dirname, '..', img);
    if (fs.existsSync(fp)) fs.unlinkSync(fp);
  });
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ message: 'Produto deletado' });
});

// ADMIN: remove single image
router.delete('/:id/image', auth, (req, res) => {
  const { imageUrl } = req.body;
  const p = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!p) return res.status(404).json({ error: 'Produto não encontrado' });
  let images = JSON.parse(p.images || '[]');
  images = images.filter(i => i !== imageUrl);
  const fp = path.join(__dirname, '..', imageUrl);
  if (fs.existsSync(fp)) fs.unlinkSync(fp);
  db.prepare('UPDATE products SET images = ? WHERE id = ?').run(JSON.stringify(images), p.id);
  res.json({ message: 'Imagem removida', images });
});

module.exports = router;
