<p align="center">
  <img src="https://img.shields.io/badge/Next.js-16-black?logo=next.js" alt="Next.js">
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript">
  <img src="https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma" alt="Prisma">
  <img src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss" alt="Tailwind CSS">
  <img src="https://img.shields.io/badge/NextAuth-4-000000?logo=nextauth.js" alt="NextAuth">
</p>

<h1 align="center">PromptLab</h1>

<p align="center">
  <strong>Aprenda engenharia de prompt na prática.</strong><br>
  Plataforma educacional com feedback de IA em tempo real para o ensino médio.
</p>

<p align="center">
  <a href="#-funcionalidades">Funcionalidades</a> •
  <a href="#-stack">Stack</a> •
  <a href="#-início-rápido">Início Rápido</a> •
  <a href="#-estrutura">Estrutura</a> •
  <a href="#-api">API</a> •
  <a href="#-testes">Testes</a> •
  <a href="#-deploy">Deploy</a>
</p>

---

## O que é o PromptLab?

O PromptLab é uma aplicação web onde alunos escrevem prompts e recebem feedback da IA instantaneamente, lado a lado. A ideia é simples: **aprender fazendo**. O aluno digita o prompt na esquerda, vê a resposta da IA na direita, e salva os melhores prompts em um banco colaborativo para consultar depois.

O sistema funciona com qualquer provedor de IA compatível com a API da OpenAI (OpenAI, OpenRouter, modelos locais via Ollama/LM Studio, etc.), configurável pelo painel administrativo.

### Fluxo do usuário

```
Admin configura o provedor de IA
        │
        ▼
Admin envia convite por e-mail
        │
        ▼
Aluno recebe link → cadastra nome e senha
        │
        ▼
Aluno entra no Lab → escreve prompts → recebe streaming de resposta em tempo real
        │
        ▼
Aluno salva prompts no Banco (auto-categorizados pela IA)
        │
        ▼
Aluno busca/filtra prompts salvos → clica para re-editar no Lab
```

---

## Funcionalidades

### Lab de Prompts
- Editor de prompts com streaming de resposta em tempo real (debounce de 300ms)
- Auto-categorização por IA: área disciplinar, tipo de tarefa, complexidade e técnica utilizada
- Salvamento direto no banco de prompts com metadados gerados pela IA

### Banco de Prompts
- Grid responsivo de prompts salvos com preview, badges e autor
- Busca textual com debounce
- Filtro multi-select por categoria (História, Ciências, Matemática, Linguagens, Geral)
- Paginação com navegação
- Clique em qualquer prompt reabre no Lab para edição

### Painel Admin
- Configuração do provedor de IA (baseUrl, apiKey, modelo)
- Sistema de convites por e-mail com expiração de 7 dias
- Visualização do status de todos os convites (pendente/aceito)

### Autenticação e Autorização
- Login por credenciais (e-mail + senha) com NextAuth JWT
- Cadastro exclusivo por convite
- Dois papéis: **Aluno** (acesso ao Lab e Banco) e **Admin** (acesso total)
- Middleware protege rotas automaticamente

---

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 com Turbopack |
| Frontend | React 19, Tailwind CSS v4 |
| Backend | Next.js API Routes (App Router) |
| ORM | Prisma 7 com adapter PostgreSQL |
| Banco de dados | PostgreSQL (Supabase) |
| Autenticação | NextAuth v4 (Credentials + JWT) |
| IA | Streaming SSE para qualquer API compatível com OpenAI |
| Testes unitários | Jest 30 + Testing Library |
| Testes E2E | Playwright |
| Linguagem | TypeScript 5 |

---

## Início Rápido

### Pré-requisitos

- Node.js 18+
- PostgreSQL (local ou Supabase)
- Conta em um provedor de IA compatível com OpenAI (OpenAI, OpenRouter, Ollama, etc.)

### 1. Clone e instale

```bash
git clone https://github.com/paulocavallari/promptlab.git
cd promptlab
npm install
```

O `postinstall` roda `prisma generate` automaticamente.

### 2. Configure o ambiente

Crie um arquivo `.env` na raiz:

```env
DATABASE_URL="postgresql://user:password@host:5432/promptlab?sslmode=require"
NEXTAUTH_SECRET="gere-uma-chave-secreta-aqui"
NEXTAUTH_URL="http://localhost:3000"

# Opcional: CA do Supabase para conexão SSL
# SUPABASE_SSL_CA="-----BEGIN CERTIFICATE-----..."
```

Para gerar o `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

### 3. Rode as migrações e o seed

```bash
npx prisma migrate deploy
npm run db:seed
```

O seed cria:
- **Admin**: `admin@example.com` / `password123`
- **Aluno**: `student@example.com` / `password123`
- 3 prompts de exemplo e 1 convite pendente

### 4. Inicie o servidor

```bash
npm run dev
```

Acesse `http://localhost:3000` e faça login como admin.

### 5. Configure a IA

No painel Admin (`/admin`), aba **Configurações da IA**, preencha:

| Campo | Exemplo |
|---|---|
| Base URL | `https://api.openai.com/v1` |
| API Key | `sk-...` |
| Modelo | `gpt-4o` |

Também funciona com OpenRouter, Ollama (`http://localhost:11434/v1`), LM Studio, ou qualquer endpoint compatível.

---

## Estrutura

```
promptlab/
├── prisma/
│   ├── schema.prisma          # Schema do banco (6 models)
│   ├── seed.ts                # Dados iniciais
│   └── migrations/            # Migrações Prisma
├── src/
│   ├── app/
│   │   ├── page.tsx           # Login
│   │   ├── cadastro/page.tsx  # Registro (por convite)
│   │   ├── lab/page.tsx       # Lab de prompts
│   │   ├── banco/page.tsx     # Banco de prompts
│   │   ├── admin/page.tsx     # Painel admin
│   │   ├── providers.tsx      # SessionProvider
│   │   ├── layout.tsx         # Layout raiz
│   │   ├── globals.css        # Design system
│   │   └── api/
│   │       ├── auth/[...nextauth]/  # NextAuth
│   │       ├── ai/stream/          # Streaming de IA
│   │       ├── ai/categorize/      # Auto-categorização
│   │       ├── config/             # Config do provedor IA
│   │       ├── invites/            # Sistema de convites
│   │       └── prompts/            # CRUD de prompts
│   ├── components/
│   │   ├── AppHeader.tsx      # Navegação
│   │   ├── PromptEditor.tsx   # Editor de prompts
│   │   ├── AIResponse.tsx     # Exibição da resposta IA
│   │   ├── PromptCard.tsx     # Card no banco
│   │   ├── SearchBar.tsx      # Busca com debounce
│   │   ├── CategoryFilter.tsx # Filtro por categoria
│   │   ├── ConfigForm.tsx     # Form de config IA
│   │   └── InviteManager.tsx  # Gestão de convites
│   ├── lib/
│   │   ├── ai.ts              # Funções de IA (stream + categorize)
│   │   ├── auth.ts            # Config NextAuth
│   │   ├── auth-helpers.ts    # Hash, validação, roles
│   │   ├── db.ts              # Prisma client singleton
│   │   └── invite-helpers.ts  # Lógica de convites
│   ├── middleware.ts          # Proteção de rotas
│   ├── types/
│   │   └── next-auth.d.ts    # Tipos estendidos do NextAuth
│   └── __tests__/
│       ├── unit/              # 10 testes unitários (Jest)
│       └── e2e/               # 4 testes E2E (Playwright)
└── scripts/
    └── init-test-db.js        # Setup do banco de testes
```

---

## API

Todas as rotas protegidas exigem autenticação via sessão NextAuth.

### Autenticação

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| POST | `/api/auth/[...nextauth]` | Login/logout | Pública |

### IA

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| POST | `/api/ai/stream` | Streaming de resposta IA (SSE) | Aluno+ |
| POST | `/api/ai/categorize` | Auto-categorização de prompt | Aluno+ |

**POST /api/ai/stream**
```json
{ "prompt": "Explique fotossíntese para um aluno do ensino médio" }
```
Retorna: `text/event-stream` com chunks de texto em tempo real.

**POST /api/ai/categorize**
```json
{ "prompt": "Explique fotossíntese para um aluno do ensino médio" }
```
Retorna:
```json
{
  "category": "Ciencias",
  "taskType": "Explicacao",
  "complexity": "Basico",
  "technique": "instrucao-direta"
}
```

### Prompts

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| GET | `/api/prompts` | Listar prompts (busca, filtro, paginação) | Aluno+ |
| POST | `/api/prompts` | Salvar novo prompt | Aluno+ |

**GET /api/prompts?search=fotossíntese&categories=Ciencias,Matematica&page=1&limit=12**

Retorna:
```json
{
  "prompts": [
    {
      "id": "...",
      "content": "...",
      "response": "...",
      "category": "Ciencias",
      "taskType": "Explicacao",
      "complexity": "Basico",
      "technique": "instrucao-direta",
      "author": { "name": "Maria" },
      "createdAt": "2026-05-17T..."
    }
  ],
  "pagination": { "page": 1, "limit": 12, "total": 1, "pages": 1 }
}
```

### Configuração IA

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| GET | `/api/config` | Obter config ativa | Admin |
| POST | `/api/config` | Criar nova config | Admin |

### Convites

| Método | Rota | Descrição | Auth |
|---|---|---|---|
| GET | `/api/invites` | Listar convites | Admin |
| POST | `/api/invites` | Criar convite | Admin |
| GET | `/api/invites/[token]` | Validar token de convite | Pública |
| POST | `/api/invites/[token]` | Registrar via convite | Pública |

---

## Testes

### Unitários (Jest)

```bash
npm test              # Todos os testes
npm run test:unit     # Apenas unitários
npm run test:coverage # Com relatório de cobertura
```

Cobertura mínima: **70%** em branches, functions, lines e statements.

| Arquivo | O que testa |
|---|---|
| `PromptEditor.test.tsx` | Renderização, onChange, valor, multiline |
| `AIResponse.test.tsx` | Estados: aguardando, carregando, conteúdo, streaming |
| `PromptCard.test.tsx` | Conteúdo, badges, autor, clique |
| `CategoryFilter.test.tsx` | Seleção, deseleção, multi-select, limpar |
| `ConfigForm.test.tsx` | Campos, validação de URL, onSave |
| `InviteManager.test.tsx` | Formulário, validação, lista, status |
| `SearchBar.test.tsx` | Input, debounce, limpar |
| `auth.test.ts` | Hash, verificação, validação de credenciais |
| `invite.test.ts` | Tokens, expiração, deduplicação, aceite |
| `db.test.ts` | Prisma client, models, DATABASE_URL |

### End-to-End (Playwright)

```bash
npm run test:e2e
```

| Arquivo | O que testa |
|---|---|
| `auth.spec.ts` | Login, credenciais inválidas, redirecionamento |
| `lab.spec.ts` | Interface, editor, salvamento, navegação |
| `admin.spec.ts` | Painel, configuração, convites, proteção de acesso |
| `banco.spec.ts` | Exibição, busca, filtros, navegação |

---

## Deploy

### Vercel (recomendado)

1. Push o código para o GitHub
2. Importe o repositório na [Vercel](https://vercel.com)
3. Configure as variáveis de ambiente (`DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`)
4. A Vercel detecta automaticamente Next.js e configura o build

### Outros ambientes

```bash
npm run build
npm start
```

O Prisma precisa de acesso ao banco para rodar. Certifique-se de que `DATABASE_URL` está configurada e rode `npx prisma migrate deploy` antes de iniciar.

---

## Modelo de Dados

```
┌──────────────┐       ┌──────────────┐
│     User     │       │    Invite    │
├──────────────┤       ├──────────────┤
│ id           │◄──┐   │ id           │
│ name         │   │   │ email        │
│ email        │   │   │ token        │
│ passwordHash │   │   │ status       │
│ role         │   │   │ expiresAt    │
└──────┬───────┘   │   │ senderId ────┼───┘
       │           │   └──────────────┘
       │           │
       ▼           │   ┌──────────────┐
┌──────────────┐   │   │    Prompt    │
│   Session    │   │   ├──────────────┤
├──────────────┤   │   │ id           │
│ sessionToken │   │   │ content      │
│ userId ──────┼───┘   │ response     │
└──────────────┘       │ category     │
                       │ taskType     │
┌──────────────┐       │ complexity   │
│   AIConfig   │       │ technique    │
├──────────────┤       │ authorId ────┼───► User
│ id           │       └──────────────┘
│ baseUrl      │
│ apiKey       │
│ model        │
│ isActive     │
└──────────────┘
```

---

## Licença

MIT
