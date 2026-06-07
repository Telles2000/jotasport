-- ============================================================
--  JOTASPORT — banco de dados (Supabase)
--  Cole TODO este conteúdo no Supabase:
--    Menu lateral > SQL Editor > New query > colar > RUN
-- ============================================================

-- 1) TABELA DE PRODUTOS
create table if not exists produtos (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  categoria text,
  preco numeric not null default 0,
  tag text,
  tamanhos text[] default '{}',
  img text,
  visualizacoes int default 0,
  ativo boolean default true,
  criado_em timestamptz default now()
);

-- 2) TABELA DE PEDIDOS
create table if not exists pedidos (
  id uuid primary key default gen_random_uuid(),
  cliente_nome text,
  cliente_email text,
  cliente_tel text,
  itens jsonb,
  total numeric default 0,
  status text default 'novo',
  criado_em timestamptz default now()
);

-- 3) CONTADOR DE VISITAS DO SITE
create table if not exists site_stats (
  id int primary key default 1,
  visitas bigint default 0
);
insert into site_stats (id, visitas) values (1, 0) on conflict (id) do nothing;

-- 4) FUNÇÕES que somam +1 nas visitas e visualizações
create or replace function inc_visita() returns void language sql as $$
  update site_stats set visitas = visitas + 1 where id = 1;
$$;

create or replace function inc_visualizacao(pid uuid) returns void language sql as $$
  update produtos set visualizacoes = visualizacoes + 1 where id = pid;
$$;

-- 5) SEGURANÇA (RLS)
-- ⚠️ ATENÇÃO: como ainda NÃO há login, liberamos acesso público
--    pra tudo funcionar de cara. ISSO É TEMPORÁRIO.
--    Antes de divulgar a loja de verdade, adicione login no /admin
--    e troque as políticas de escrita (insert/update/delete) por
--    "apenas usuário autenticado". A leitura pública pode ficar.
alter table produtos   enable row level security;
alter table pedidos    enable row level security;
alter table site_stats enable row level security;

create policy "produtos_publico"   on produtos   for all using (true) with check (true);
create policy "pedidos_publico"     on pedidos    for all using (true) with check (true);
create policy "site_stats_publico"  on site_stats for all using (true) with check (true);

-- 6) ALGUNS PRODUTOS DE EXEMPLO (pode apagar depois)
insert into produtos (nome, categoria, preco, tag, tamanhos) values
  ('Brasil 26',         'Seleções', 119.90, 'Mais vendida', '{P,M,G,GG}'),
  ('Argentina 26',      'Seleções', 119.90, '',             '{P,M,G,GG}'),
  ('Portugal 26',       'Seleções', 119.90, '',             '{P,M,G,GG}'),
  ('Brasil Retrô 2002', 'Retrô',    139.90, 'Edição',       '{M,G,GG}'),
  ('Real Madrid',       'Clubes',   109.90, '',             '{P,M,G,GG}'),
  ('Barcelona',         'Clubes',   109.90, '',             '{P,M,G,GG}');
