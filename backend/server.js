require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

// CORS
app.use(cors({
  origin: [
    process.env.FRONTEND_URL || 'http://localhost:3000',
    'http://localhost:5173'
  ],
  credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));

const { catRouter, settingsRouter, statsRouter } = require('./routes/misc');
app.use('/api/categories', catRouter);
app.use('/api/settings', settingsRouter);
app.use('/api/stats', statsRouter);

// ASAAS ROUTES (PIX / QRCODE)
app.use('/api/asaas', require('./routes/asaasRoutes'));

// Health
app.get('/api/health', (req, res) => res.json({ status: 'ok', version: '1.0.0' }));

app.listen(PORT, () => {
  console.log(`\n🚀 KRØWNK Backend rodando na porta ${PORT}`);
  console.log(`📦 API: http://localhost:${PORT}/api`);
  console.log(`🖼️  Uploads: http://localhost:${PORT}/uploads\n`);
});