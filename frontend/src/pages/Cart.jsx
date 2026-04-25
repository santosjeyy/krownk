import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, Tag, MapPin, ArrowRight } from 'lucide-react'
import { useCart } from '../context/CartContext'

const fmt = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function Cart() {
  const { items, removeItem, updateQty, total, clearCart } = useCart()
  const navigate = useNavigate()
  const [coupon, setCoupon] = useState('')
  const [couponMsg, setCouponMsg] = useState('')
  const [discount, setDiscount] = useState(0)
  const [cep, setCep] = useState('')
  const [shipping, setShipping] = useState(total >= 299 ? 0 : 25)

  const calcShipping = () => {
    const clean = cep.replace(/\D/g, '')
    if (clean.length !== 8) { setCouponMsg('CEP inválido'); return }
    setShipping(total >= 299 ? 0 : 25)
    setCouponMsg('Frete calculado!')
  }

  const applyCoupon = () => {
    // placeholder — hook up to backend if desired
    if (coupon.toUpperCase() === 'KROWNK10') {
      setDiscount(total * 0.1)
      setCouponMsg('Cupom aplicado! 10% de desconto')
    } else {
      setDiscount(0)
      setCouponMsg('Cupom inválido')
    }
  }

  const finalTotal = total - discount + shipping

  if (items.length === 0) {
    return (
      <div style={{ paddingTop: 100, minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, textAlign: 'center', padding: '100px 24px' }}>
        <div style={{ fontSize: '4rem' }}>🛍️</div>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700 }}>Seu carrinho está vazio</h1>
        <p style={{ color: 'var(--white-dim)', fontFamily: 'var(--font-ui)' }}>Explore nossa coleção e adicione produtos incríveis</p>
        <Link to="/produtos" className="btn btn-gold btn-lg">Explorar Produtos <ArrowRight size={16} /></Link>
      </div>
    )
  }

  return (
    <div style={{ paddingTop: 100, minHeight: '100vh', paddingBottom: 80 }}>
      <div className="container">
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,5vw,2.5rem)', fontWeight: 700, marginBottom: 40 }}>
          CARRINHO
        </h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 32, alignItems: 'start' }}>
          {/* Items */}
          <div>
            {items.map(item => (
              <div key={item.key} style={{ display: 'flex', gap: 20, padding: '24px', background: 'var(--black-2)', border: '1px solid rgba(255,255,255,0.04)', marginBottom: 12 }}>
                {/* Image */}
                <div style={{ width: 100, height: 100, flexShrink: 0, background: 'var(--black-3)', overflow: 'hidden' }}>
                  {item.product.images?.[0]
                    ? <img src={item.product.images[0]} alt={item.product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    : null
                  }
                </div>

                {/* Info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: '1rem', color: 'var(--white)', marginBottom: 6, lineHeight: 1.3 }}>
                    {item.product.name}
                  </div>
                  {item.size && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray)', marginBottom: 12 }}>
                      Tam: <strong style={{ color: 'var(--white-dim)' }}>{item.size}</strong>
                      {item.color && <> · Cor: <strong style={{ color: 'var(--white-dim)' }}>{item.color}</strong></>}
                    </div>
                  )}
                  <div style={{ color: 'var(--gold)', fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '1.1rem', marginBottom: 16 }}>
                    {fmt(item.price)}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {/* Qty */}
                    <div style={{ display: 'flex', alignItems: 'center', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <button
                        onClick={() => updateQty(item.key, item.quantity - 1)}
                        style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--white-dim)', cursor: 'pointer', background: 'none', border: 'none', transition: 'color 0.2s' }}
                        onMouseOver={e => e.currentTarget.style.color = 'var(--gold)'}
                        onMouseOut={e => e.currentTarget.style.color = 'var(--white-dim)'}
                      ><Minus size={14} /></button>
                      <span style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.95rem', borderLeft: '1px solid rgba(255,255,255,0.08)', borderRight: '1px solid rgba(255,255,255,0.08)' }}>
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(item.key, item.quantity + 1)}
                        style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--white-dim)', cursor: 'pointer', background: 'none', border: 'none', transition: 'color 0.2s' }}
                        onMouseOver={e => e.currentTarget.style.color = 'var(--gold)'}
                        onMouseOut={e => e.currentTarget.style.color = 'var(--white-dim)'}
                      ><Plus size={14} /></button>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <span style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '1rem' }}>
                        {fmt(item.price * item.quantity)}
                      </span>
                      <button
                        onClick={() => removeItem(item.key)}
                        style={{ color: 'var(--gray)', cursor: 'pointer', background: 'none', border: 'none', transition: 'color 0.2s', display: 'flex', alignItems: 'center' }}
                        onMouseOver={e => e.currentTarget.style.color = 'var(--red)'}
                        onMouseOut={e => e.currentTarget.style.color = 'var(--gray)'}
                      ><Trash2 size={16} /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
              <Link to="/produtos" className="btn btn-outline btn-sm">← Continuar comprando</Link>
              <button className="btn btn-sm" style={{ border: '1px solid rgba(192,57,43,0.3)', color: 'var(--red)' }} onClick={clearCart}>
                Limpar carrinho
              </button>
            </div>
          </div>

          {/* Summary */}
          <div>
            {/* Coupon */}
            <div style={{ background: 'var(--black-2)', border: '1px solid rgba(255,255,255,0.05)', padding: 24, marginBottom: 16 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--white-dim)', marginBottom: 12 }}>
                <Tag size={14} style={{ display: 'inline', marginRight: 8 }} />
                Cupom de Desconto
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="form-input"
                  value={coupon}
                  onChange={e => setCoupon(e.target.value)}
                  placeholder="Código do cupom"
                  style={{ flex: 1, fontSize: '0.875rem' }}
                  onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                />
                <button className="btn btn-outline-gold btn-sm" onClick={applyCoupon}>Aplicar</button>
              </div>
              {couponMsg && (
                <p style={{ fontSize: '0.75rem', marginTop: 8, color: discount > 0 ? 'var(--green)' : 'var(--red)' }}>
                  {couponMsg}
                </p>
              )}
            </div>

            {/* Shipping calc */}
            <div style={{ background: 'var(--black-2)', border: '1px solid rgba(255,255,255,0.05)', padding: 24, marginBottom: 16 }}>
              <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.7rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'var(--white-dim)', marginBottom: 12 }}>
                <MapPin size={14} style={{ display: 'inline', marginRight: 8 }} />
                Calcular Frete
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  className="form-input"
                  value={cep}
                  onChange={e => setCep(e.target.value.replace(/\D/g,'').slice(0,8).replace(/(\d{5})(\d)/,'$1-$2'))}
                  placeholder="00000-000"
                  style={{ flex: 1, fontSize: '0.875rem' }}
                />
                <button className="btn btn-outline-gold btn-sm" onClick={calcShipping}>OK</button>
              </div>
              {total >= 299 && (
                <p style={{ fontSize: '0.75rem', marginTop: 8, color: 'var(--green)' }}>
                  🎉 Frete grátis para o seu pedido!
                </p>
              )}
            </div>

            {/* Totals */}
            <div style={{ background: 'var(--black-2)', border: '1px solid rgba(255,255,255,0.05)', padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--white-dim)', marginBottom: 10 }}>
                <span>Subtotal</span><span>{fmt(total)}</span>
              </div>
              {discount > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--green)', marginBottom: 10 }}>
                  <span>Desconto</span><span>-{fmt(discount)}</span>
                </div>
              )}
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: 'var(--white-dim)', marginBottom: 16 }}>
                <span>Frete</span>
                <span style={{ color: shipping === 0 ? 'var(--green)' : 'inherit' }}>
                  {shipping === 0 ? 'GRÁTIS' : fmt(shipping)}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16, fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '1.1rem' }}>
                <span>Total</span>
                <span style={{ color: 'var(--gold)', fontSize: '1.3rem' }}>{fmt(finalTotal)}</span>
              </div>

              <button className="btn btn-gold btn-full btn-lg" style={{ marginTop: 20 }} onClick={() => navigate('/checkout')}>
                Finalizar Compra <ArrowRight size={16} />
              </button>

              <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
                {['PIX', 'Cartão de Crédito', 'Boleto'].map(m => (
                  <div key={m} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.75rem', color: 'var(--gray)' }}>
                    <div style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--gold)' }} />
                    {m}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile responsive */}
      <style>{`
        @media (max-width: 768px) {
          .cart-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  )
}
