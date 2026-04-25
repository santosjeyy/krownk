import React from 'react'
import { Link } from 'react-router-dom'
import { Shield, Flame, ArrowRight } from 'lucide-react'
import { CrownSvg } from '../components/Logo'
import LaunchCountdown from '../components/LaunchCountdown'

export default function About() {
  const stats = [
    { value: '2026', label: 'Since' },
    { value: '0', label: 'Kings Coroados' },
    { value: '2+', label: 'Batalhas Apoiadas' },
    { value: '2', label: 'Países' },
  ]

  return (
    <div style={{ paddingTop: 70, minHeight: '100vh' }}>

      {/* ── HERO ── */}
      <section style={{
        minHeight: '55vh',
        background: 'var(--black)',
        display: 'flex', alignItems: 'center',
        position: 'relative', overflow: 'hidden',
        padding: '80px 0',
      }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(245,197,24,0.05) 0%, transparent 70%)',
        }} />
        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <p className="section-eyebrow" style={{ marginBottom: 24 }}>Sobre a Marca</p>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.5rem,7vw,5rem)',
            fontWeight: 900, lineHeight: 1.05,
          }}>
            NÃO SEGUIMOS<br />
            <span style={{ color: 'var(--gold)' }}>TENDÊNCIAS.</span><br />
            NÓS CRIAMOS REIS.
          </h1>
        </div>
      </section>

      {/* ── BRAND STORY + STATS ── */}
      <section style={{
        background: 'var(--black-2)', padding: '100px 0',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', right: '-100px', top: '50%',
          transform: 'translateY(-50%)', opacity: 0.03, pointerEvents: 'none',
        }}>
          <CrownSvg size={500} color="#F5C518" />
        </div>

        <div className="container" style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>

            {/* Text */}
            <div>
              <p style={{
                fontFamily: 'var(--font-ui)', fontSize: '1.05rem',
                color: 'var(--white-dim)', lineHeight: 2, marginBottom: 28,
              }}>
                KRØWNK é mais que uma marca de streetwear. Somos um movimento que nasceu das ruas
                e foi moldado pela cultura do Hip Hop e Urban Dance. Cada peça é projetada para
                quem não tem medo de se destacar.
              </p>
              <p style={{
                fontFamily: 'var(--font-ui)', fontSize: '1.05rem',
                color: 'var(--white-dim)', lineHeight: 2, marginBottom: 40,
              }}>
                Nossa missão é simples: vestir aqueles que definem o jogo — não os que seguem.
                Cada drop é pensado para ser mais do que roupa; é identidade, é atitude, é a coroa
                que você carrega todos os dias.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {[
                  { icon: <Shield size={20} />, title: 'Qualidade Premium', desc: 'Materiais selecionados para durar e impressionar' },
                  { icon: <Flame size={20} />, title: 'Cultura Urbana', desc: 'Nascida das ruas, moldada pelo Hip Hop e Urban Dance' },
                ].map((f, i) => (
                  <div key={i} style={{
                    display: 'flex', gap: 16,
                    padding: '18px 20px',
                    background: 'var(--black-3)',
                    border: '1px solid rgba(245,197,24,0.1)',
                  }}>
                    <div style={{ color: 'var(--gold)', flexShrink: 0, marginTop: 2 }}>{f.icon}</div>
                    <div>
                      <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, fontSize: '0.9rem', color: 'var(--white)', marginBottom: 4 }}>
                        {f.title}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>{f.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Stats 2x2 */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {stats.map((s, i) => (
                <div key={i} style={{
                  background: 'var(--black-3)',
                  border: '1px solid rgba(255,255,255,0.05)',
                  padding: '32px 24px', textAlign: 'center',
                }}>
                  <div style={{
                    fontFamily: 'var(--font-display)', fontSize: '2.5rem',
                    fontWeight: 900, color: 'var(--gold)', marginBottom: 8,
                  }}>{s.value}</div>
                  <div style={{
                    fontFamily: 'var(--font-body)', fontSize: '0.62rem',
                    fontWeight: 700, letterSpacing: '0.25em',
                    color: 'var(--gray)', textTransform: 'uppercase',
                  }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── COUNTDOWN LANÇAMENTO ── */}
      <LaunchCountdown />

      {/* ── CTA ── */}
      <section style={{ background: 'var(--black-2)', padding: '100px 0', textAlign: 'center' }}>
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 24 }}>
            <CrownSvg size={56} />
          </div>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem,5vw,3.5rem)',
            fontWeight: 900, marginBottom: 16,
          }}>
            Pronto para reinar?
          </h2>
          <p style={{
            color: 'var(--white-dim)', fontSize: '1rem',
            marginBottom: 40, maxWidth: 480, margin: '0 auto 40px',
          }}>
            Vista a coroa. Domine as ruas. Seja o rei da sua própria história.
          </p>
          <Link to="/produtos" className="btn btn-gold btn-lg">
            Explorar Coleção <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}
