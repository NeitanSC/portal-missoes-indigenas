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

1. Crie (ou reative) o projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode em ordem:
   - `supabase/migrations/001_schema_and_rls.sql`
   - `supabase/migrations/002_missionary_contact_and_post_media.sql`
3. Copie `.env.example` para `.env.local` e preencha URL, anon key e service role key
   (**Project Settings → API**).

### 2. Login sem senha (código por e-mail + Google)

O login é por **código de 6 dígitos enviado ao e-mail** ou **Google**. Só entra quem
o administrador liberou em **Painel → Usuários** (a conta é criada na hora).

No painel do Supabase:

1. **Authentication → Sign In / Providers → Email**: deixe *Email* ligado e
   **desligue “Allow new users to sign up”** (cadastro público fechado).
2. **(Opcional, exige SMTP próprio — passo 5)** Sem SMTP próprio o Supabase não deixa
   editar os modelos e o e-mail traz um **link de acesso** (o portal já funciona assim:
   a pessoa abre o e-mail no mesmo aparelho e toca no link). Com SMTP configurado, em
   **Authentication → Emails → Templates → Magic link or OTP** troque o corpo para
   mostrar também o código, por exemplo:
   ```html
   <h2>Seu código de acesso</h2>
   <p>Use este código para entrar no Portal de Missões Indígenas:</p>
   <p style="font-size:28px;letter-spacing:6px"><strong>{{ .Token }}</strong></p>
   <p>Ele expira em 1 hora. Se não foi você, ignore este e-mail.</p>
   ```
3. **Authentication → URL Configuration**: *Site URL* = URL de produção, e em
   *Redirect URLs* adicione `https://SEU-DOMINIO/auth/callback` e
   `http://localhost:*/**` (desenvolvimento).
4. **Google**: crie um *OAuth Client ID* (tipo Web) no Google Cloud Console com o
   redirect `https://SEU-PROJETO.supabase.co/auth/v1/callback`, e cole o Client ID e
   o Secret em **Authentication → Providers → Google**.
5. **E-mail em produção**: o envio padrão do Supabase só manda poucos e-mails por
   hora (e só para membros do time do projeto em contas novas). Configure um SMTP próprio (Resend, Brevo etc.) em
   **Authentication → Emails → SMTP Settings**.

### 3. Primeiro administrador

Libere o seu e-mail uma vez pelo SQL Editor (depois disso, use o painel):

1. **Authentication → Users → Add user** com o seu e-mail (marque *Auto confirm*).
2. ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'seu@email.com';
   ```

### 4. Deploy (Vercel)

1. Importe o repositório na Vercel.
2. Cadastre as mesmas variáveis do `.env.example` (incluindo `NEXT_PUBLIC_SITE_URL`).
3. Atualize *Site URL* e *Redirect URLs* do Supabase com o domínio final.

### 5. Desenvolvimento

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
├── proxy.ts                # Proteção de rotas + refresh de sessão (antigo middleware)
└── types/                  # Tipos TypeScript
```

## Segurança

- **XSS**: React escapa conteúdo; URLs de imagem validadas (`isSafeImageUrl`)
- **CSRF**: Server Actions do Next.js com cookies httpOnly do Supabase SSR
- **RLS**: políticas no banco — visitantes só leem; missionários gerenciam próprios posts; admin acesso total
- **Validação**: Zod em login (e-mail/código), posts, missionários e convites de usuário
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
