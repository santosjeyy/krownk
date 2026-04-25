import React, { useEffect, useState } from 'react'
import { settingsApi, categoriesApi, authApi } from '../services/api'
import { useToast } from '../hooks/useToast'
import { ToastContainer } from '../components/Toast'
import { Plus, Trash2 } from 'lucide-react'

export default function AdminSettings() {
  const [settings, setSettings] = useState({})
  const [categories, setCategories] = useState([])
  const [newCat, setNewCat] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' })
  const { toasts, success, error } = useToast()

  useEffect(() => {
    Promise.all([settingsApi.get(), categoriesApi.list()])
      .then(([s, c]) => { setSettings(s.data); setCategories(c.data) })
      .finally(() => setLoading(false))
  }, [])

  const set = (k, v) => setSettings(prev => ({ ...prev, [k]: v }))

  const saveSettings = async () => {
    setSaving(true)
    try {
      await settingsApi.update(settings)
      success('Configurações salvas!')
    } catch { error('Erro ao salvar') } finally { setSaving(false) }
  }

  const addCategory = async () => {
    if (!newCat.trim()) return
    try {
      const r = await categoriesApi.create({ name: newCat.trim() })
      setCategories(prev => [...prev, r.data])
      setNewCat('')
      success('Categoria criada!')
    } catch { error('Erro ao criar categoria') }
  }

  const deleteCategory = async (id, name) => {
    if (!window.confirm(`Remover categoria "${name}"?`)) return
    try {
      await categoriesApi.delete(id)
      setCategories(prev => prev.filter(c => c.id !== id))
      success('Categoria removida')
    } catch { error('Erro ao remover') }
  }

  const changePassword = async () => {
    if (pwForm.newPassword !== pwForm.confirm) { error('As senhas não coincidem'); return }
    if (pwForm.newPassword.length < 6) { error('A nova senha deve ter ao menos 6 caracteres'); return }
    try {
      await authApi.changePassword({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword })
      success('Senha alterada com sucesso!')
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' })
    } catch (e) { error(e.response?.data?.error || 'Erro ao alterar senha') }
  }

  if (loading) return <div style={{ color: 'var(--gray)', textAlign: 'center', padding: 80 }}>Carregando...</div>

  return (
    <div>
      <ToastContainer toasts={toasts} />
      <div className="admin-topbar">
        <h1 className="admin-page-title">Configurações</h1>
      </div>

      {/* Store info */}
      <div className="admin-card" style={{ marginBottom: 24 }}>
        <div className="admin-card-title">Informações da Loja</div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nome da Loja</label>
            <input className="form-input" value={settings.store_name || ''} onChange={e => set('store_name', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Subtítulo</label>
            <input className="form-input" value={settings.store_subtitle || ''} onChange={e => set('store_subtitle', e.target.value)} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">WhatsApp (ex: 11912345678)</label>
            <input className="form-input" value={settings.whatsapp || ''} onChange={e => set('whatsapp', e.target.value)} placeholder="11912345678" />
          </div>
          <div className="form-group">
            <label className="form-label">Instagram (ex: @krownk.oficial)</label>
            <input className="form-input" value={settings.instagram || ''} onChange={e => set('instagram', e.target.value)} placeholder="@krownk.oficial" />
          </div>
        </div>
        <button className="btn btn-gold" onClick={saveSettings} disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar Configurações'}
        </button>
      </div>

      {/* Shipping */}
      <div className="admin-card" style={{ marginBottom: 24 }}>
        <div className="admin-card-title">Frete & Entrega</div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Valor do Frete (R$)</label>
            <input className="form-input" type="number" step="0.01" value={settings.shipping_price || ''} onChange={e => set('shipping_price', e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Frete Grátis acima de (R$)</label>
            <input className="form-input" type="number" step="0.01" value={settings.free_shipping_above || ''} onChange={e => set('free_shipping_above', e.target.value)} />
          </div>
        </div>
        <button className="btn btn-gold" onClick={saveSettings} disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar Frete'}
        </button>
      </div>

      {/* Asaas */}
      <div className="admin-card" style={{ marginBottom: 24, border: '1px solid rgba(245,197,24,0.2)' }}>
        <div className="admin-card-title">💳 Integração Asaas (Pagamentos)</div>
        <div style={{ background: 'rgba(245,197,24,0.05)', border: '1px solid rgba(245,197,24,0.15)', padding: '16px 20px', marginBottom: 24, fontSize: '0.85rem', color: 'var(--white-dim)', lineHeight: 1.8 }}>
          <strong style={{ color: 'var(--gold)' }}>Como configurar sua chave Asaas:</strong><br />
          1. Acesse <a href="https://www.asaas.com" target="_blank" rel="noreferrer" style={{ color: 'var(--gold)' }}>asaas.com</a> e faça login<br />
          2. Vá em <strong>Configurações → Integrações → API</strong><br />
          3. Copie sua chave de API (começa com <code style={{ color: 'var(--gold)', background: 'var(--black-3)', padding: '1px 6px' }}>$aact_</code>)<br />
          4. Abra o arquivo <code style={{ color: 'var(--gold)', background: 'var(--black-3)', padding: '1px 6px' }}>backend/.env</code><br />
          5. Cole em <code style={{ color: 'var(--gold)', background: 'var(--black-3)', padding: '1px 6px' }}>ASAAS_API_KEY=SUA_CHAVE_AQUI</code><br />
          6. Reinicie o servidor backend
        </div>
        <div style={{ background: 'var(--black-3)', padding: '16px 20px', fontFamily: 'monospace', fontSize: '0.8rem', color: 'var(--white-dim)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <span style={{ color: 'var(--gray)' }}># backend/.env</span><br />
          <span style={{ color: 'var(--gold)' }}>ASAAS_API_KEY</span>=<span style={{ color: '#e8e8e8' }}>$aact_YourKeyHere</span><br />
          <span style={{ color: 'var(--gold)' }}>ASAAS_BASE_URL</span>=<span style={{ color: '#e8e8e8' }}>https://api.asaas.com/v3</span>
        </div>
        <div style={{ marginTop: 16, fontSize: '0.75rem', color: 'var(--gray)' }}>
          🧪 Para testes: use <code style={{ color: 'var(--gold)' }}>https://api.sandbox.asaas.com/v3</code> como ASAAS_BASE_URL
        </div>
      </div>

      {/* Categories */}
      <div className="admin-card" style={{ marginBottom: 24 }}>
        <div className="admin-card-title">Categorias</div>
        <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
          <input className="form-input" value={newCat} onChange={e => setNewCat(e.target.value)} placeholder="Nome da categoria" onKeyDown={e => e.key === 'Enter' && addCategory()} style={{ maxWidth: 280 }} />
          <button className="btn btn-gold btn-sm" onClick={addCategory}><Plus size={14} /> Adicionar</button>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {categories.map(c => (
            <div key={c.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--black-3)', border: '1px solid rgba(255,255,255,0.06)', padding: '8px 14px' }}>
              <span style={{ fontSize: '0.85rem' }}>{c.name}</span>
              <button onClick={() => deleteCategory(c.id, c.name)} style={{ color: 'var(--gray)', transition: 'color 0.2s' }} onMouseOver={e => e.target.style.color = 'var(--red)'} onMouseOut={e => e.target.style.color = 'var(--gray)'}>
                <Trash2 size={12} />
              </button>
            </div>
          ))}
          {categories.length === 0 && <span style={{ fontSize: '0.8rem', color: 'var(--gray)' }}>Nenhuma categoria criada</span>}
        </div>
      </div>

      {/* Change password */}
      <div className="admin-card">
        <div className="admin-card-title">Alterar Senha</div>
        <div style={{ maxWidth: 400 }}>
          <div className="form-group">
            <label className="form-label">Senha Atual</label>
            <input className="form-input" type="password" value={pwForm.currentPassword} onChange={e => setPwForm(p => ({ ...p, currentPassword: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Nova Senha</label>
            <input className="form-input" type="password" value={pwForm.newPassword} onChange={e => setPwForm(p => ({ ...p, newPassword: e.target.value }))} />
          </div>
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label className="form-label">Confirmar Nova Senha</label>
            <input className="form-input" type="password" value={pwForm.confirm} onChange={e => setPwForm(p => ({ ...p, confirm: e.target.value }))} />
          </div>
          <button className="btn btn-outline-gold" onClick={changePassword}>Alterar Senha</button>
        </div>
      </div>
    </div>
  )
}
