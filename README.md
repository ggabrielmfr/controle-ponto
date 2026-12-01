# Controle de Ponto de Funcionários

Aplicação web completa para registro e acompanhamento de ponto: **React + Vite** no frontend e **Supabase** (Auth + PostgreSQL + RLS) como backend.

## Perfis
- **usuario**: registra a própria entrada/saída, vê o próprio histórico e envia justificativas.
- **admin**: gerencia funcionários, departamentos e registros de ponto; aprova ou rejeita justificativas.

## Tecnologias
React 18 · Vite · React Router 6 · TanStack Query 5 · Supabase (supabase-js) · Tailwind CSS 4 · Lucide

## Arquitetura
```
React (Vite)  →  supabase-js  →  Supabase
 interface         services/      ├── Auth (login/sessão)
 hooks (Query)                    ├── PostgreSQL (5 tabelas)
                                  └── RLS + triggers (segurança real)
```
O frontend só **reflete** as permissões; quem **garante** é o banco (RLS + triggers em `supabase/schema.sql`).

## Estrutura de pastas
```
src/
  lib/          supabase.js (cliente), format.js, erros.js, perfis.js
  services/     funções que falam com o Supabase (uma por tabela)
  hooks/        useQuery/useMutation (TanStack Query) por assunto
  contexts/     AuthContext (sessão + perfil)
  routes/       AppRoutes + RotaProtegida / RotaPerfil
  layouts/      AppLayout (menu), AuthLayout (login/cadastro)
  pages/        uma página por rota
  components/   componentes de domínio (formulários, StatusBadge, DadosConsulta...)
  components/ui/ componentes genéricos (Button, Card, Modal, Table, Toast...)
supabase/schema.sql   tabelas + RLS + triggers + dados iniciais
```

## Como rodar
1. Crie um projeto no Supabase e rode `supabase/schema.sql` no **SQL Editor**.
2. `cp .env.example .env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
3. `npm install` e `npm run dev`.
4. Crie sua conta em `/cadastro` e promova-a a admin (SQL no fim do `schema.sql`).

