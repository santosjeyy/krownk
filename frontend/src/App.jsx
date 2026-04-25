import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import { AuthProvider, useAuth } from './context/AuthContext'

// Public layout components
import Navbar from './components/Navbar'
import Footer from './components/Footer'

// Public pages
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import About from './pages/About'
import Collections from './pages/Collections'
import PixPayment from './pages/PixPayment' // ✅ NOVO

// Admin pages
import AdminLogin from './pages/AdminLogin'
import AdminLayout from './pages/AdminLayout'
import AdminDashboard from './pages/AdminDashboard'
import AdminProducts from './pages/AdminProducts'
import AdminOrders from './pages/AdminOrders'
import AdminSettings from './pages/AdminSettings'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/admin/login" replace />
}

function PublicLayout() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/produtos" element={<Products />} />
        <Route path="/produto/:slug" element={<ProductDetail />} />
        <Route path="/carrinho" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/pix" element={<PixPayment />} /> {/* ✅ NOVO */}
        <Route path="/sobre" element={<About />} />
        <Route path="/colecoes" element={<Collections />} />

        {/* Static pages */}
        <Route path="/frete-devolucao" element={<StaticPage title="Frete & Devoluções" content={freteContent} />} />
        <Route path="/troca-tamanho" element={<StaticPage title="Guia de Tamanhos" content={tamanhosContent} />} />
        <Route path="/rastrear" element={<StaticPage title="Rastrear Pedido" content={rastrearContent} />} />
        <Route path="/contato" element={<StaticPage title="Contato" content={contatoContent} />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  )
}

// Simple static page component
function StaticPage({ title, content }) {
  return (
    <div style={{ paddingTop: 100, minHeight: '80vh', paddingBottom: 80 }}>
      <div className="container" style={{ maxWidth: 760 }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem,4vw,2.8rem)', fontWeight: 700, marginBottom: 8 }}>
          {title}
        </h1>
        <div style={{ height: 2, width: 60, background: 'var(--gold)', marginBottom: 40 }} />
        <div
          style={{ fontFamily: 'var(--font-ui)', fontSize: '0.95rem', color: 'var(--white-dim)', lineHeight: 1.9 }}
          dangerouslySetInnerHTML={{ __html: content }}
        />
      </div>
    </div>
  )
}

const freteContent = `
  <h3 style="color:var(--white);font-family:var(--font-body);margin-bottom:12px">Prazos de Entrega</h3>
  <p>Enviamos para todo o Brasil pelos Correios (PAC e SEDEX). Os prazos variam conforme a região:</p>
  <ul style="margin:16px 0 24px 20px;display:flex;flex-direction:column;gap:8px">
    <li><strong style="color:var(--gold)">Sudeste:</strong> 3 a 7 dias úteis</li>
    <li><strong style="color:var(--gold)">Sul e Centro-Oeste:</strong> 5 a 10 dias úteis</li>
    <li><strong style="color:var(--gold)">Norte e Nordeste:</strong> 7 a 15 dias úteis</li>
  </ul>
  <h3 style="color:var(--white);font-family:var(--font-body);margin-bottom:12px">Frete Grátis</h3>
  <p>Pedidos acima de <strong style="color:var(--gold)">R$ 299,00</strong> têm frete grátis para todo o Brasil.</p>
  <h3 style="color:var(--white);font-family:var(--font-body);margin:24px 0 12px">Política de Devoluções</h3>
  <p>Aceitamos trocas e devoluções em até <strong style="color:var(--gold)">30 dias</strong> após o recebimento, desde que o produto esteja sem uso, com etiquetas e na embalagem original. Entre em contato pelo WhatsApp ou e-mail para iniciar o processo.</p>
`

const tamanhosContent = `
  <p style="margin-bottom:24px">Nossos produtos são confeccionados em modelo <strong style="color:var(--gold)">Oversized</strong>. Recomendamos sempre verificar as medidas antes de comprar.</p>
  <table style="width:100%;border-collapse:collapse;font-size:0.875rem">
    <thead>
      <tr style="border-bottom:1px solid rgba(245,197,24,0.3)">
        <th style="padding:10px;text-align:left;color:var(--gold);letter-spacing:0.1em">Tamanho</th>
        <th style="padding:10px;text-align:left;color:var(--gold)">Peito (cm)</th>
        <th style="padding:10px;text-align:left;color:var(--gold)">Comprimento (cm)</th>
        <th style="padding:10px;text-align:left;color:var(--gold)">Ombro (cm)</th>
      </tr>
    </thead>
    <tbody>
      ${['PP|96|67|42', 'P|100|69|44', 'M|104|71|46', 'G|108|73|48', 'GG|112|75|50', 'XG|118|77|52'].map(r => {
  const [s, p, c, o] = r.split('|')
  return `<tr style="border-bottom:1px solid rgba(255,255,255,0.04)">
          <td style="padding:12px;font-weight:700;color:var(--white)">${s}</td>
          <td style="padding:12px;color:var(--white-dim)">${p}</td>
          <td style="padding:12px;color:var(--white-dim)">${c}</td>
          <td style="padding:12px;color:var(--white-dim)">${o}</td>
        </tr>`
}).join('')}
    </tbody>
  </table>
  <p style="margin-top:24px;font-size:0.8rem;color:var(--gray)">Medidas aproximadas. Em caso de dúvida, entre em contato conosco antes de finalizar a compra.</p>
`

const rastrearContent = `
  <p style="margin-bottom:24px">Após o envio do seu pedido, você receberá um e-mail com o código de rastreamento dos Correios.</p>
  <p style="margin-bottom:16px">Para rastrear seu pedido diretamente:</p>
  <a href="https://rastreamento.correios.com.br" target="_blank" rel="noreferrer"
    style="display:inline-flex;align-items:center;gap:8px;background:var(--gold);color:var(--black);padding:14px 28px;font-family:var(--font-body);font-weight:700;font-size:0.8rem;letter-spacing:0.15em;text-transform:uppercase;text-decoration:none">
    Rastrear nos Correios →
  </a>
  <p style="margin-top:32px;color:var(--gray);font-size:0.875rem">
    Não recebeu o e-mail? Verifique sua caixa de spam ou entre em contato com nosso suporte.
  </p>
`

const contatoContent = `
  <p style="margin-bottom:32px">Nossa equipe está disponível para ajudar você com dúvidas sobre pedidos, produtos ou qualquer outra informação.</p>
  <div style="display:flex;flex-direction:column;gap:20px">
    <div style="display:flex;align-items:center;gap:16px;padding:20px;background:var(--black-2);border:1px solid rgba(245,197,24,0.1)">
      <span style="font-size:1.5rem">📱</span>
      <div>
        <div style="font-weight:700;color:var(--white);margin-bottom:4px">WhatsApp</div>
        <div style="font-size:0.875rem;color:var(--gold)">(11) 91784-9879</div>
        <div style="font-size:0.75rem;color:var(--gray);margin-top:4px">Seg–Sex, 9h–18h</div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:16px;padding:20px;background:var(--black-2);border:1px solid rgba(245,197,24,0.1)">
      <span style="font-size:1.5rem">📧</span>
      <div>
        <div style="font-weight:700;color:var(--white);margin-bottom:4px">E-mail</div>
        <div style="font-size:0.875rem;color:var(--gold)">krownk.oficial@gmail.com</div>
        <div style="font-size:0.75rem;color:var(--gray);margin-top:4px">Respondemos em até 24h</div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:16px;padding:20px;background:var(--black-2);border:1px solid rgba(245,197,24,0.1)">
      <span style="font-size:1.5rem">📸</span>
      <div>
        <div style="font-weight:700;color:var(--white);margin-bottom:4px">Instagram</div>
        <div style="font-size:0.875rem;color:var(--gold)">@krownk.oficial</div>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:16px;padding:20px;background:var(--black-2);border:1px solid rgba(245,197,24,0.1)">
      <span style="font-size:1.5rem">📍</span>
      <div>
        <div style="font-weight:700;color:var(--white);margin-bottom:4px">Localização</div>
        <div style="font-size:0.875rem;color:var(--white-dim)">São Paulo, Brasil</div>
      </div>
    </div>
  </div>
`

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          {/* Admin routes */}
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboard />} />
            <Route path="produtos" element={<AdminProducts />} />
            <Route path="pedidos" element={<AdminOrders />} />
            <Route path="configuracoes" element={<AdminSettings />} />
          </Route>

          {/* Public routes */}
          <Route path="/*" element={<PublicLayout />} />
        </Routes>
      </CartProvider>
    </AuthProvider>
  )
}