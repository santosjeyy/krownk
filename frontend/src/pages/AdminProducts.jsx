import React, { useEffect, useState, useRef } from 'react'
import { Plus, Edit2, Trash2, Upload, X, Image, Star, Eye, EyeOff } from 'lucide-react'
import { productsApi, categoriesApi } from '../services/api'
import { useToast } from '../hooks/useToast'
import { ToastContainer } from '../components/Toast'

const fmt = (v) => v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const SIZES_PRESET = ['PP', 'P', 'M', 'G', 'GG', 'XG', 'Único']

function ProductForm({ product, categories, onSave, onCancel }) {
  const { toasts, success, error } = useToast()
  const fileRef = useRef()
  const [loading, setLoading] = useState(false)
  const [newImages, setNewImages] = useState([])
  const [previewUrls, setPreviewUrls] = useState([])
  const [keepImages, setKeepImages] = useState(product?.images || [])

  const [form, setForm] = useState({
    name: product?.name || '',
    description: product?.description || '',
    price: product?.price || '',
    original_price: product?.original_price || '',
    category_id: product?.category_id || '',
    sizes: product?.sizes || [],
    colors: product?.colors || [],
    featured: product?.featured === 1,
    active: product?.active !== 0,
    stock: product?.stock || 0,
  })

  const [colorInput, setColorInput] = useState('')

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }))

  const handleFiles = (files) => {
    const arr = Array.from(files)
    setNewImages(prev => [...prev, ...arr])
    arr.forEach(f => {
      const url = URL.createObjectURL(f)
      setPreviewUrls(prev => [...prev, url])
    })
  }

  const removeNewImage = (i) => {
    setNewImages(prev => prev.filter((_, idx) => idx !== i))
    setPreviewUrls(prev => prev.filter((_, idx) => idx !== i))
  }

  const removeKeepImage = (url) => {
    setKeepImages(prev => prev.filter(u => u !== url))
  }

  const toggleSize = (s) => {
    set('sizes', form.sizes.includes(s) ? form.sizes.filter(x => x !== s) : [...form.sizes, s])
  }

  const addColor = () => {
    if (colorInput.trim() && !form.colors.includes(colorInput.trim())) {
      set('colors', [...form.colors, colorInput.trim()])
      setColorInput('')
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    handleFiles(e.dataTransfer.files)
  }

  const handleSubmit = async () => {
    if (!form.name || !form.price) { error('Nome e preço são obrigatórios'); return }
    setLoading(true)
    try {
      const fd = new FormData()
      fd.append('name', form.name)
      fd.append('description', form.description)
      fd.append('price', form.price)
      if (form.original_price) fd.append('original_price', form.original_price)
      if (form.category_id) fd.append('category_id', form.category_id)
      fd.append('sizes', JSON.stringify(form.sizes))
      fd.append('colors', JSON.stringify(form.colors))
      fd.append('featured', form.featured)
      fd.append('active', form.active)
      fd.append('stock', form.stock)
      if (product) fd.append('keep_images', JSON.stringify(keepImages))
      newImages.forEach(f => fd.append('images', f))

      if (product) await productsApi.update(product.id, fd)
      else await productsApi.create(fd)

      success(product ? 'Produto atualizado!' : 'Produto criado!')
      onSave()
    } catch (e) {
      error(e.response?.data?.error || 'Erro ao salvar produto')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 500, overflowY: 'auto', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', padding: '40px 16px' }}>
      <ToastContainer toasts={toasts} />
      <div style={{ background: 'var(--black-2)', border: '1px solid rgba(245,197,24,0.15)', width: '100%', maxWidth: 740, padding: 40 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 32 }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 600 }}>
            {product ? 'Editar Produto' : 'Novo Produto'}
          </h2>
          <button onClick={onCancel} style={{ color: 'var(--gray)' }}><X size={20} /></button>
        </div>

        {/* Images */}
        <div style={{ marginBottom: 28 }}>
          <label className="form-label" style={{ marginBottom: 12, display: 'block' }}>Imagens do Produto</label>

          {/* Existing images */}
          {keepImages.length > 0 && (
            <div className="upload-preview" style={{ marginBottom: 12 }}>
              {keepImages.map((url, i) => (
                <div key={i} className="preview-img-wrap">
                  <img src={url} alt="" className="preview-img" />
                  <button className="preview-remove" onClick={() => removeKeepImage(url)}><X size={10} /></button>
                </div>
              ))}
            </div>
          )}

          {/* New images preview */}
          {previewUrls.length > 0 && (
            <div className="upload-preview" style={{ marginBottom: 12 }}>
              {previewUrls.map((url, i) => (
                <div key={i} className="preview-img-wrap">
                  <img src={url} alt="" className="preview-img" />
                  <button className="preview-remove" onClick={() => removeNewImage(i)}><X size={10} /></button>
                </div>
              ))}
            </div>
          )}

          {/* Drop zone */}
          <div
            className="upload-zone"
            onDrop={handleDrop}
            onDragOver={e => e.preventDefault()}
            onClick={() => fileRef.current?.click()}
          >
            <input ref={fileRef} type="file" accept="image/*" multiple onChange={e => handleFiles(e.target.files)} style={{ display: 'none' }} />
            <Upload size={28} color="var(--gold)" style={{ margin: '0 auto' }} />
            <p className="upload-zone-text">
              <strong style={{ color: 'var(--white)' }}>Clique ou arraste imagens aqui</strong><br />
              Suporta JPG, PNG, WEBP — até 10MB cada
            </p>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nome do Produto *</label>
            <input className="form-input" value={form.name} onChange={e => set('name', e.target.value)} placeholder="Nome do produto" />
          </div>
          <div className="form-group">
            <label className="form-label">Categoria</label>
            <select className="form-input form-select" value={form.category_id} onChange={e => set('category_id', e.target.value)}>
              <option value="">Sem categoria</option>
              {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Descrição</label>
          <textarea className="form-input" rows={3} value={form.description} onChange={e => set('description', e.target.value)} placeholder="Descrição do produto..." style={{ resize: 'vertical' }} />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Preço (R$) *</label>
            <input className="form-input" type="number" step="0.01" value={form.price} onChange={e => set('price', e.target.value)} placeholder="0,00" />
          </div>
          <div className="form-group">
            <label className="form-label">Preço Original (opcional)</label>
            <input className="form-input" type="number" step="0.01" value={form.original_price} onChange={e => set('original_price', e.target.value)} placeholder="0,00" />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Estoque</label>
          <input className="form-input" type="number" value={form.stock} onChange={e => set('stock', e.target.value)} style={{ maxWidth: 120 }} />
        </div>

        {/* Sizes */}
        <div className="form-group">
          <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>Tamanhos Disponíveis</label>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {SIZES_PRESET.map(s => (
              <button
                key={s}
                type="button"
                className={`size-btn ${form.sizes.includes(s) ? 'selected' : ''}`}
                onClick={() => toggleSize(s)}
                style={{ minWidth: 44, height: 40 }}
              >{s}</button>
            ))}
          </div>
        </div>

        {/* Colors */}
        <div className="form-group">
          <label className="form-label" style={{ marginBottom: 10, display: 'block' }}>Cores Disponíveis</label>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
            {form.colors.map(c => (
              <div key={c} style={{ display: 'flex', alignItems: 'center', gap: 4, background: 'var(--black-3)', border: '1px solid rgba(255,255,255,0.08)', padding: '4px 10px', fontSize: '0.8rem' }}>
                {c}
                <button onClick={() => set('colors', form.colors.filter(x => x !== c))} style={{ color: 'var(--gray)', marginLeft: 4 }}><X size={12} /></button>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <input className="form-input" value={colorInput} onChange={e => setColorInput(e.target.value)} placeholder="Ex: Preto, Branco, Azul..." onKeyDown={e => e.key === 'Enter' && addColor()} style={{ maxWidth: 240 }} />
            <button className="btn btn-outline btn-sm" onClick={addColor} type="button">Adicionar</button>
          </div>
        </div>

        {/* Toggles */}
        <div style={{ display: 'flex', gap: 24, marginBottom: 32 }}>
          {[
            { key: 'featured', label: 'Destaque', icon: <Star size={14} /> },
            { key: 'active', label: 'Ativo (visível na loja)', icon: <Eye size={14} /> },
          ].map(t => (
            <label key={t.key} style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', fontSize: '0.85rem', color: 'var(--white-dim)' }}>
              <div
                onClick={() => set(t.key, !form[t.key])}
                style={{ width: 40, height: 22, background: form[t.key] ? 'var(--gold)' : 'var(--black-3)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 11, position: 'relative', transition: 'background 0.2s', cursor: 'pointer' }}
              >
                <div style={{ position: 'absolute', top: 2, left: form[t.key] ? 20 : 2, width: 16, height: 16, background: form[t.key] ? 'var(--black)' : 'var(--gray)', borderRadius: '50%', transition: 'left 0.2s' }} />
              </div>
              {t.icon} {t.label}
            </label>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-gold" onClick={handleSubmit} disabled={loading}>
            {loading ? 'Salvando...' : product ? 'Salvar Alterações' : 'Criar Produto'}
          </button>
          <button className="btn btn-outline" onClick={onCancel}>Cancelar</button>
        </div>
      </div>
    </div>
  )
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null=hidden, false=new, product=edit
  const { toasts, success, error } = useToast()

  const load = () => {
    setLoading(true)
    Promise.all([productsApi.adminList(), categoriesApi.list()])
      .then(([p, c]) => { setProducts(p.data); setCategories(c.data) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Deletar "${name}"? Esta ação não pode ser desfeita.`)) return
    try {
      await productsApi.delete(id)
      success('Produto deletado')
      load()
    } catch { error('Erro ao deletar produto') }
  }

  return (
    <div>
      <ToastContainer toasts={toasts} />
      {editing !== null && (
        <ProductForm
          product={editing || null}
          categories={categories}
          onSave={() => { setEditing(null); load() }}
          onCancel={() => setEditing(null)}
        />
      )}

      <div className="admin-topbar">
        <h1 className="admin-page-title">Produtos</h1>
        <button className="btn btn-gold" onClick={() => setEditing(false)}>
          <Plus size={16} /> Novo Produto
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-card-title">Todos os Produtos ({products.length})</div>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--gray)' }}>Carregando...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Categoria</th>
                <th>Preço</th>
                <th>Estoque</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {products.map(p => (
                <tr key={p.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      {p.images?.[0]
                        ? <img src={p.images[0]} alt="" style={{ width: 48, height: 48, objectFit: 'cover', flexShrink: 0 }} />
                        : <div style={{ width: 48, height: 48, background: 'var(--black-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Image size={16} color="var(--gray)" /></div>
                      }
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--white)' }}>{p.name}</div>
                        {p.featured === 1 && <span style={{ fontSize: '0.6rem', color: 'var(--gold)', letterSpacing: '0.1em' }}>★ DESTAQUE</span>}
                      </div>
                    </div>
                  </td>
                  <td>{p.category_name || '—'}</td>
                  <td style={{ fontWeight: 600, color: 'var(--gold)' }}>{fmt(p.price)}</td>
                  <td>{p.stock}</td>
                  <td>
                    <span className={`status-badge ${p.active ? 'status-paid' : 'status-cancelled'}`}>
                      {p.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button className="btn btn-outline btn-sm" onClick={() => setEditing(p)}>
                        <Edit2 size={12} />
                      </button>
                      <button className="btn btn-sm" style={{ border: '1px solid rgba(192,57,43,0.3)', color: 'var(--red)' }} onClick={() => handleDelete(p.id, p.name)}>
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={6} style={{ textAlign: 'center', padding: 48, color: 'var(--gray)' }}>
                  Nenhum produto cadastrado. <button className="btn btn-outline-gold btn-sm" onClick={() => setEditing(false)} style={{ marginLeft: 12 }}>Criar primeiro produto</button>
                </td></tr>
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
