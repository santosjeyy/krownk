# 👑 KRØWNK — Clone Completo
### Crown The Streets | Loja Streetwear Premium

---

## 📦 Estrutura do Projeto

```
krownk/
├── backend/          ← Servidor Node.js + Express + SQLite
│   ├── db/           ← Banco de dados e inicialização
│   ├── middleware/   ← Autenticação JWT
│   ├── routes/       ← APIs (produtos, pedidos, auth...)
│   ├── uploads/      ← Imagens dos produtos (gerada automaticamente)
│   ├── .env.example  ← Modelo de configuração
│   └── server.js     ← Ponto de entrada do servidor
│
└── frontend/         ← React + Vite (clone visual idêntico)
    ├── src/
    │   ├── components/   ← Navbar, Footer, CartSidebar, ProductCard...
    │   ├── context/      ← Carrinho e autenticação
    │   ├── pages/        ← Home, Produtos, Produto, Checkout, Admin...
    │   ├── services/     ← Chamadas à API
    │   └── App.jsx       ← Rotas principais
    └── index.html
```

---

## 🚀 Como Instalar e Rodar

### 1. Backend

```bash
cd backend

# Copiar o arquivo de configuração
cp .env.example .env

# Instalar dependências
npm install

# Iniciar servidor
npm start
# ou para desenvolvimento (com hot reload):
npm run dev
```

O backend ficará disponível em: **http://localhost:3001**

---

### 2. Frontend

```bash
cd frontend

# Instalar dependências
npm install

# Iniciar em modo desenvolvimento
npm run dev
```

O frontend ficará disponível em: **http://localhost:3000**

---

## 🔑 Acesso ao Painel Admin

- **URL:** http://localhost:3000/admin/login
- **Email padrão:** admin@krownk.com
- **Senha padrão:** admin123

> ⚠️ **IMPORTANTE:** Altere a senha após o primeiro acesso!
> Vá em Admin → Configurações → Alterar Senha

---

## 💳 Configurar Pagamentos Asaas

1. Acesse [asaas.com](https://www.asaas.com) e crie sua conta
2. Vá em **Configurações → Integrações → API**
3. Copie sua chave de API
4. Abra `backend/.env` e cole:

```env
ASAAS_API_KEY=$aact_SuaChaveAqui
ASAAS_BASE_URL=https://api.asaas.com/v3
```

5. Reinicie o servidor backend (`npm start`)

> Para **testes**, use: `https://api.sandbox.asaas.com/v3`

### Webhook Asaas (atualização automática de status)
Configure no painel Asaas a URL do webhook:
```
https://seusite.com/api/orders/webhook/asaas
```

---

## 🌐 Deploy na Hostinger

### Opção 1: Hospedagem compartilhada (mais simples)

O frontend pode ser exportado como site estático:

```bash
cd frontend
npm run build
```

Os arquivos ficam em `frontend/dist/` — faça upload via FTP para a Hostinger.

> ⚠️ Para o backend funcionar, você precisará de **hospedagem com Node.js**.
> Recomendamos o plano **Business** ou superior da Hostinger (suporte a Node.js).

### Opção 2: VPS Hostinger (recomendado)

```bash
# No servidor VPS:
# 1. Instalar Node.js
curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
apt-get install -y nodejs

# 2. Instalar PM2 (gerenciador de processos)
npm install -g pm2

# 3. Enviar arquivos via FTP/SCP

# 4. Instalar dependências
cd /var/www/krownk/backend && npm install
cd /var/www/krownk/frontend && npm install && npm run build

# 5. Iniciar backend com PM2
cd /var/www/krownk/backend
pm2 start server.js --name krownk-api
pm2 save
pm2 startup

# 6. Configurar Nginx para servir o frontend e proxy do backend
```

### Configuração Nginx (exemplo):

```nginx
server {
    listen 80;
    server_name seusite.com.br www.seusite.com.br;

    # Frontend (React build)
    root /var/www/krownk/frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # API Backend
    location /api {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    # Uploads
    location /uploads {
        proxy_pass http://localhost:3001;
    }

    # Webhook Asaas
    location /webhook {
        proxy_pass http://localhost:3001;
    }
}
```

---

## 📁 Gerenciar Produtos (Admin)

1. Acesse **/admin/login**
2. Vá em **Produtos → Novo Produto**
3. **Upload de imagens:** Arraste ou clique para selecionar fotos do seu computador ou dispositivo
4. Preencha nome, preço, tamanhos disponíveis, etc.
5. Marque como **Destaque** para aparecer na home

---

## 🛠️ Tecnologias

| Camada    | Tecnologia                        |
|-----------|-----------------------------------|
| Frontend  | React 18 + Vite + React Router    |
| Backend   | Node.js + Express                 |
| Banco     | SQLite (via better-sqlite3)       |
| Auth      | JWT (JSON Web Tokens)             |
| Upload    | Multer (imagens locais)           |
| Pagamento | Asaas (PIX, Cartão, Boleto)       |
| CSS       | CSS puro com variáveis customizadas |
| Fontes    | Cinzel + Rajdhani (Google Fonts)  |

---

## 🎨 Identidade Visual

- **Fundo:** #0a0a0a (preto profundo)
- **Destaque:** #c9a84c (dourado)
- **Fonte título:** Cinzel (serif elegante)
- **Fonte corpo:** Rajdhani (geométrica/streetwear)
- **Logo:** Coroa SVG dourada + "KRØWNK"

---

## 📞 Suporte

Para dúvidas sobre configuração, entre em contato pelo WhatsApp ou Instagram configurados no painel admin.

---

*© 2026 KRØWNK. Crown The Streets™*
