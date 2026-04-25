import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { productsApi } from '../services/api'
import ProductCard3D from '../components/ProductCard3D'

function Countdown() {
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 })

  useEffect(() => {
    function calc() {
      const diff = new Date('2026-05-08T00:00:00') - new Date()
      if (diff <= 0) {
        setTime({ d: 0, h: 0, m: 0, s: 0 })
        return
      }
      setTime({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      })
    }

    calc()
    const t = setInterval(calc, 1000)
    return () => clearInterval(t)
  }, [])

  const pad = n => String(n).padStart(2, '0')
  const units = [
    { val: pad(time.d), label: 'Dias' },
    { val: pad(time.h), label: 'Horas' },
    { val: pad(time.m), label: 'Min' },
    { val: pad(time.s), label: 'Seg' }
  ]

  return (
    <div style={{ display: 'flex', gap: 'clamp(8px,3vw,24px)', justifyContent: 'center', alignItems: 'flex-start', flexWrap: 'nowrap' }}>
      {units.map((u, i) => (
        <React.Fragment key={i}>
          {i > 0 && (
            <div style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 'clamp(2rem,6vw,4.5rem)',
              fontWeight: 900,
              color: 'rgba(245,197,24,0.3)',
              lineHeight: 1,
              marginTop: 'clamp(14px,3vw,26px)'
            }}>
              :
            </div>
          )}

          <div style={{ textAlign: 'center', minWidth: 60 }}>
            <div style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 'clamp(2.8rem,9vw,5.5rem)',
              fontWeight: 900,
              color: '#F5C518',
              lineHeight: 1,
              textShadow: '0 0 40px rgba(245,197,24,0.3)'
            }}>
              {u.val}
            </div>

            <div style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '0.62rem',
              fontWeight: 700,
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: '#888',
              marginTop: 10
            }}>
              {u.label}
            </div>
          </div>
        </React.Fragment>
      ))}
    </div>
  )
}

export default function Collections() {
  const [productsByCategory, setProductsByCategory] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    productsApi.list({ limit: 20 }).then(r => {
      const map = {}
      r.data.forEach(p => {
        const key = p.category_name || 'Outros'
        if (!map[key]) map[key] = []
        map[key].push(p)
      })
      setProductsByCategory(map)
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div style={{ paddingTop: 70, minHeight: '100vh' }}>
      {/* Drop banner with countdown */}
      <section style={{
        position: 'relative',
        overflow: 'hidden',
        minHeight: '55vh',
        background: 'linear-gradient(rgba(0,0,0,0.75) 0%, rgba(0,0,0,0.92) 100%), #0d0d0d',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '60px 24px',
        borderBottom: '1px solid rgba(245,197,24,0.15)',
      }}>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', pointerEvents: 'none' }}>
          <svg width="500" height="350" viewBox="0 0 48 34" fill="none" style={{ opacity: 0.03 }}>
            <polygon points="4,30 4,12 14,22 24,4 34,22 44,12 44,30" fill="#F5C518" />
            <rect x="4" y="30" width="40" height="4" rx="1" fill="#F5C518" />
          </svg>
        </div>

        <p style={{
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '0.62rem',
          fontWeight: 700,
          letterSpacing: '0.55em',
          textTransform: 'uppercase',
          color: '#F5C518',
          marginBottom: 10
        }}>
          Drop Limitado
        </p>

        <p style={{
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '0.82rem',
          color: '#aaa',
          marginBottom: 20
        }}>
          08 de Maio de 2026 · Inauguração Oficial
        </p>

        {/* TITULO ALTERADO */}
        <div style={{ marginBottom: 44 }}>
          <h1 style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 'clamp(2rem,7vw,4.5rem)',
            fontWeight: 900,
            color: '#f5f0e8',
            letterSpacing: '0.06em',
            marginBottom: 18
          }}>
            ORIGENS
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16 }}>
            <div style={{ width: 70, height: 2, background: 'rgba(245,197,24,0.8)' }}></div>

            <h2 style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 'clamp(0.85rem,2vw,1.2rem)',
              fontWeight: 700,
              color: '#F5C518',
              letterSpacing: '0.55em',
              textTransform: 'uppercase',
              margin: 0
            }}>
              GREED ROYALT COLLECTION
            </h2>

            <div style={{ width: 70, height: 2, background: 'rgba(245,197,24,0.8)' }}></div>
          </div>
        </div>

        <Countdown />

        <p style={{
          fontFamily: 'Montserrat, sans-serif',
          fontSize: '0.78rem',
          color: '#777',
          letterSpacing: '0.14em',
          marginTop: 36
        }}>
          Em breve · Seja o primeiro
        </p>
      </section>

      {/* Products by category */}
      <section style={{ padding: '80px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 64 }}>
            <p style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '0.6rem',
              fontWeight: 700,
              letterSpacing: '0.45em',
              textTransform: 'uppercase',
              color: '#F5C518',
              marginBottom: 12
            }}>
              Nossas Coleções
            </p>

            <h2 style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 'clamp(1.8rem,4vw,3rem)',
              fontWeight: 900
            }}>
              Explore o Universo KRØWNK
            </h2>

            <div style={{
              width: 56,
              height: 2,
              background: 'linear-gradient(90deg, transparent, #F5C518, transparent)',
              margin: '18px auto 0'
            }} />
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 60, color: '#666' }}>Carregando...</div>
        ) : Object.keys(productsByCategory).length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#666' }}>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '1.2rem', fontWeight: 700, marginBottom: 24 }}>
              Coleções em breve...
            </p>
            <Link to="/admin" className="btn btn-outline-gold btn-sm">Gerenciar Produtos →</Link>
          </div>
        ) : (
          Object.entries(productsByCategory).map(([catName, prods]) => (
            <div key={catName} style={{ marginBottom: 80 }}>
              <div className="container" style={{ marginBottom: 32 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <p style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: '0.62rem',
                      fontWeight: 700,
                      letterSpacing: '0.4em',
                      color: '#F5C518',
                      textTransform: 'uppercase',
                      marginBottom: 8
                    }}>
                      Coleção
                    </p>

                    <h3 style={{
                      fontFamily: 'Montserrat, sans-serif',
                      fontSize: 'clamp(1.5rem,3vw,2.2rem)',
                      fontWeight: 900
                    }}>
                      {catName}
                    </h3>
                  </div>

                  <Link to={`/produtos?categoria=${catName.toLowerCase()}`} className="btn btn-outline-gold btn-sm">
                    Ver todos <ArrowRight size={14} />
                  </Link>
                </div>
              </div>

              <div className="container">
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
                  {prods.slice(0, 4).map(p => <ProductCard3D key={p.id} product={p} />)}
                </div>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  )
}