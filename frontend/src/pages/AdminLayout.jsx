import React, { useState } from 'react'
import { NavLink, useNavigate, Outlet } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingBag, Settings, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/Logo'

const navItems = [
  { to: '/admin', icon: <LayoutDashboard size={16} />, label: 'Dashboard', end: true },
  { to: '/admin/produtos', icon: <Package size={16} />, label: 'Produtos' },
  { to: '/admin/pedidos', icon: <ShoppingBag size={16} />, label: 'Pedidos' },
  { to: '/admin/configuracoes', icon: <Settings size={16} />, label: 'Configurações' },
]

export default function AdminLayout() {
  const { logout, admin } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => { logout(); navigate('/admin/login') }

  return (
    <div className="admin-layout">
      {/* Mobile toggle */}
      <button
        onClick={() => setMobileOpen(v => !v)}
        style={{ position: 'fixed', top: 16, left: 16, zIndex: 300, display: 'none', background: 'var(--black-2)', border: '1px solid rgba(245,197,24,0.2)', color: 'var(--white)', padding: 8, borderRadius: 4 }}
        className="admin-mobile-toggle"
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {mobileOpen && (
        <div
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 199 }}
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`admin-sidebar ${mobileOpen ? 'mobile-open' : ''}`}>
        <div className="admin-logo">
          <Logo />
          <div style={{ marginTop: 12, fontSize: '0.65rem', color: 'var(--gray)', letterSpacing: '0.15em' }}>
            Olá, {admin?.name?.split(' ')[0]}
          </div>
        </div>

        <nav className="admin-nav">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '16px 24px', borderTop: '1px solid rgba(255,255,255,0.04)' }}>
          <NavLink
            to="/"
            className="admin-nav-item"
            style={{ marginBottom: 4 }}
            onClick={() => setMobileOpen(false)}
          >
            <Package size={16} />
            Ver Loja
          </NavLink>
          <button className="admin-nav-item" style={{ width: '100%', color: 'var(--red)' }} onClick={handleLogout}>
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>

      <style>{`
        @media (max-width: 768px) {
          .admin-mobile-toggle { display: flex !important; }
        }
      `}</style>
    </div>
  )
}
