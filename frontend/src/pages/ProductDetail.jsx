import React, { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ShoppingBag, ArrowLeft, Minus, Plus, ChevronLeft, ChevronRight } from 'lucide-react'
import { productsApi } from '../services/api'
import { useCart } from '../context/CartContext'
import { useToast } from '../hooks/useToast'
import { ToastContainer } from '../components/Toast'

function normalizeColor(color) {
  if (!color) return '#333'

  const c = color.toLowerCase().trim()

  const map = {
    preto: '#000000',
    black: '#000000',

    branco: '#ffffff',
    white: '#ffffff',

    'off-white': '#f8f5e6',
    offwhite: '#f8f5e6',
    creme: '#f8f5e6',

    bege: '#d8c9a3',
    beige: '#d8c9a3',

    cinza: '#777777',
    gray: '#777777',
    grey: '#777777',

    vermelho: '#ff0000',
    red: '#ff0000',

    azul: '#0066ff',
    blue: '#0066ff',

    verde: '#00ff66',
    green: '#00ff66'
  }

  if (c.startsWith('#')) return c

  return map[c] || '#333'
}

function getImagesBySelectedColor(product, selectedColor) {
  if (!product) return [null]

  // Caso 1: backend manda assim:
  // product.color_images = { preto: ["url1","url2"], branco: ["url3"] }
  if (product.color_images && selectedColor) {
    const key = selectedColor.toLowerCase().trim()
    const imgs = product.color_images[key]
    if (imgs && imgs.length > 0) return imgs
  }

  // Caso 2: backend manda assim:
  // product.images_by_color = [{ color:"preto", images:["url1"] }]
  if (product.images_by_color && selectedColor) {
    const found = product.images_by_color.find(
      (c) => c.color?.toLowerCase().trim() === selectedColor.toLowerCase().trim()
    )
    if (found?.images?.length > 0) return found.images
  }

  // Caso 3: padrão
  return product.images?.length > 0 ? product.images : [null]
}

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem } = useCart()
  const { toasts, success, error } = useToast()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeImg, setActiveImg] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [qty, setQty] = useState(1)

  const fmt = (v) =>
    v?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

  useEffect(() => {
    setLoading(true)

    productsApi
      .get(slug)
      .then((r) => {
        setProduct(r.data)

        if (r.data.sizes?.[0]) setSelectedSize(r.data.sizes[0])
        if (r.data.colors?.[0]) setSelectedColor(r.data.colors[0])
      })
      .catch(() => navigate('/produtos'))
      .finally(() => setLoading(false))
  }, [slug])

  if (loading) {
    return (
      <div style={{ paddingTop: 100, minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        Carregando...
      </div>
    )
  }

  if (!product) return null

  const discount = product.original_price
    ? Math.round((1 - product.price / product.original_price) * 100)
    : null

  const handleAddToCart = () => {
    if (product.sizes?.length > 0 && !selectedSize) {
      error('Selecione um tamanho')
      return
    }

    addItem(product, selectedSize, selectedColor, qty)
    success('Produto adicionado ao carrinho!')
  }

  const handleBuyNow = () => {
    if (product.sizes?.length > 0 && !selectedSize) {
      error('Selecione um tamanho')
      return
    }

    addItem(product, selectedSize, selectedColor, qty)
    navigate('/checkout')
  }

  // 🔥 IMAGENS AGORA DEPENDEM DA COR
  const images = getImagesBySelectedColor(product, selectedColor)

  return (
    <div className="product-detail-page">
      <ToastContainer toasts={toasts} />

      {/* TOPO / VOLTAR */}
      <div style={{ padding: '18px 20px', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Link to="/produtos" style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#bbb', textDecoration: 'none' }}>
          <ArrowLeft size={18} /> Voltar
        </Link>
      </div>

      <div className="product-detail-grid" style={{ marginTop: 10 }}>

        {/* GALERIA */}
        <div className="product-gallery" style={{ position: 'relative' }}>
          {images[activeImg] ? (
            <img src={images[activeImg]} alt={product.name} className="product-main-img" />
          ) : (
            <div style={{ height: 400, background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShoppingBag size={48} color="#888" />
            </div>
          )}

          {/* SETAS */}
          {images.length > 1 && (
            <>
              <button
                onClick={() => setActiveImg((v) => (v - 1 + images.length) % images.length)}
                style={{
                  position: 'absolute',
                  bottom: 20,
                  right: 70,
                  width: 45,
                  height: 45,
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(0,0,0,0.6)',
                  cursor: 'pointer',
                  color: '#fff'
                }}
              >
                <ChevronLeft size={18} />
              </button>

              <button
                onClick={() => setActiveImg((v) => (v + 1) % images.length)}
                style={{
                  position: 'absolute',
                  bottom: 20,
                  right: 20,
                  width: 45,
                  height: 45,
                  borderRadius: 10,
                  border: '1px solid rgba(255,255,255,0.2)',
                  background: 'rgba(0,0,0,0.6)',
                  cursor: 'pointer',
                  color: '#fff'
                }}
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          {/* MINIATURAS */}
          {images.length > 1 && (
            <div className="product-thumbs">
              {images.map((img, i) => (
                img && (
                  <img
                    key={i}
                    src={img}
                    alt=""
                    className={`product-thumb ${activeImg === i ? 'active' : ''}`}
                    onClick={() => setActiveImg(i)}
                  />
                )
              ))}
            </div>
          )}
        </div>

        {/* INFO */}
        <div className="product-info">
          <h1 style={{ marginBottom: 10 }}>{product.name}</h1>

          <div style={{ fontSize: 24, fontWeight: 700, marginBottom: 6 }}>
            {fmt(product.price)}
          </div>

          {product.original_price && (
            <div style={{ color: '#777', textDecoration: 'line-through', marginBottom: 6 }}>
              {fmt(product.original_price)}
            </div>
          )}

          {discount && (
            <div style={{ color: 'gold', marginBottom: 20 }}>
              -{discount}% OFF
            </div>
          )}

          {/* TAMANHOS */}
          {product.sizes?.length > 0 && (
            <>
              <div style={{ marginTop: 20, fontWeight: 600 }}>Tamanho</div>

              <div style={{ display: 'flex', gap: 10, marginTop: 10, flexWrap: 'wrap' }}>
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    onClick={() => setSelectedSize(s)}
                    style={{
                      padding: '8px 14px',
                      background: selectedSize === s ? 'gold' : '#111',
                      border: '1px solid #333',
                      color: selectedSize === s ? '#000' : '#fff',
                      cursor: 'pointer',
                      borderRadius: 8
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* CORES */}
          {product.colors?.length > 0 && (
            <>
              <div style={{ marginTop: 25, fontWeight: 600 }}>
                Cor: <span style={{ color: '#fff' }}>{selectedColor}</span>
              </div>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 12 }}>
                {product.colors.map((c) => {
                  const hex = normalizeColor(c)

                  return (
                    <button
                      key={c}
                      onClick={() => {
                        setSelectedColor(c)
                        setActiveImg(0)
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '8px 12px',
                        background: '#111',
                        border: selectedColor === c ? '2px solid gold' : '1px solid #333',
                        borderRadius: 10,
                        cursor: 'pointer',
                        color: '#fff'
                      }}
                    >
                      <div
                        style={{
                          width: 16,
                          height: 16,
                          borderRadius: '50%',
                          background: hex,
                          border: hex === '#ffffff' ? '1px solid #999' : '1px solid #000'
                        }}
                      />
                      <span style={{ fontSize: 13 }}>{c}</span>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {/* QUANTIDADE */}
          <div style={{ marginTop: 25 }}>
            <div style={{ fontWeight: 600 }}>Quantidade</div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <button
                onClick={() => setQty((v) => Math.max(1, v - 1))}
                style={{
                  width: 40,
                  height: 40,
                  background: '#111',
                  border: '1px solid #333',
                  borderRadius: 10,
                  cursor: 'pointer',
                  color: '#fff'
                }}
              >
                <Minus size={16} />
              </button>

              <span style={{ minWidth: 30, textAlign: 'center' }}>{qty}</span>

              <button
                onClick={() => setQty((v) => v + 1)}
                style={{
                  width: 40,
                  height: 40,
                  background: '#111',
                  border: '1px solid #333',
                  borderRadius: 10,
                  cursor: 'pointer',
                  color: '#fff'
                }}
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* BOTÕES */}
          <div style={{ marginTop: 30, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <button
              onClick={handleAddToCart}
              style={{
                padding: 14,
                background: 'gold',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 700,
                borderRadius: 10
              }}
            >
              Adicionar ao Carrinho
            </button>

            <button
              onClick={handleBuyNow}
              style={{
                padding: 14,
                background: '#111',
                border: '1px solid #333',
                color: '#fff',
                cursor: 'pointer',
                borderRadius: 10
              }}
            >
              Comprar Agora
            </button>
          </div>

          {/* DESCRIÇÃO (VOLTOU AQUI) */}
          {product.description && (
            <div style={{ marginTop: 35 }}>
              <div style={{ fontWeight: 700, marginBottom: 10 }}>Descrição</div>
              <p style={{ color: '#bbb', lineHeight: 1.7, fontSize: 14 }}>
                {product.description}
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  )
}