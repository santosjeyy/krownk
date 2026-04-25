import React, { useEffect, useState } from 'react'
import { Eye, X } from 'lucide-react'
import { ordersApi } from '../services/api'
import { useToast } from '../hooks/useToast'
import { ToastContainer } from '../components/Toast'

const fmt = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const statusOptions = [
  { value: 'pending', label: 'Pendente' },
  { value: 'paid', label: 'Pago' },
  { value: 'processing', label: 'Processando' },
  { value: 'shipped', label: 'Enviado' },
  { value: 'delivered', label: 'Entregue' },
  { value: 'cancelled', label: 'Cancelado' },
]

const payLabels = { pix: 'PIX', credit_card: 'Cartão', boleto: 'Boleto' }

function OrderModal({ order, onClose, onStatusChange }) {
  const [status, setStatus] = useState(order.status)
  const [saving, setSaving] = useState(false)
  const { toasts, success, error } = useToast()
  const addr = order.customer_address || {}

  const save = async () => {
    setSaving(true)
    try {
      await ordersApi.updateStatus(order.id, status)
      success('Status atualizado')
      onStatusChange(order.id, status)
    } catch { error('Erro ao atualizar') } finally { setSaving(false) }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 500, overflowY: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px' }}>
      <ToastContainer toasts={toasts} />
      <div style={{ background: 'var(--black-2)', border: '1px solid rgba(245,197,24,0.15)', width: '100%', maxWidth: 640, padding: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
            Pedido #{order.id.slice(0, 8).toUpperCase()}
          </h2>
          <button onClick={onClose} style={{ color: 'var(--gray)' }}><X size={20} /></button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--gold)', letterSpacing: '0.2em', marginBottom: 8 }}>CLIENTE</div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{order.customer_name}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>{order.customer_email}</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>{order.customer_phone}</div>
          </div>
          <div>
            <div style={{ fontSize: '0.65rem', color: 'var(--gold)', letterSpacing: '0.2em', marginBottom: 8 }}>ENDEREÇO</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--white-dim)', lineHeight: 1.8 }}>
              {addr.street}, {addr.number} {addr.complement}<br />
              {addr.neighborhood} — {addr.city}/{addr.state}<br />
              CEP: {addr.cep}
            </div>
          </div>
        </div>

        <div style={{ marginBottom: 24 }}>
          <div style={{ fontSize: '0.65rem', color: 'var(--gold)', letterSpacing: '0.2em', marginBottom: 12 }}>ITENS</div>
          {order.items?.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)', fontSize: '0.85rem' }}>
              <div>
                <span style={{ color: 'var(--white)', fontWeight: 600 }}>{item.name}</span>
                {item.size && <span style={{ color: 'var(--gray)', marginLeft: 8 }}>Tam: {item.size}</span>}
                {item.color && <span style={{ color: 'var(--gray)', marginLeft: 8 }}>Cor: {item.color}</span>}
                <span style={{ color: 'var(--gray)', marginLeft: 8 }}>x{item.quantity}</span>
              </div>
              <span style={{ color: 'var(--gold)', fontWeight: 700 }}>{fmt(item.price * item.quantity)}</span>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, fontWeight: 700 }}>
            <span>Total</span>
            <span style={{ color: 'var(--gold)', fontSize: '1.1rem' }}>{fmt(order.total)}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12, borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 24 }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--white-dim)', whiteSpace: 'nowrap' }}>Status:</span>
          <select className="form-input form-select" value={status} onChange={e => setStatus(e.target.value)} style={{ flex: 1 }}>
            {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
          <button className="btn btn-gold btn-sm" onClick={save} disabled={saving}>{saving ? '...' : 'Salvar'}</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [viewing, setViewing] = useState(null)
  const [filterStatus, setFilterStatus] = useState('')
  const { toasts } = useToast()

  const load = () => {
    setLoading(true)
    ordersApi.adminList(filterStatus ? { status: filterStatus } : {})
      .then(r => setOrders(r.data))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [filterStatus])

  const handleStatusChange = (id, status) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o))
  }

  return (
    <div>
      <ToastContainer toasts={toasts} />
      {viewing && <OrderModal order={viewing} onClose={() => setViewing(null)} onStatusChange={handleStatusChange} />}

      <div className="admin-topbar">
        <h1 className="admin-page-title">Pedidos</h1>
        <select className="form-input form-select" value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{ width: 180 }}>
          <option value="">Todos os status</option>
          {statusOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">Pedidos ({orders.length})</div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray)' }}>Carregando...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Pagamento</th>
                <th>Total</th>
                <th>Status</th>
                <th>Data</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map(o => (
                <tr key={o.id}>
                  <td style={{ fontFamily: 'var(--font-body)', fontWeight: 700, color: 'var(--gold)' }}>#{o.id.slice(0, 8).toUpperCase()}</td>
                  <td>
                    <div style={{ fontWeight: 600, color: 'var(--white)' }}>{o.customer_name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>{o.customer_email}</div>
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>{payLabels[o.payment_method] || o.payment_method}</td>
                  <td style={{ fontWeight: 700 }}>{fmt(o.total)}</td>
                  <td>
                    <span className={`status-badge status-${o.status}`}>
                      {statusOptions.find(s => s.value === o.status)?.label || o.status}
                    </span>
                  </td>
                  <td style={{ fontSize: '0.8rem' }}>{new Date(o.created_at).toLocaleDateString('pt-BR')}</td>
                  <td>
                    <button className="btn btn-outline btn-sm" onClick={() => setViewing(o)}><Eye size={12} /></button>
                  </td>
                </tr>
              ))}
              {orders.length === 0 && (
                <tr><td colSpan={7} style={{ textAlign: 'center', padding: 48, color: 'var(--gray)' }}>Nenhum pedido encontrado</td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
