import React, { useRef, useState, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'

export default function ProductCard3D({ product }) {
  const cardRef = useRef()
  const glareRef = useRef()
  const [hovered, setHovered] = useState(false)
  const [imgError, setImgError] = useState(false)
  const { addItem } = useCart()

  const fmt = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : null

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const dx = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2)
    const dy = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2)
    cardRef.current.style.transform = `perspective(900px) rotateX(${-dy * 14}deg) rotateY(${dx * 14}deg) scale3d(1.04,1.04,1.04)`
    if (glareRef.current) {
      glareRef.current.style.background = `radial-gradient(circle at ${(dx + 1) / 2 * 100}% ${(dy + 1) / 2 * 100}%, rgba(245,197,24,0.22) 0%, transparent 65%)`
    }
  }, [])

  const handleMouseLeave = useCallback(() => {
    if (!cardRef.current) return
    cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)'
    if (glareRef.current) glareRef.current.style.background = 'transparent'
    setHovered(false)
  }, [])

  const handleQuickAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, product.sizes?.[0] || '', product.colors?.[0] || '', 1)
  }

  // Use first valid image URL
  const imgSrc = product.images?.[0] || null

  return (
    <Link to={`/produto/${product.slug || product.id}`} style={{ display: 'block', textDecoration: 'none' }}>
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          position: 'relative', borderRadius: 6, overflow: 'hidden',
          background: '#111',
          border: hovered ? '1px solid rgba(245,197,24,0.5)' : '1px solid rgba(255,255,255,0.06)',
          cursor: 'pointer',
          transition: 'transform 0.08s ease, border-color 0.3s ease, box-shadow 0.3s ease',
          boxShadow: hovered
            ? '0 24px 60px rgba(0,0,0,0.7), 0 0 40px rgba(245,197,24,0.18)'
            : '0 8px 24px rgba(0,0,0,0.4)',
          willChange: 'transform', transformStyle: 'preserve-3d',
        }}
      >
        {/* Image */}
        <div style={{ position: 'relative', aspectRatio: '3/4', overflow: 'hidden', background: '#1a1a1a' }}>
          {imgSrc && !imgError ? (
            <img
              src={imgSrc}
              alt={product.name}
              onError={() => setImgError(true)}
              style={{
                width: '100%', height: '100%', objectFit: 'cover',
                transition: 'transform 0.6s cubic-bezier(.4,0,.2,1)',
                transform: hovered ? 'scale(1.08)' : 'scale(1)',
              }}
            />
          ) : (
            /* Stylish placeholder when image fails */
            <div style={{
              width: '100%', height: '100%',
              background: 'linear-gradient(135deg, #1a1a1a 0%, #111 100%)',
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center', gap: 16,
            }}>
              <svg width="60" height="44" viewBox="0 0 48 34" fill="none">
                <polygon points="4,30 4,12 14,22 24,4 34,22 44,12 44,30" fill="none" stroke="#F5C518" strokeWidth="2.5" strokeLinejoin="round"/>
                <rect x="4" y="30" width="40" height="4" rx="1" fill="#F5C518"/>
                <circle cx="4" cy="12" r="2.5" fill="#F5C518"/>
                <circle cx="24" cy="4" r="2.5" fill="#F5C518"/>
                <circle cx="44" cy="12" r="2.5" fill="#F5C518"/>
              </svg>
              <div style={{ textAlign: 'center', padding: '0 16px' }}>
                <div style={{ fontFamily: 'Montserrat,sans-serif', fontSize: '0.75rem', fontWeight: 900, color: '#F5C518', letterSpacing: '0.15em', marginBottom: 6 }}>
                  KR&#216;WNK
                </div>
                <div style={{ fontFamily: 'Montserrat,sans-serif', fontSize: '0.6rem', color: '#444', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  {product.name?.split(' ').slice(2).join(' ').substring(0, 20)}
                </div>
              </div>
            </div>
          )}

          {/* Glare overlay */}
          <div ref={glareRef} style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            transition: 'background 0.12s ease', zIndex: 2,
          }} />

          {/* Badge */}
          {discount ? (
            <div style={{
              position: 'absolute', top: 12, left: 12, background: '#F5C518',
              color: '#0a0a0a', fontFamily: 'Montserrat,sans-serif',
              fontSize: '0.58rem', fontWeight: 800, letterSpacing: '0.1em',
              padding: '4px 10px', zIndex: 3,
            }}>-{discount}%</div>
          ) : (
            <div style={{
              position: 'absolute', top: 12, left: 12, background: '#F5C518',
              color: '#0a0a0a', fontFamily: 'Montserrat,sans-serif',
              fontSize: '0.58rem', fontWeight: 800, letterSpacing: '0.1em',
              padding: '4px 10px', zIndex: 3,
            }}>NOVO</div>
          )}

          {/* Quick add */}
          <button
            onClick={handleQuickAdd}
            style={{
              position: 'absolute', bottom: 0, left: 0, right: 0,
              background: '#F5C518', color: '#0a0a0a', border: 'none',
              cursor: 'pointer', fontFamily: 'Montserrat,sans-serif',
              fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.2em',
              textTransform: 'uppercase', padding: '13px',
              opacity: hovered ? 1 : 0,
              transform: hovered ? 'translateY(0)' : 'translateY(100%)',
              transition: 'opacity 0.3s, transform 0.3s', zIndex: 4,
            }}
          >+ Adicionar ao Carrinho</button>
        </div>

        {/* Info */}
        <div style={{ padding: '14px 14px 18px' }}>
          <div style={{
            fontFamily: 'Montserrat,sans-serif', fontSize: '0.82rem',
            fontWeight: 600, color: '#f5f0e8', lineHeight: 1.35,
            marginBottom: 8, whiteSpace: 'nowrap', overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>{product.name}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: 'Montserrat,sans-serif', fontSize: '1rem', fontWeight: 800, color: '#F5C518' }}>
              {fmt(product.price)}
            </span>
            {product.original_price && (
              <span style={{ fontSize: '0.78rem', color: '#555', textDecoration: 'line-through', fontFamily: 'Montserrat,sans-serif' }}>
                {fmt(product.original_price)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  )
}
