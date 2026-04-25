import React, { useEffect, useState } from 'react'
import { statsApi } from '../services/api'

const fmt = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const statusLabels = {
  pending: 'Pendente', paid: 'Pago', processing: 'Processando',
  shipped: 'Enviado', delivered: 'Entregue', cancelled: 'Cancelado'
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    statsApi.get().then(r => setStats(r.data)).finally(() => setLoading(false))
  }, [])

  if (loading) return <div style={{ color: 'var(--gray)', textAlign: 'center', padding: 80 }}>Carregando...</div>

  return (
    <div>
      <div className="admin-topbar">
        <h1 className="admin-page-title">Dashboard</h1>
        <span style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>{new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
      </div>

      <div className="stats-grid">
        {[
          { label: 'Total de Pedidos', value: stats?.totalOrders || 0, gold: false },
          { label: 'Receita Total', value: fmt(stats?.totalRevenue || 0), gold: true },
          { label: 'Pedidos Pendentes', value: stats?.pendingOrders || 0, gold: false },
          { label: 'Produtos Ativos', value: stats?.totalProducts || 0, gold: false },
        ].map((s, i) => (
          <div key={i} className="stat-card">
            <div className="stat-label">{s.label}</div>
            <div className={`stat-value ${s.gold ? 'gold' : ''}`}>{s.value}</div>
          </div>
        ))}
      </div>

      <div className="admin-card">
        <div className="admin-card-title">Pedidos Recentes</div>
        {stats?.recentOrders?.length === 0 ? (
          <p style={{ color: 'var(--gray)', textAlign: 'center', padding: '40px 0', fontSize: '0.875rem' }}>Nenhum pedido ainda</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Pedido</th>
                <th>Cliente</th>
                <th>Total</th>
                <th>Status</th>
                <th>Data</th>
              </tr>
            </thead>
            <tbody>
              {stats?.recentOrders?.map(o => (
                <tr key={o.id}>
                  <td style={{ fontFamily: 'var(--font-body)', fontWeight: 600, color: 'var(--gold)' }}>
                    #{o.id.slice(0, 8).toUpperCase()}
                  </td>
                  <td>{o.customer_name}</td>
                  <td style={{ fontWeight: 600 }}>{fmt(o.total)}</td>
                  <td>
                    <span className={`status-badge status-${o.status}`}>
                      {statusLabels[o.status] || o.status}
                    </span>
                  </td>
                  <td>{new Date(o.created_at).toLocaleDateString('pt-BR')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
