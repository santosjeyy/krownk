import React, { useEffect, useState } from 'react'

export default function LaunchCountdown() {
  const [time, setTime] = useState({ d: 0, h: 0, m: 0, s: 0 })

  useEffect(() => {
    function calc() {
      const target = new Date('2026-05-08T00:00:00')
      const diff = target - new Date()
      if (diff <= 0) { setTime({ d: 0, h: 0, m: 0, s: 0 }); return }
      setTime({
        d: Math.floor(diff / 86400000),
        h: Math.floor((diff % 86400000) / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      })
    }
    calc()
    const timer = setInterval(calc, 1000)
    return () => clearInterval(timer)
  }, [])

  const pad = (n) => String(n).padStart(2, '0')
  const units = [
    { val: pad(time.d), label: 'Dias' },
    { val: pad(time.h), label: 'Horas' },
    { val: pad(time.m), label: 'Min' },
    { val: pad(time.s), label: 'Seg' },
  ]

  return (
    <section style={{
      background: 'var(--black)',
      borderTop: '1px solid rgba(245,197,24,0.15)',
      padding: '80px 24px',
      textAlign: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      <div style={{
        position: 'absolute', inset: 0,
        background: 'radial-gradient(ellipse 70% 80% at 50% 50%, rgba(245,197,24,0.05) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />
      <div style={{ position: 'relative', zIndex: 2 }}>
        <p style={{
          fontFamily: 'var(--font-body)', fontSize: '0.6rem', fontWeight: 700,
          letterSpacing: '0.55em', textTransform: 'uppercase',
          color: 'var(--gold)', marginBottom: 14,
        }}>Contagem Regressiva</p>

        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 10,
          border: '1px solid rgba(245,197,24,0.25)',
          padding: '10px 22px', marginBottom: 20,
          fontFamily: 'var(--font-body)', fontSize: '0.75rem', fontWeight: 600,
          color: 'var(--gold)', letterSpacing: '0.12em', textTransform: 'uppercase',
        }}>
          08 de Maio de 2026 &nbsp;·&nbsp; Lançamento Oficial
        </div>

        <h2 style={{
          fontFamily: 'var(--font-display)', fontWeight: 900,
          fontSize: 'clamp(1.6rem, 5vw, 3rem)',
          color: 'var(--white)', marginBottom: 8, lineHeight: 1.1,
        }}>A COROA ESTÁ CHEGANDO</h2>

        <p style={{
          fontFamily: 'var(--font-ui)', fontSize: '0.9rem',
          color: 'var(--gray)', marginBottom: 52,
        }}>Prepare-se para o maior drop de streetwear das ruas</p>

        <div style={{
          display: 'flex', justifyContent: 'center', alignItems: 'flex-start',
          gap: 'clamp(8px, 2.5vw, 20px)', flexWrap: 'nowrap', marginBottom: 52,
        }}>
          {units.map((unit, i) => (
            <React.Fragment key={i}>
              {i > 0 && (
                <div style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 6vw, 4.5rem)', fontWeight: 900,
                  color: 'rgba(245,197,24,0.3)', lineHeight: 1,
                  marginTop: 'clamp(14px, 3vw, 26px)', alignSelf: 'flex-start',
                }}>:</div>
              )}
              <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                background: 'var(--black-2)',
                border: '1px solid rgba(245,197,24,0.18)',
                padding: 'clamp(16px, 3vw, 28px) clamp(12px, 3vw, 30px)',
                minWidth: 'clamp(70px, 18vw, 112px)',
                boxShadow: '0 0 32px rgba(245,197,24,0.06)',
              }}>
                <div style={{
                  fontFamily: 'var(--font-display)', fontSize: 'clamp(2.8rem, 9vw, 5.5rem)',
                  fontWeight: 900, color: 'var(--gold)', lineHeight: 1,
                  letterSpacing: '-0.02em', textShadow: '0 0 40px rgba(245,197,24,0.3)',
                }}>{unit.val}</div>
                <div style={{
                  fontFamily: 'var(--font-body)', fontWeight: 700,
                  fontSize: 'clamp(0.5rem, 1.5vw, 0.62rem)',
                  letterSpacing: '0.3em', textTransform: 'uppercase',
                  color: 'var(--gray)', marginTop: 10,
                }}>{unit.label}</div>
              </div>
            </React.Fragment>
          ))}
        </div>

        <p style={{
          fontFamily: 'var(--font-body)', fontSize: '0.75rem',
          color: '#555', letterSpacing: '0.2em', textTransform: 'uppercase',
        }}>
          👑 &nbsp;Seja o primeiro a reinar &nbsp;·&nbsp; Crown The Streets
        </p>
      </div>
    </section>
  )
}
