import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, QrCode, CreditCard, FileText, CheckCircle, Copy } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { ordersApi, settingsApi } from '../services/api'
import { useToast } from '../hooks/useToast'
import { ToastContainer } from '../components/Toast'

const fmt = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function maskCPF(v) {
  return v.replace(/\D/g, '').slice(0,11).replace(/(\d{3})(\d{3})(\d{3})(\d{1,2})/, '$1.$2.$3-$4')
}
function maskPhone(v) {
  return v.replace(/\D/g,'').slice(0,11).replace(/(\d{2})(\d{5})(\d{1,4})/,'($1) $2-$3')
}
function maskCEP(v) {
  return v.replace(/\D/g,'').slice(0,8).replace(/(\d{5})(\d{1,3})/,'$1-$2')
}

export default function Checkout() {
  const { items, total, clearCart } = useCart()
  const navigate = useNavigate()
  const { toasts, success, error } = useToast()
  const [settings, setSettings] = useState({})
  const [step, setStep] = useState(1) // 1=info 2=payment 3=success
  const [payMethod, setPayMethod] = useState('pix')
  const [loading, setLoading] = useState(false)
  const [orderResult, setOrderResult] = useState(null)
  const [copied, setCopied] = useState(false)

  const [form, setForm] = useState({
    name: '', email: '', phone: '', cpf: '',
    cep: '', street: '', number: '', complement: '', neighborhood: '', city: '', state: ''
  })

  const shipping = total >= 299 ? 0 : 25
  const finalTotal = total + shipping

  useEffect(() => {
    settingsApi.get().then(r => setSettings(r.data)).catch(() => {})
    if (items.length === 0 && step !== 3) navigate('/produtos')
  }, [])

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const fetchCEP = async (cep) => {
    const clean = cep.replace(/\D/g, '')
    if (clean.length !== 8) return
    try {
      const r = await fetch(`https://viacep.com.br/ws/${clean}/json/`)
      const d = await r.json()
      if (!d.erro) {
        setForm(prev => ({ ...prev, street: d.logradouro, neighborhood: d.bairro, city: d.localidade, state: d.uf }))
      }
    } catch {}
  }

  const validateStep1 = () => {
    if (!form.name || !form.email || !form.cpf || !form.phone) { error('Preencha todos os campos obrigatórios'); return false }
    if (!form.cep || !form.street || !form.number || !form.city) { error('Preencha o endereço completo'); return false }
    return true
  }

  const handleSubmit = async () => {
    if (!validateStep1()) return
    setLoading(true)
    try {
      const res = await ordersApi.create({
        customer: {
          name: form.name, email: form.email,
          phone: form.phone.replace(/\D/g,''),
          cpf: form.cpf.replace(/\D/g,''),
          address: { cep: form.cep, street: form.street, number: form.number, complement: form.complement, neighborhood: form.neighborhood, city: form.city, state: form.state }
        },
        items: items.map(i => ({ productId: i.product.id, name: i.product.name, price: i.price, quantity: i.quantity, size: i.size, color: i.color })),
        shipping,
        payment_method: payMethod,
      })
      setOrderResult(res.data)
      clearCart()
      setStep(3)
    } catch (e) {
      error(e.response?.data?.error || 'Erro ao processar pedido. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const copyPix = () => {
    if (orderResult?.pixPayload) {
      navigator.clipboard.writeText(orderResult.pixPayload)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      success('Código PIX copiado!')
    }
  }

  if (step === 3 && orderResult) {
    return (
      <div style={{ paddingTop: 100, minHeight: '100vh', paddingBottom: 80 }}>
        <ToastContainer toasts={toasts} />
        <div className="container" style={{ maxWidth: 700, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 48 }}>
            <CheckCircle size={64} color="var(--green)" style={{ margin: '0 auto 24px' }} />
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, marginBottom: 12 }}>Pedido Confirmado!</h1>
            <p style={{ color: 'var(--white-dim)', fontFamily: 'var(--font-ui)' }}>
              Seu pedido <strong style={{ color: 'var(--gold)' }}>#{orderResult.orderId?.slice(0,8).toUpperCase()}</strong> foi recebido com sucesso.
            </p>
          </div>

          {payMethod === 'pix' && (
            <div className="pix-display">
              <QrCode size={32} color="var(--gold)" style={{ margin: '0 auto 12px' }} />
              <p style={{ fontFamily: 'var(--font-body)', fontWeight: 600, marginBottom: 8 }}>Pague via PIX</p>
              <p style={{ fontSize: '0.8rem', color: 'var(--white-dim)', marginBottom: 16 }}>
                Total: <strong style={{ color: 'var(--gold)' }}>{fmt(finalTotal)}</strong>
              </p>

              {orderResult.pixQrCode ? (
                <img src={`data:image/png;base64,${orderResult.pixQrCode}`} alt="QR Code PIX" className="pix-qr" />
              ) : (
                <div style={{ padding: '32px', background: 'var(--black-4)', margin: '16px auto', maxWidth: 200, color: 'var(--gray)', fontSize: '0.8rem' }}>
                  QR Code aparecerá aqui após configurar sua chave Asaas
                </div>
              )}

              {orderResult.pixPayload && (
                <div>
                  <div className="pix-code">{orderResult.pixPayload}</div>
                  <button className="btn btn-gold btn-sm" style={{ marginTop: 12 }} onClick={copyPix}>
                    <Copy size={14} /> {copied ? 'Copiado!' : 'Copiar código PIX'}
                  </button>
                </div>
              )}
            </div>
          )}

          {payMethod === 'boleto' && orderResult.invoiceUrl && (
            <div style={{ textAlign: 'center', marginTop: 24 }}>
              <a href={orderResult.invoiceUrl} target="_blank" rel="noreferrer" className="btn btn-gold btn-lg">
                <FileText size={18} /> Abrir Boleto
              </a>
            </div>
          )}

          {payMethod === 'credit_card' && (
            <div style={{ background: 'var(--black-2)', border: '1px solid rgba(245,197,24,0.15)', padding: 24, textAlign: 'center', marginTop: 24 }}>
              <CreditCard size={32} color="var(--gold)" style={{ margin: '0 auto 12px' }} />
              <p style={{ fontFamily: 'var(--font-body)', fontWeight: 600, marginBottom: 8 }}>Pagamento no Cartão</p>
              {orderResult.invoiceUrl ? (
                <a href={orderResult.invoiceUrl} target="_blank" rel="noreferrer" className="btn btn-gold" style={{ marginTop: 8, display: 'inline-flex' }}>
                  Finalizar Pagamento
                </a>
              ) : (
                <p style={{ color: 'var(--white-dim)', fontSize: '0.85rem' }}>Você receberá um e-mail com o link para pagamento.</p>
              )}
            </div>
          )}

          <div style={{ marginTop: 48, textAlign: 'center' }}>
            <p style={{ color: 'var(--gray)', fontSize: '0.8rem', marginBottom: 20 }}>
              Dúvidas? Entre em contato via WhatsApp ou Instagram.
            </p>
            <Link to="/produtos" className="btn btn-outline-gold">Continuar Comprando</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <ToastContainer toasts={toasts} />
      <div className="container">
        <div style={{ marginBottom: 32 }}>
          <Link to="/produtos" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: 'var(--gray)', fontSize: '0.8rem' }}>
            <ArrowLeft size={14} /> Voltar às compras
          </Link>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, marginTop: 16, marginBottom: 4 }}>Finalizar Pedido</h1>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {['Dados', 'Pagamento', 'Confirmação'].map((s, i) => (
              <React.Fragment key={i}>
                <span style={{ fontSize: '0.7rem', fontWeight: 600, letterSpacing: '0.1em', color: step > i + 1 ? 'var(--green)' : step === i + 1 ? 'var(--gold)' : 'var(--gray)' }}>
                  {i + 1}. {s}
                </span>
                {i < 2 && <span style={{ color: 'var(--gray)', fontSize: '0.7rem' }}>›</span>}
              </React.Fragment>
            ))}
          </div>
        </div>

        <div className="checkout-grid">
          {/* Left: Form */}
          <div>
            {/* Customer info */}
            <div className="form-section" style={{ marginBottom: 24 }}>
              <h2 className="form-section-title">Dados Pessoais</h2>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Nome completo *</label>
                  <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Seu nome completo" />
                </div>
                <div className="form-group">
                  <label className="form-label">E-mail *</label>
                  <input className="form-input" type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="seu@email.com" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">CPF *</label>
                  <input className="form-input" value={form.cpf} onChange={e => set('cpf', maskCPF(e.target.value))} placeholder="000.000.000-00" />
                </div>
                <div className="form-group">
                  <label className="form-label">Telefone / WhatsApp *</label>
                  <input className="form-input" value={form.phone} onChange={e => set('phone', maskPhone(e.target.value))} placeholder="(11) 99999-9999" />
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="form-section" style={{ marginBottom: 24 }}>
              <h2 className="form-section-title">Endereço de Entrega</h2>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">CEP *</label>
                  <input className="form-input" value={form.cep} onChange={e => { set('cep', maskCEP(e.target.value)); fetchCEP(e.target.value) }} placeholder="00000-000" />
                </div>
                <div className="form-group">
                  <label className="form-label">Estado</label>
                  <input className="form-input" value={form.state} onChange={e => set('state', e.target.value)} placeholder="SP" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Rua / Logradouro *</label>
                <input className="form-input" value={form.street} onChange={e => set('street', e.target.value)} placeholder="Nome da rua" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Número *</label>
                  <input className="form-input" value={form.number} onChange={e => set('number', e.target.value)} placeholder="123" />
                </div>
                <div className="form-group">
                  <label className="form-label">Complemento</label>
                  <input className="form-input" value={form.complement} onChange={e => set('complement', e.target.value)} placeholder="Apto, Bloco..." />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Bairro</label>
                  <input className="form-input" value={form.neighborhood} onChange={e => set('neighborhood', e.target.value)} placeholder="Bairro" />
                </div>
                <div className="form-group">
                  <label className="form-label">Cidade *</label>
                  <input className="form-input" value={form.city} onChange={e => set('city', e.target.value)} placeholder="Cidade" />
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="form-section">
              <h2 className="form-section-title">Forma de Pagamento</h2>
              <div className="payment-methods">
                {[
                  { id: 'pix', icon: <QrCode size={20} />, label: 'PIX', desc: '5% de desconto à vista' },
                  { id: 'credit_card', icon: <CreditCard size={20} />, label: 'Cartão de Crédito', desc: 'Até 12x sem juros' },
                  { id: 'boleto', icon: <FileText size={20} />, label: 'Boleto Bancário', desc: 'Vence em 3 dias úteis' },
                ].map(m => (
                  <button
                    key={m.id}
                    className={`payment-method-btn ${payMethod === m.id ? 'selected' : ''}`}
                    onClick={() => setPayMethod(m.id)}
                  >
                    <span className="pm-icon">{m.icon}</span>
                    <div>
                      <div style={{ fontWeight: 600 }}>{m.label}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray)', marginTop: 2 }}>{m.desc}</div>
                    </div>
                    <div style={{ marginLeft: 'auto', width: 18, height: 18, borderRadius: '50%', border: `2px solid ${payMethod === m.id ? 'var(--gold)' : 'rgba(255,255,255,0.2)'}`, background: payMethod === m.id ? 'var(--gold)' : 'transparent', flexShrink: 0 }} />
                  </button>
                ))}
              </div>

              {payMethod === 'pix' && (
                <div style={{ background: 'rgba(245,197,24,0.06)', border: '1px solid rgba(245,197,24,0.2)', padding: '12px 16px', fontSize: '0.8rem', color: 'var(--gold)' }}>
                  🎉 Você economiza {fmt(finalTotal * 0.05)} pagando via PIX! Total: <strong>{fmt(finalTotal * 0.95)}</strong>
                </div>
              )}

              <button
                className="btn btn-gold btn-full btn-lg"
                style={{ marginTop: 24 }}
                onClick={handleSubmit}
                disabled={loading}
              >
                {loading ? 'Processando...' : `Confirmar Pedido — ${fmt(payMethod === 'pix' ? finalTotal * 0.95 : finalTotal)}`}
              </button>

              <p style={{ textAlign: 'center', fontSize: '0.7rem', color: 'var(--gray)', marginTop: 12 }}>
                🔒 Pagamento 100% seguro via Asaas
              </p>
            </div>
          </div>

          {/* Right: Summary */}
          <div className="checkout-summary">
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 600, marginBottom: 24, color: 'var(--gold)' }}>
              Resumo do Pedido
            </h3>
            <div className="order-items">
              {items.map(item => (
                <div key={item.key} className="order-item">
                  {item.product.images?.[0]
                    ? <img src={item.product.images[0]} alt={item.product.name} className="order-item-img" />
                    : <div className="order-item-img" />
                  }
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--white)', marginBottom: 4 }}>{item.product.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--gray)' }}>
                      {item.size && `Tam: ${item.size}`}
                      {item.color && item.size && ' · '}
                      {item.color && `Cor: ${item.color}`}
                      {` · Qtd: ${item.quantity}`}
                    </div>
                    <div style={{ fontFamily: 'var(--font-body)', fontWeight: 700, color: 'var(--gold)', marginTop: 4 }}>{fmt(item.price * item.quantity)}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: 16 }}>
              <div className="cart-total-row"><span>Subtotal</span><span>{fmt(total)}</span></div>
              <div className="cart-total-row">
                <span>Frete</span>
                <span style={{ color: shipping === 0 ? 'var(--green)' : 'inherit' }}>
                  {shipping === 0 ? 'GRÁTIS' : fmt(shipping)}
                </span>
              </div>
              {payMethod === 'pix' && (
                <div className="cart-total-row" style={{ color: 'var(--green)' }}>
                  <span>Desconto PIX (5%)</span>
                  <span>-{fmt(finalTotal * 0.05)}</span>
                </div>
              )}
              <div className="cart-total-final">
                <span>Total</span>
                <span>{fmt(payMethod === 'pix' ? finalTotal * 0.95 : finalTotal)}</span>
              </div>
            </div>

            {total < 299 && (
              <div style={{ marginTop: 16, padding: '10px 14px', background: 'rgba(245,197,24,0.06)', border: '1px solid rgba(245,197,24,0.15)', fontSize: '0.75rem', color: 'var(--gold)' }}>
                Adicione mais {fmt(299 - total)} para ganhar frete grátis!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
