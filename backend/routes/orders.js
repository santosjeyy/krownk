const router = require('express').Router();
const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/database');
const auth = require('../middleware/auth');

const asaas = axios.create({
  baseURL: process.env.ASAAS_BASE_URL || 'https://api.asaas.com/v3',
  headers: { 'access_token': process.env.ASAAS_API_KEY || '' }
});

// Helper: get or create Asaas customer
async function getOrCreateAsaasCustomer(customer) {
  const cpf = customer.cpf.replace(/\D/g, '');
  try {
    const search = await asaas.get(`/customers?cpfCnpj=${cpf}`);
    if (search.data.data && search.data.data.length > 0) return search.data.data[0].id;
  } catch {}
  const res = await asaas.post('/customers', {
    name: customer.name,
    cpfCnpj: cpf,
    email: customer.email,
    mobilePhone: customer.phone ? customer.phone.replace(/\D/g, '') : undefined,
  });
  return res.data.id;
}

// PUBLIC: create order + payment
router.post('/', async (req, res) => {
  try {
    const { customer, items, shipping, payment_method } = req.body;
    if (!customer || !items || items.length === 0) return res.status(400).json({ error: 'Dados inválidos' });

    const subtotal = items.reduce((acc, i) => acc + (i.price * i.quantity), 0);
    const total = subtotal + (shipping || 0);
    const orderId = uuidv4();

    let asaasPaymentId = null, invoiceUrl = null, pixQrCode = null, pixPayload = null;

    // Only call Asaas if API key is configured
    if (process.env.ASAAS_API_KEY && process.env.ASAAS_API_KEY !== 'COLE_SUA_API_KEY_DO_ASAAS_AQUI') {
      try {
        const customerId = await getOrCreateAsaasCustomer(customer);
        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + 1);
        const dueDateStr = dueDate.toISOString().split('T')[0];

        const methodMap = { pix: 'PIX', credit_card: 'CREDIT_CARD', boleto: 'BOLETO' };
        const paymentData = {
          customer: customerId,
          billingType: methodMap[payment_method] || 'PIX',
          value: total,
          dueDate: dueDateStr,
          description: `Pedido KRØWNK #${orderId.slice(0, 8).toUpperCase()}`,
          externalReference: orderId,
        };

        const paymentRes = await asaas.post('/payments', paymentData);
        asaasPaymentId = paymentRes.data.id;
        invoiceUrl = paymentRes.data.invoiceUrl || paymentRes.data.bankSlipUrl;

        if (payment_method === 'pix') {
          const pixRes = await asaas.get(`/payments/${asaasPaymentId}/pixQrCode`);
          pixQrCode = pixRes.data.encodedImage;
          pixPayload = pixRes.data.payload;
        }
      } catch (asaasErr) {
        console.error('Asaas error:', asaasErr.response?.data || asaasErr.message);
      }
    }

    db.prepare(`INSERT INTO orders (id, customer_name, customer_email, customer_phone, customer_cpf, customer_address, items, subtotal, shipping, total, status, payment_method, asaas_payment_id, asaas_invoice_url, asaas_pix_qrcode, asaas_pix_payload)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .run(orderId, customer.name, customer.email, customer.phone || '', customer.cpf || '', JSON.stringify(customer.address || {}),
        JSON.stringify(items), subtotal, shipping || 0, total, 'pending', payment_method || 'pix',
        asaasPaymentId, invoiceUrl, pixQrCode, pixPayload);

    res.status(201).json({ orderId, total, asaasPaymentId, invoiceUrl, pixQrCode, pixPayload, message: 'Pedido criado com sucesso!' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: e.message });
  }
});

// PUBLIC: get order status
router.get('/:id', (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });
  res.json({ ...order, items: JSON.parse(order.items), customer_address: JSON.parse(order.customer_address || '{}') });
});

// ASAAS WEBHOOK
router.post('/webhook/asaas', (req, res) => {
  const { event, payment } = req.body;
  if (!payment?.externalReference) return res.sendStatus(200);
  const statusMap = {
    'PAYMENT_CONFIRMED': 'paid',
    'PAYMENT_RECEIVED': 'paid',
    'PAYMENT_OVERDUE': 'overdue',
    'PAYMENT_DELETED': 'cancelled',
    'PAYMENT_REFUNDED': 'refunded',
  };
  const newStatus = statusMap[event];
  if (newStatus) {
    db.prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(newStatus, payment.externalReference);
  }
  res.sendStatus(200);
});

// ADMIN: list orders
router.get('/admin/all', auth, (req, res) => {
  const { status, limit = 50, offset = 0 } = req.query;
  let q = 'SELECT * FROM orders';
  const params = [];
  if (status) { q += ' WHERE status = ?'; params.push(status); }
  q += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));
  const orders = db.prepare(q).all(...params).map(o => ({ ...o, items: JSON.parse(o.items), customer_address: JSON.parse(o.customer_address || '{}') }));
  res.json(orders);
});

// ADMIN: update order status
router.put('/:id/status', auth, (req, res) => {
  const { status } = req.body;
  db.prepare('UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(status, req.params.id);
  res.json({ message: 'Status atualizado' });
});

module.exports = router;
