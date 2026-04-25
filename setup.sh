#!/bin/bash
echo ""
echo "╔══════════════════════════════════════╗"
echo "║   👑  KRØWNK — Iniciando Sistema     ║"
echo "╚══════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
  echo "❌ Node.js não encontrado. Instale em: https://nodejs.org"
  exit 1
fi

echo "📦 Instalando dependências do backend..."
cd backend && npm install --silent

echo "📦 Instalando dependências do frontend..."
cd ../frontend && npm install --silent

echo ""
echo "✅ Dependências instaladas!"
echo ""
echo "Para iniciar o projeto, abra 2 terminais:"
echo ""
echo "  Terminal 1 (Backend):"
echo "  cd backend && npm start"
echo ""
echo "  Terminal 2 (Frontend):"
echo "  cd frontend && npm run dev"
echo ""
echo "  Acesse: http://localhost:3000"
echo "  Admin:  http://localhost:3000/admin/login"
echo ""
