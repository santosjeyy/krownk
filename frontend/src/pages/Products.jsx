import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, X } from 'lucide-react'
import { productsApi, categoriesApi } from '../services/api'
import ProductCard3D from '../components/ProductCard3D'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const catFilter = searchParams.get('categoria') || ''

  // Categorias fixas que você quer (sempre aparecem)
  const fixedCategories = [
    { id: 'fix-1', name: 'Calças', slug: 'calcas' },
    { id: 'fix-2', name: 'Bermudas', slug: 'bermudas' },
    { id: 'fix-3', name: 'Bonés', slug: 'bones' },
    { id: 'fix-4', name: 'Acessórios', slug: 'acessorios' }
  ]

  // Buscar categorias do backend (se existir)
  useEffect(() => {
    categoriesApi
      .list()
      .then((r) => {
        const apiCategories = r.data || []

        // junta categorias fixas + categorias do backend sem repetir slug
        const merged = [...fixedCategories]

        apiCategories.forEach((cat) => {
          const exists = merged.some((c) => c.slug === cat.slug)
          if (!exists) merged.push(cat)
        })

        setCategories(merged)
      })
      .catch(() => {
        // se falhar API, ainda assim mostra as fixas
        setCategories(fixedCategories)
      })
  }, [])

  // Buscar produtos filtrados
  useEffect(() => {
    setLoading(true)

    const params = {}
    if (catFilter) params.category = catFilter
    if (search) params.search = search

    productsApi
      .list(params)
      .then((r) => setProducts(r.data || []))
      .finally(() => setLoading(false))
  }, [catFilter, search])

  // Trocar categoria (URL)
  const setCategory = (slug) => {
    const params = new URLSearchParams(searchParams)

    if (slug) params.set('categoria', slug)
    else params.delete('categoria')

    setSearchParams(params)
  }

  // Limpar filtros
  const clearFilters = () => {
    setCategory('')
    setSearch('')
  }

  return (
    <div style={{ paddingTop: 100, minHeight: '100vh' }}>
      {/* Header */}
      <div
        style={{
          background: 'var(--black-2)',
          borderBottom: '1px solid rgba(245,197,24,0.08)',
          padding: '52px 0 32px'
        }}
      >
        <div className="container">
          <p
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: '0.6rem',
              fontWeight: 700,
              letterSpacing: '0.45em',
              textTransform: 'uppercase',
              color: '#F5C518',
              marginBottom: 10
            }}
          >
            Nossa Coleção
          </p>

          <h1
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 'clamp(2rem,5vw,3.2rem)',
              fontWeight: 900,
              marginBottom: 24
            }}
          >
            Todos os Produtos
          </h1>

          {/* Search */}
          <div style={{ position: 'relative', maxWidth: 360, marginBottom: 20 }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 14,
                top: '50%',
                transform: 'translateY(-50%)',
                color: '#666'
              }}
            />

            <input
              className="form-input"
              style={{ paddingLeft: 44 }}
              placeholder="Buscar produtos..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {/* Category filters */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button
              className={`btn btn-sm ${!catFilter ? 'btn-gold' : 'btn-outline'}`}
              onClick={() => setCategory('')}
            >
              Todos
            </button>

            {categories.map((c) => (
              <button
                key={c.id}
                className={`btn btn-sm ${catFilter === c.slug ? 'btn-gold' : 'btn-outline'}`}
                onClick={() => setCategory(c.slug)}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Products */}
      <div style={{ padding: '48px 0' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: 80, color: '#666' }}>Carregando...</div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 24px', color: '#666' }}>
            <p
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: '1.2rem',
                fontWeight: 700,
                marginBottom: 16
              }}
            >
              Nenhum produto encontrado
            </p>

            {(catFilter || search) && (
              <button className="btn btn-outline-gold" onClick={clearFilters}>
                <X size={14} /> Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="container">
            <p
              style={{
                fontSize: '0.78rem',
                color: '#555',
                fontFamily: 'Montserrat, sans-serif',
                marginBottom: 28
              }}
            >
              {products.length} produto{products.length !== 1 ? 's' : ''} encontrado
              {products.length !== 1 ? 's' : ''}
            </p>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
                gap: 20
              }}
            >
              {products.map((p) => (
                <ProductCard3D key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}