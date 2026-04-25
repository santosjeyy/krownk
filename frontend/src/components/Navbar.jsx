import React, { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ShoppingBag, Menu, X } from 'lucide-react'
import { Logo } from './Logo'
import { useCart } from '../context/CartContext'
import CartSidebar from './CartSidebar'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { count, isOpen, setIsOpen } = useCart()
  const location = useLocation()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', fn)
    return () => window.removeEventListener('scroll', fn)
  }, [])

  useEffect(() => { setMenuOpen(false) }, [location])

  const navLinks = [
    { label: 'Início', to: '/' },
    { label: 'Produtos', to: '/produtos' },
    { label: 'Coleções', to: '/colecoes' },
    { label: 'Sobre', to: '/sobre' },
  ]

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="navbar-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button className="hamburger" onClick={() => setMenuOpen(v => !v)} aria-label="Menu">
              {menuOpen ? <X size={20} color="var(--white)" /> : <>
                <span /><span /><span />
              </>}
            </button>
          </div>

          <Logo />

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ul className="nav-links">
              {navLinks.map(l => (
                <li key={l.to}>
                  <Link to={l.to} className={location.pathname === l.to ? 'active' : ''}>{l.label}</Link>
                </li>
              ))}
            </ul>
            <div className="nav-actions">
              <button className="nav-icon-btn" onClick={() => setIsOpen(true)} aria-label="Carrinho">
                <ShoppingBag size={20} />
                {count > 0 && <span className="cart-badge">{count}</span>}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className={`mobile-menu ${menuOpen ? 'open' : ''}`}>
        <nav className="mobile-nav-links">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to}>{l.label}</Link>
          ))}
        </nav>
      </div>
      {menuOpen && <div style={{ position: 'fixed', inset: 0, zIndex: 998 }} onClick={() => setMenuOpen(false)} />}

      <CartSidebar />
    </>
  )
}
