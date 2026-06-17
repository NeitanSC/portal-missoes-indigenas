# Portal de Missões Indígenas

Portal web para divulgação de missões indígenas com área restrita para postagens, construído com **Next.js (App Router)**, **Tailwind CSS** e **Supabase** (Database, Auth e Storage).

## Funcionalidades

- **Página pública**: perfis de missionários e feed de atualizações (timeline)
- **Autenticação** via Supabase Auth
- **RBAC**: roles `admin`, `missionario` e `visitante`
- **RLS** rigoroso no PostgreSQL
- **Middleware** protegendo rotas `/dashboard` e `/dashboard/admin`
- **Validação** com Zod (frontend e server actions)
- **Upload** de imagens para Supabase Storage

## Configuração

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com)
2. No **SQL Editor**, execute o arquivo `supabase/migrations/001_schema_and_rls.sql`
3. Em **Authentication → Providers**, habilite Email/Password
4. Copie URL e anon key para `.env.local`:

```bash
cp .env.local.example .env.local
```

### 2. Primeiro administrador

1. Registre uma conta em **Authentication → Users** (ou via signup se habilitado)
2. Execute no SQL Editor:

```sql
UPDATE public.profiles SET role = 'admin' WHERE email = 'seu@email.com';
```

### 3. Desenvolvimento

```bash
npm install
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000).

## Estrutura

```
src/
├── app/                    # App Router (páginas e layouts)
├── components/             # UI modular (público, dashboard, auth)
├── lib/
│   ├── actions/            # Server Actions (mutations + upload)
│   ├── auth/rbac.ts        # Controle de acesso por role
│   ├── supabase/           # Clientes browser/server/middleware
│   ├── validations/        # Schemas Zod
│   └── utils/              # Sanitização e helpers
├── middleware.ts           # Proteção de rotas + refresh de sessão
└── types/                  # Tipos TypeScript
```

## Segurança

- **XSS**: React escapa conteúdo; URLs de imagem validadas (`isSafeImageUrl`)
- **CSRF**: Server Actions do Next.js com cookies httpOnly do Supabase SSR
- **RLS**: políticas no banco — visitantes só leem; missionários gerenciam próprios posts; admin acesso total
- **Validação**: Zod em login, posts, missionários e convites de usuário
- **Storage**: uploads limitados por tipo MIME, tamanho (5MB) e pasta por usuário

## Roles

| Role         | Público | Posts próprios | Posts todos | Missionários | Usuários |
|--------------|---------|----------------|-------------|--------------|----------|
| visitante    | Leitura | —              | —           | —            | —        |
| missionario  | Leitura | CRUD           | —           | —            | —        |
| admin        | Leitura | CRUD           | CRUD        | CRUD         | CRUD     |

## Scripts

- `npm run dev` — servidor de desenvolvimento
- `npm run build` — build de produção
- `npm run start` — servidor de produção
- `npm run lint` — ESLint
