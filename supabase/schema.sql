-- =====================================================================================
-- CONTROLE DE PONTO DE FUNCIONÁRIOS — banco de dados (Supabase / PostgreSQL)
--
-- Como usar: Supabase → SQL Editor → New query → cole este arquivo inteiro → Run.
-- (Rode uma vez em projeto novo. Para recomeçar, apague as tabelas antes.)
--
-- IDEIA CENTRAL DE SEGURANÇA
--   O frontend só ESCONDE coisas. Quem realmente PROTEGE é o banco:
--     1) RLS (Row Level Security): cada linha só é visível/alterável se a política permitir.
--     2) Triggers: forçam regras que a política sozinha não consegue (ex.: hora do ponto
--        vem do SERVIDOR, o usuário não pode inventar o horário nem o status).
--   Mesmo que alguém chame a API do Supabase direto, fora do site, as regras valem.
-- =====================================================================================


-- =====================================================================================
-- 1. TABELAS (nomes e campos exatamente como no enunciado + extras pequenos)
-- =====================================================================================

-- PERFIS: 1 linha por usuário do Supabase Auth. Guarda o papel (admin ou usuario).
-- Extra: "email" (para o admin identificar quem vincular a um funcionário).
create table public.perfis (
  id_perfil  bigint generated always as identity primary key,
  user_id    uuid not null unique references auth.users (id) on delete cascade,
  nome       text not null,
  email      text,
  perfil     text not null default 'usuario' check (perfil in ('admin', 'usuario')),
  created_at timestamptz not null default now()
);

create table public.departamentos (
  id_departamento bigint generated always as identity primary key,
  nome            text not null unique,
  descricao       text,
  ativo           boolean not null default true
);

-- user_id é opcional: o funcionário pode ser cadastrado antes de ter login.
-- "unique" garante que um login pertence a no máximo um funcionário.
-- on delete restrict: não dá para apagar um departamento que ainda tem funcionários.
create table public.funcionarios (
  id_funcionario  bigint generated always as identity primary key,
  id_departamento bigint not null references public.departamentos (id_departamento) on delete restrict,
  user_id         uuid unique references auth.users (id) on delete set null,
  nome            text not null,
  cargo           text not null,
  ativo           boolean not null default true
);
create index on public.funcionarios (id_departamento);

-- Um registro por funcionário por dia (unique). Status:
--   aberto     = entrada registrada, saída ainda não
--   completo   = entrada e saída registradas
--   justificado= existe justificativa APROVADA para este registro (definido por trigger)
-- on delete restrict: não apaga funcionário que já tem histórico (use "ativo = false").
create table public.registros_pontos (
  id_registro_ponto bigint generated always as identity primary key,
  id_funcionario    bigint not null references public.funcionarios (id_funcionario) on delete restrict,
  data              date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  hora_entrada      time not null,
  hora_saida        time,
  status            text not null default 'aberto' check (status in ('aberto', 'completo', 'justificado')),
  unique (id_funcionario, data),
  check (hora_saida is null or hora_saida >= hora_entrada)
);
create index on public.registros_pontos (data);

-- Extra: "parecer" = resposta do administrador (obrigatória na interface ao rejeitar).
create table public.justificativas (
  id_justificativa  bigint generated always as identity primary key,
  id_registro_ponto bigint not null references public.registros_pontos (id_registro_ponto) on delete cascade,
  descricao         text not null check (char_length(btrim(descricao)) >= 10),
  data_justificativa date not null default ((now() at time zone 'America/Sao_Paulo')::date),
  status            text not null default 'pendente' check (status in ('pendente', 'aprovada', 'rejeitada')),
  parecer           text
);
create index on public.justificativas (id_registro_ponto);


-- =====================================================================================
-- 2. FUNÇÕES AUXILIARES (usadas pelas políticas)
--
-- Por que "security definer"? A política de PERFIS precisaria consultar a própria tabela
-- PERFIS para saber se você é admin -> recursão infinita. A função roda com os direitos do
-- dono (ignora RLS) e devolve só um booleano/id sobre o PRÓPRIO usuário logado (auth.uid()).
-- "set search_path = ''" é a proteção padrão contra sequestro de nomes em funções definer.
-- =====================================================================================

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.perfis
    where user_id = (select auth.uid()) and perfil = 'admin'
  );
$$;

-- id do funcionário ATIVO ligado ao usuário logado (ou null).
create or replace function public.meu_id_funcionario()
returns bigint
language sql stable security definer set search_path = ''
as $$
  select id_funcionario from public.funcionarios
  where user_id = (select auth.uid()) and ativo
  limit 1;
$$;

revoke execute on function public.is_admin(), public.meu_id_funcionario() from public, anon;
grant  execute on function public.is_admin(), public.meu_id_funcionario() to authenticated;


-- =====================================================================================
-- 3. TRIGGERS (regras que a política sozinha não garante)
-- =====================================================================================

-- 3.1 Todo novo usuário do Supabase Auth ganha um PERFIL com papel 'usuario'.
--     O papel NUNCA vem do que o cliente envia: ninguém vira admin se cadastrando.
--     (O primeiro admin é promovido manualmente — ver o fim deste arquivo.)
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.perfis (user_id, nome, email, perfil)
  values (
    new.id,
    coalesce(nullif(btrim(new.raw_user_meta_data ->> 'nome'), ''), split_part(new.email, '@', 1)),
    new.email,
    'usuario'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();


-- 3.2 Registro de ponto: para NÃO-admin, data/hora/status são definidos pelo servidor.
--     O usuário só consegue: criar a entrada de HOJE e fechar a saída de HOJE, na hora real.
--     Admin pode ajustar qualquer campo (correções). Sem usuário logado (SQL Editor/service_role)
--     também não há restrição — por isso dá para popular dados de teste pelo SQL Editor.
create or replace function public.registros_pontos_regras()
returns trigger
language plpgsql set search_path = ''
as $$
declare
  agora timestamp := now() at time zone 'America/Sao_Paulo';
begin
  -- Sem usuário logado (SQL Editor, service_role) ou admin: contexto confiável, não força nada.
  if (select auth.uid()) is null or public.is_admin() then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.data         := agora::date;
    new.hora_entrada := agora::time(0);
    new.hora_saida   := null;
    new.status       := 'aberto';
  else -- UPDATE (a política só deixa chegar aqui em registro próprio e ainda sem saída)
    if old.data <> agora::date then
      raise exception 'A saída só pode ser registrada no mesmo dia da entrada. Envie uma justificativa.';
    end if;
    new.id_funcionario := old.id_funcionario;
    new.data           := old.data;
    new.hora_entrada   := old.hora_entrada;
    new.hora_saida     := agora::time(0);
    new.status         := 'completo';
  end if;
  return new;
end;
$$;

create trigger registros_pontos_regras
  before insert or update on public.registros_pontos
  for each row execute function public.registros_pontos_regras();


-- 3.3 Justificativa criada por NÃO-admin sempre nasce 'pendente', sem parecer, com a data de hoje.
--     Assim o usuário não consegue "se auto-aprovar" mandando status='aprovada' no INSERT.
create or replace function public.justificativas_regras()
returns trigger
language plpgsql set search_path = ''
as $$
begin
  if (select auth.uid()) is not null and not public.is_admin() then
    new.status             := 'pendente';
    new.parecer            := null;
    new.data_justificativa := (now() at time zone 'America/Sao_Paulo')::date;
  end if;
  return new;
end;
$$;

create trigger justificativas_regras
  before insert on public.justificativas
  for each row execute function public.justificativas_regras();


-- 3.4 Quando o admin APROVA uma justificativa, o registro vira 'justificado' (atômico, no banco).
--     Se a aprovação for desfeita, o registro volta a 'aberto'/'completo'.
create or replace function public.justificativa_decidida()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if new.status = 'aprovada' and old.status is distinct from 'aprovada' then
    update public.registros_pontos set status = 'justificado'
    where id_registro_ponto = new.id_registro_ponto;
  elsif old.status = 'aprovada' and new.status <> 'aprovada' then
    update public.registros_pontos
    set status = case when hora_saida is null then 'aberto' else 'completo' end
    where id_registro_ponto = new.id_registro_ponto;
  end if;
  return new;
end;
$$;

create trigger justificativa_decidida
  after update of status on public.justificativas
  for each row execute function public.justificativa_decidida();


-- =====================================================================================
-- 4. PERMISSÕES BÁSICAS (GRANT) + RLS
--
-- Duas camadas: GRANT diz QUAIS operações o papel "authenticated" pode tentar;
-- as POLÍTICAS (RLS) dizem EM QUAIS LINHAS. "anon" (visitante sem login) não acessa nada.
-- Com RLS ligado e SEM política para uma operação, essa operação é NEGADA para todos.
-- =====================================================================================

revoke all on all tables in schema public from anon;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;

alter table public.perfis            enable row level security;
alter table public.departamentos     enable row level security;
alter table public.funcionarios      enable row level security;
alter table public.registros_pontos  enable row level security;
alter table public.justificativas    enable row level security;


-- -------------------------------------------------------------------------------------
-- 4.1 PERFIS
--   SELECT : usuário vê só o próprio perfil; admin vê todos (precisa para vincular funcionários).
--   INSERT : NENHUMA política -> ninguém insere pela API; só o trigger handle_new_user cria.
--   UPDATE : só admin (promover/rebaixar). Usuário NÃO pode alterar o próprio papel
--            (senão qualquer um viraria admin).
--   DELETE : NENHUMA política -> perfil some apenas junto com o usuário (on delete cascade).
-- -------------------------------------------------------------------------------------
create policy perfis_select on public.perfis
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy perfis_update_admin on public.perfis
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());


-- -------------------------------------------------------------------------------------
-- 4.2 DEPARTAMENTOS
--   SELECT : qualquer usuário logado (o usuário comum precisa ver o nome do seu departamento).
--   INSERT / UPDATE / DELETE : só admin.
-- -------------------------------------------------------------------------------------
create policy departamentos_select on public.departamentos
  for select to authenticated
  using (true);

create policy departamentos_insert_admin on public.departamentos
  for insert to authenticated
  with check (public.is_admin());

create policy departamentos_update_admin on public.departamentos
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy departamentos_delete_admin on public.departamentos
  for delete to authenticated
  using (public.is_admin());


-- -------------------------------------------------------------------------------------
-- 4.3 FUNCIONARIOS
--   SELECT : admin vê todos; usuário vê SÓ a própria linha (user_id = auth.uid()).
--   INSERT / UPDATE / DELETE : só admin. O usuário comum não altera nem o próprio cadastro
--            (cargo, departamento, ativo) e não mexe em dados de terceiros.
-- -------------------------------------------------------------------------------------
create policy funcionarios_select on public.funcionarios
  for select to authenticated
  using (public.is_admin() or user_id = (select auth.uid()));

create policy funcionarios_insert_admin on public.funcionarios
  for insert to authenticated
  with check (public.is_admin());

create policy funcionarios_update_admin on public.funcionarios
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy funcionarios_delete_admin on public.funcionarios
  for delete to authenticated
  using (public.is_admin());


-- -------------------------------------------------------------------------------------
-- 4.4 REGISTROS_PONTOS
--   SELECT : admin vê todos; usuário vê só os do SEU funcionário (meu_id_funcionario()).
--   INSERT : admin qualquer um; usuário só para si (o trigger fixa data/hora/status = agora).
--   UPDATE : admin qualquer um; usuário só em registro PRÓPRIO e ainda SEM saída
--            (o trigger fixa a saída = agora e impede mexer em outros campos).
--            Registro já fechado não pode mais ser alterado pelo usuário: correção = justificativa.
--   DELETE : só admin.
-- -------------------------------------------------------------------------------------
create policy registros_select on public.registros_pontos
  for select to authenticated
  using (public.is_admin() or id_funcionario = public.meu_id_funcionario());

create policy registros_insert on public.registros_pontos
  for insert to authenticated
  with check (public.is_admin() or id_funcionario = public.meu_id_funcionario());

create policy registros_update on public.registros_pontos
  for update to authenticated
  using (
    public.is_admin()
    or (id_funcionario = public.meu_id_funcionario() and hora_saida is null)
  )
  with check (public.is_admin() or id_funcionario = public.meu_id_funcionario());

create policy registros_delete_admin on public.registros_pontos
  for delete to authenticated
  using (public.is_admin());


-- -------------------------------------------------------------------------------------
-- 4.5 JUSTIFICATIVAS
--   SELECT : admin vê todas; usuário vê só as ligadas a registros SEUS.
--   INSERT : admin qualquer; usuário só para registro SEU (o trigger força status 'pendente').
--   UPDATE : SÓ admin (aprovar/rejeitar e escrever o parecer). Usuário nunca decide.
--   DELETE : admin qualquer; usuário só cancela justificativa SUA que ainda esteja 'pendente'.
-- -------------------------------------------------------------------------------------
create policy justificativas_select on public.justificativas
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.registros_pontos r
      where r.id_registro_ponto = justificativas.id_registro_ponto
        and r.id_funcionario = public.meu_id_funcionario()
    )
  );

create policy justificativas_insert on public.justificativas
  for insert to authenticated
  with check (
    public.is_admin()
    or exists (
      select 1 from public.registros_pontos r
      where r.id_registro_ponto = justificativas.id_registro_ponto
        and r.id_funcionario = public.meu_id_funcionario()
    )
  );

create policy justificativas_update_admin on public.justificativas
  for update to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create policy justificativas_delete on public.justificativas
  for delete to authenticated
  using (
    public.is_admin()
    or (
      status = 'pendente'
      and exists (
        select 1 from public.registros_pontos r
        where r.id_registro_ponto = justificativas.id_registro_ponto
          and r.id_funcionario = public.meu_id_funcionario()
      )
    )
  );


-- =====================================================================================
-- 5. DADOS INICIAIS
-- =====================================================================================
insert into public.departamentos (nome, descricao) values
  ('Tecnologia',     'Desenvolvimento e suporte de TI'),
  ('Recursos Humanos', 'Gestão de pessoas e folha'),
  ('Financeiro',     'Contas a pagar, receber e controladoria'),
  ('Atendimento',    'Relacionamento com clientes')
on conflict (nome) do nothing;


-- =====================================================================================
-- 6. PRIMEIRO ADMINISTRADOR (rode DEPOIS de criar sua conta pela tela de cadastro do site)
--
--   update public.perfis set perfil = 'admin' where email = 'seu-email@exemplo.com';
--
-- Depois disso, o admin cria funcionários e vincula cada um a um usuário cadastrado.
-- =====================================================================================
