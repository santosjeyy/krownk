import React from 'react'
import { Link } from 'react-router-dom'
import { X, Minus, Plus, ShoppingBag } from 'lucide-react'
import { useCart } from '../context/CartContext'

export default function CartSidebar() {
  const { items, removeItem, updateQty, total, isOpen, setIsOpen } = useCart()

  const fmt = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const shipping = total >= 299 ? 0 : 25

  return (
    <>
      <div className={`cart-overlay ${isOpen ? 'open' : ''}`} onClick={() => setIsOpen(false)} />
      <aside className={`cart-sidebar ${isOpen ? 'open' : ''}`}>
        <div className="cart-header">
          <h2 className="cart-title">Carrinho</h2>
          <button className="cart-close" onClick={() => setIsOpen(false)}><X size={20} /></button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag size={48} className="cart-empty-icon" />
              <p style={{ fontFamily: 'var(--font-body)', fontSize: '0.9rem' }}>Seu carrinho está vazio</p>
              <button className="btn btn-outline-gold btn-sm" onClick={() => setIsOpen(false)}>Explorar produtos</button>
            </div>
          ) : items.map(item => (
            <div key={item.key} className="cart-item">
              {item.product.images?.[0]
                ? <img src={item.product.images[0]} alt={item.product.name} className="cart-item-img" />
                : <div className="cart-item-img" style={{ background: 'var(--black-3)' }} />
              }
              <div className="cart-item-info">
                <div className="cart-item-name">{item.product.name}</div>
                <div className="cart-item-variant">
                  {item.size && `Tamanho: ${item.size}`}
                  {item.color && item.size && ' · '}
                  {item.color && `Cor: ${item.color}`}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="cart-item-qty">
                    <button className="cart-qty-btn" onClick={() => updateQty(item.key, item.quantity - 1)}><Minus size={14} /></button>
                    <span className="cart-item-qty-val">{item.quantity}</span>
                    <button className="cart-qty-btn" onClick={() => updateQty(item.key, item.quantity + 1)}><Plus size={14} /></button>
                  </div>
                  <span className="cart-item-price">{fmt(item.price * item.quantity)}</span>
                </div>
                <button className="cart-item-remove" onClick={() => removeItem(item.key)}>remover</button>
              </div>
            </div>
          ))}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-totals">
              <div className="cart-total-row"><span>Subtotal</span><span>{fmt(total)}</span></div>
              <div className="cart-total-row">
                <span>Frete</span>
                <span>{shipping === 0 ? '🎉 Grátis' : fmt(shipping)}</span>
              </div>
              {total < 299 && (
                <div style={{ fontSize: '0.7rem', color: 'var(--gold)', marginTop: 4 }}>
                  Faltam {fmt(299 - total)} para frete grátis
                </div>
              )}
              <div className="cart-total-final">
                <span>Total</span>
                <span>{fmt(total + shipping)}</span>
              </div>
            </div>
            <Link to="/checkout" onClick={() => setIsOpen(false)}>
              <button className="btn btn-gold btn-full">Finalizar Compra</button>
            </Link>
            <button className="btn btn-outline btn-full" style={{ marginTop: 8 }} onClick={() => setIsOpen(false)}>
              Continuar Comprando
            </button>
          </div>
        )}
      </aside>
    </>
  )
}
