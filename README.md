# Foodzap Importador de Cadastro

Sistema de importação de cardápios com IA (Claude) para o Foodzap.

## 🚀 Deploy no Vercel

### 1. Suba para o GitHub

```bash
git init
git add .
git commit -m "feat: foodzap importador inicial"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/foodzap-importador.git
git push -u origin main
```

### 2. Importe no Vercel

1. Acesse [vercel.com](https://vercel.com) e clique em **Add New Project**
2. Importe o repositório do GitHub
3. Na tela de configuração, vá em **Environment Variables**
4. Adicione a variável:
   - **Name:** `ANTHROPIC_API_KEY`
   - **Value:** `sk-ant-...` (sua chave da Anthropic)
5. Clique em **Deploy**

> ⚠️ A chave da API **nunca aparece na tela** — ela fica armazenada de forma segura no servidor Vercel e é acessada apenas pela rota `/api/extract`.

### 3. Desenvolvimento local

```bash
# Instale as dependências
npm install

# Crie o arquivo de variáveis locais
cp .env.example .env.local
# Edite .env.local e coloque sua ANTHROPIC_API_KEY

# Rode em modo desenvolvimento
npm run dev
```

Acesse: http://localhost:3000

## 🔐 Segurança

- A `ANTHROPIC_API_KEY` é configurada como variável de ambiente no Vercel
- O frontend **não tem acesso** à chave — todas as chamadas à API Anthropic passam pela rota serverless `/api/extract`
- O campo de API Key foi **removido da interface**

## 📁 Estrutura

```
foodzap-importador/
├── pages/
│   ├── _app.js          # App wrapper
│   ├── index.js         # Página principal
│   └── api/
│       └── extract.js   # Rota serverless (usa ANTHROPIC_API_KEY)
├── styles/
│   └── globals.css      # Estilos globais
├── .env.example         # Exemplo de variáveis de ambiente
├── next.config.js
└── package.json
```
