import React, { useEffect, useState, useRef, useCallback, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Truck, RefreshCw, Star } from 'lucide-react'
import { productsApi, categoriesApi } from '../services/api'
import ProductCard3D from '../components/ProductCard3D'
import LaunchCountdown from '../components/LaunchCountdown'

// lazy-load heavy 3D scene
const HeroScene3D = React.lazy(() => import('../components/HeroScene3D'))

function Marquee() {
  const items = ['Frete Grátis acima de R$299', 'Qualidade Premium', 'Crown The Streets', 'Streetwear Exclusivo', 'Pagamento Seguro']
  const all = [...items, ...items]
  return (
    <div className="marquee-strip">
      <div className="marquee-track">
        {all.map((item, i) => (
          <div key={i} className="marquee-item">{item}<span className="marquee-dot" /></div>
        ))}
      </div>
    </div>
  )
}

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [latest, setLatest] = useState([])
  const [loading, setLoading] = useState(true)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const heroRef = useRef()

  useEffect(() => {
    Promise.all([
      productsApi.list({ featured: 1, limit: 6 }),
      productsApi.list({ limit: 8 }),
    ]).then(([f, l]) => {
      setFeatured(f.data)
      setLatest(l.data)
    }).finally(() => setLoading(false))
  }, [])

  const handleMouseMove = useCallback((e) => {
    if (!heroRef.current) return
    const rect = heroRef.current.getBoundingClientRect()
    setMouse({
      x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
      y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
    })
  }, [])

  return (
    <div>
      {/* ═══════════════════════════════════════
          HERO — full-screen 3D scene
      ═══════════════════════════════════════ */}
      <section
        ref={heroRef}
        onMouseMove={handleMouseMove}
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          overflow: 'hidden',
          background: '#0a0a0a',
        }}
      >
        {/* 3D Canvas — background */}
        <Suspense fallback={null}>
          <HeroScene3D mouseX={mouse.x} mouseY={mouse.y} />
        </Suspense>

        {/* Text content — above canvas */}
        <div style={{ position: 'relative', zIndex: 10, padding: '0 24px', maxWidth: 700 }}>
          <p style={{
            fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700,
            letterSpacing: '0.55em', textTransform: 'uppercase', color: '#F5C518',
            marginBottom: 20, animation: 'fadeUp 0.8s 0.1s both',
          }}>Nova Coleção 2026</p>

          <h1 style={{
            fontFamily: 'Montserrat, sans-serif',
            fontSize: 'clamp(3.5rem, 13vw, 8rem)',
            fontWeight: 900, letterSpacing: '0.06em', lineHeight: 0.9,
            color: '#f5f0e8', marginBottom: 10,
            animation: 'fadeUp 0.8s 0.25s both',
            textShadow: '0 0 80px rgba(245,197,24,0.25)',
          }}>KR&#216;WNK</h1>

          <p style={{
            fontFamily: 'Montserrat, sans-serif', fontSize: '0.7rem', fontWeight: 700,
            letterSpacing: '0.55em', textTransform: 'uppercase', color: '#F5C518',
            marginBottom: 28, animation: 'fadeUp 0.8s 0.4s both',
          }}>Crown The Streets</p>

          <p style={{
            fontFamily: 'Montserrat, sans-serif', fontSize: '0.92rem', color: '#999',
            lineHeight: 1.85, marginBottom: 48, maxWidth: 480, margin: '0 auto 48px',
            animation: 'fadeUp 0.8s 0.55s both',
          }}>
            Veste quem não pede permissão para reinar. Streetwear criado para dominar as ruas com estilo e atitude.
          </p>

          <div style={{
            display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap',
            animation: 'fadeUp 0.8s 0.7s both',
          }}>
            <Link to="/produtos" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '15px 34px',
              background: '#F5C518', color: '#0a0a0a',
              fontFamily: 'Montserrat, sans-serif', fontSize: '0.72rem', fontWeight: 800,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              textDecoration: 'none',
              transition: 'all 0.25s ease',
              boxShadow: '0 0 32px rgba(245,197,24,0.3)',
            }}
              onMouseOver={e => { e.currentTarget.style.background = '#FFD740'; e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(245,197,24,0.45)' }}
              onMouseOut={e => { e.currentTarget.style.background = '#F5C518'; e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 0 32px rgba(245,197,24,0.3)' }}
            >
              SHOP NOW <ArrowRight size={16} />
            </Link>
            <Link to="/colecoes" style={{
              display: 'inline-flex', alignItems: 'center', gap: 8,
              padding: '15px 34px',
              background: 'transparent', color: '#f5f0e8',
              border: '1px solid rgba(255,255,255,0.22)',
              fontFamily: 'Montserrat, sans-serif', fontSize: '0.72rem', fontWeight: 700,
              letterSpacing: '0.2em', textTransform: 'uppercase',
              textDecoration: 'none',
              transition: 'all 0.25s ease',
            }}
              onMouseOver={e => { e.currentTarget.style.borderColor = '#F5C518'; e.currentTarget.style.color = '#F5C518' }}
              onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.22)'; e.currentTarget.style.color = '#f5f0e8' }}
            >VER LANÇAMENTOS</Link>
          </div>
        </div>

        {/* Scroll indicator */}
        <div style={{
          position: 'absolute', bottom: 32, left: '50%', transform: 'translateX(-50%)',
          zIndex: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
          animation: 'bounce 2s infinite',
        }}>
          <span style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.55rem', letterSpacing: '0.3em', color: '#555', textTransform: 'uppercase' }}>Scroll</span>
          <div style={{ width: 1, height: 40, background: 'linear-gradient(to bottom, #F5C518, transparent)' }} />
        </div>
      </section>

      {/* ── MARQUEE ── */}
      <Marquee />

      {/* ═══════════════════════════════════════
          DESTAQUES — 3D tilt cards
      ═══════════════════════════════════════ */}
      {!loading && featured.length > 0 && (
        <section style={{ padding: '100px 0 80px', background: 'var(--black)' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: 60 }}>
              <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#F5C518', marginBottom: 12 }}>
                Seleção Especial
              </p>
              <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, color: '#f5f0e8' }}>
                DESTAQUES
              </h2>
              <div style={{ width: 56, height: 2, background: 'linear-gradient(90deg, transparent, #F5C518, transparent)', margin: '18px auto 0' }} />
            </div>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 20,
            }}>
              {featured.map(p => <ProductCard3D key={p.id} product={p} />)}
            </div>
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════
          NOVIDADES
      ═══════════════════════════════════════ */}
      <section style={{ padding: '80px 0', background: 'var(--black-2)', borderTop: '1px solid rgba(245,197,24,0.08)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#F5C518', marginBottom: 12 }}>
              Recém chegados
            </p>
            <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, color: '#f5f0e8' }}>
              NOVIDADES
            </h2>
            <div style={{ width: 56, height: 2, background: 'linear-gradient(90deg, transparent, #F5C518, transparent)', margin: '18px auto 0' }} />
          </div>
          {loading ? (
            <div style={{ textAlign: 'center', padding: '80px 0', color: '#666' }}>Carregando...</div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
              {latest.map(p => <ProductCard3D key={p.id} product={p} />)}
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: 52 }}>
            <Link to="/produtos" className="btn btn-outline-gold btn-lg">Ver Todos os Produtos</Link>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════
          SOBRE A MARCA
      ═══════════════════════════════════════ */}
      <section style={{ background: 'var(--black)', borderTop: '1px solid rgba(245,197,24,0.08)', padding: '100px 0' }}>
        <div className="container">
          <div style={{ maxWidth: 760 }}>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.45em', textTransform: 'uppercase', color: '#F5C518', marginBottom: 16 }}>
              Sobre a Marca
            </p>
            <h2 style={{ fontFamily: 'Montserrat, sans-serif', fontSize: 'clamp(1.8rem,4vw,3rem)', fontWeight: 900, lineHeight: 1.05, marginBottom: 20 }}>
              NÃO SEGUIMOS <span style={{ color: '#F5C518' }}>TENDÊNCIAS.</span><br />
              NÓS CRIAMOS REIS.
            </h2>
            <p style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.95rem', color: 'var(--white-dim)', lineHeight: 1.9, marginBottom: 40, maxWidth: 580 }}>
              KRØWNK é mais que uma marca de streetwear. Somos um movimento que nasceu das ruas e foi moldado pela cultura do Hip Hop e Urban Dance. Cada peça é projetada para quem não tem medo de se destacar.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, maxWidth: 440 }}>
              {[
                { value: '2026', label: 'Since' },
                { value: '0', label: 'Kings Coroados' },
                { value: '2', label: 'Batalhas Apoiadas' },
                { value: '2', label: 'Países' },
              ].map((s, i) => (
                <div key={i} style={{
                  background: 'var(--black-2)', border: '1px solid rgba(255,255,255,0.05)',
                  padding: '28px 20px', textAlign: 'center',
                  transition: 'border-color 0.3s, box-shadow 0.3s',
                }}
                  onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(245,197,24,0.35)'; e.currentTarget.style.boxShadow = '0 0 24px rgba(245,197,24,0.1)' }}
                  onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.boxShadow = '' }}
                >
                  <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '2.2rem', fontWeight: 900, color: '#F5C518', marginBottom: 6 }}>{s.value}</div>
                  <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.6rem', fontWeight: 700, letterSpacing: '0.25em', color: '#666', textTransform: 'uppercase' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── COUNTDOWN ── */}
      <LaunchCountdown />

      {/* ── PERKS ── */}
      <section style={{ background: 'var(--black-2)', borderTop: '1px solid rgba(245,197,24,0.08)', padding: '80px 0' }}>
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, textAlign: 'center' }}>
            {[
              { icon: <Truck size={28} />, title: 'Frete Grátis', desc: 'Em compras acima de R$299' },
              { icon: <ShieldCheck size={28} />, title: 'Pagamento Seguro', desc: 'PIX, cartão e boleto' },
              { icon: <RefreshCw size={28} />, title: 'Troca Fácil', desc: '30 dias para troca ou devolução' },
              { icon: <Star size={28} />, title: 'Qualidade Premium', desc: 'Materiais selecionados' },
            ].map((p, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <div style={{ color: '#F5C518' }}>{p.icon}</div>
                <div>
                  <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.95rem', fontWeight: 700, marginBottom: 6 }}>{p.title}</div>
                  <div style={{ fontFamily: 'Montserrat, sans-serif', fontSize: '0.8rem', color: '#666' }}>{p.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
