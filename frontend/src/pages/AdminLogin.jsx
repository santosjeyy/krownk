import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Logo } from '../components/Logo'
import { useToast } from '../hooks/useToast'
import { ToastContainer } from '../components/Toast'

export default function AdminLogin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const { toasts, error } = useToast()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await authApi.login({ email, password })
      login(res.data.token, res.data.admin)
      navigate('/admin')
    } catch (e) {
      error(e.response?.data?.error || 'Credenciais inválidas')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-login">
      <ToastContainer toasts={toasts} />
      <div className="admin-login-box">
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <Logo size="lg" />
          <p style={{ marginTop: 16, fontSize: '0.75rem', color: 'var(--gray)', letterSpacing: '0.2em', textTransform: 'uppercase' }}>
            Painel Administrativo
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input className="form-input" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@krownk.com" required />
          </div>
          <div className="form-group" style={{ marginBottom: 24 }}>
            <label className="form-label">Senha</label>
            <input className="form-input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
          </div>
          <button type="submit" className="btn btn-gold btn-full" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div style={{ marginTop: 24, padding: '16px', background: 'var(--black-3)', border: '1px solid rgba(245,197,24,0.1)', fontSize: '0.75rem', color: 'var(--gray)', textAlign: 'center' }}>
          Padrão: admin@krownk.com / admin123<br />
          <span style={{ color: 'var(--gold)', fontWeight: 600 }}>Altere a senha após o primeiro acesso!</span>
        </div>
      </div>
    </div>
  )
}
