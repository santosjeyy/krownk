import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Instagram, MessageCircle } from 'lucide-react'
import { Logo } from './Logo'
import { settingsApi } from '../services/api'

export default function Footer() {
  const [settings, setSettings] = useState({})
  useEffect(() => { settingsApi.get().then(r => setSettings(r.data)).catch(() => {}) }, [])

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Logo />
            <p className="footer-desc">
              Streetwear premium para quem domina as ruas. Cada peça é criada com precisão,
              para aqueles que não precisam de permissão para reinar.
            </p>
            <div className="footer-social">
              {settings.instagram && (
                <a href={`https://instagram.com/${settings.instagram.replace('@','')}`} target="_blank" rel="noreferrer" className="social-btn">
                  <Instagram size={16} />
                </a>
              )}
              {settings.whatsapp && (
                <a href={`https://wa.me/55${settings.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="social-btn">
                  <MessageCircle size={16} />
                </a>
              )}
            </div>
          </div>

          <div>
            <h4 className="footer-col-title">Navegação</h4>
            <ul className="footer-links">
              <li><Link to="/">Início</Link></li>
              <li><Link to="/produtos">Todos os Produtos</Link></li>
              <li><Link to="/colecoes">Coleções</Link></li>
              <li><Link to="/sobre">Sobre</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Ajuda</h4>
            <ul className="footer-links">
              <li><Link to="/frete-devolucao">Frete & Devolução</Link></li>
              <li><Link to="/troca-tamanho">Guia de Tamanhos</Link></li>
              <li><Link to="/rastrear">Rastrear Pedido</Link></li>
              <li><Link to="/contato">Contato</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-col-title">Contato</h4>
            <ul className="footer-links">
              {settings.whatsapp && (
                <li>
                  <a href={`https://wa.me/55${settings.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer">
                    WhatsApp: {settings.whatsapp}
                  </a>
                </li>
              )}
              {settings.instagram && (
                <li>
                  <a href={`https://instagram.com/${settings.instagram.replace('@','')}`} target="_blank" rel="noreferrer">
                    Instagram: @{settings.instagram.replace('@','')}
                  </a>
                </li>
              )}
              <li><span style={{ color: 'var(--gray)', fontSize: '0.8rem' }}>Seg–Sex, 9h–18h</span></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span className="footer-bottom-text">© {new Date().getFullYear()} KRØWNK. Todos os direitos reservados.</span>
          <div className="footer-payments">
            <span className="payment-icon">PIX</span>
            <span className="payment-icon">VISA</span>
            <span className="payment-icon">MASTER</span>
            <span className="payment-icon">BOLETO</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
