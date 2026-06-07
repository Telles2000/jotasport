-- ============================================================
--  JOTASPORT — SEGURANÇA / SUPER ADMIN
--  Rode DEPOIS do supabase-schema.sql.
--  Supabase > SQL Editor > New query > colar > RUN
--
--  👉 ANTES DE RODAR: troque  SEU-EMAIL@exemplo.com  (aparece
--     4 vezes abaixo) pelo e-mail que VOCÊ vai usar pra logar
--     no painel. Use o atalho "Localizar e substituir".
-- ============================================================

-- 1) Remove as regras abertas (temporárias) que criamos antes
drop policy if exists "produtos_publico"   on produtos;
drop policy if exists "pedidos_publico"     on pedidos;
drop policy if exists "site_stats_publico"  on site_stats;

-- 2) PRODUTOS
--    - qualquer visitante VÊ os produtos ativos (loja pública)
--    - só o super admin cria/edita/exclui
create policy "produtos_leitura_publica" on produtos
  for select using (ativo = true);

create policy "produtos_super_admin" on produtos
  for all to authenticated
  using      ( (auth.jwt() ->> 'email') = 'SEU-EMAIL@exemplo.com' )
  with check ( (auth.jwt() ->> 'email') = 'SEU-EMAIL@exemplo.com' );

-- 3) PEDIDOS
--    - cliente pode CRIAR pedido no checkout (sem login)
--    - só o super admin lê e atualiza
create policy "pedidos_criar_publico" on pedidos
  for insert with check (true);

create policy "pedidos_super_admin_ler" on pedidos
  for select to authenticated
  using ( (auth.jwt() ->> 'email') = 'SEU-EMAIL@exemplo.com' );

create policy "pedidos_super_admin_editar" on pedidos
  for update to authenticated
  using ( (auth.jwt() ->> 'email') = 'SEU-EMAIL@exemplo.com' );

-- 4) SITE_STATS — só o super admin lê (o número de visitas no painel)
create policy "stats_super_admin_ler" on site_stats
  for select to authenticated
  using ( (auth.jwt() ->> 'email') = 'SEU-EMAIL@exemplo.com' );

-- 5) Contadores funcionam pra visitante anônimo SEM expor a tabela:
--    as funções rodam com SECURITY DEFINER (ignoram o RLS).
create or replace function inc_visita() returns void
  language sql security definer set search_path = public as $$
  update site_stats set visitas = visitas + 1 where id = 1;
$$;

create or replace function inc_visualizacao(pid uuid) returns void
  language sql security definer set search_path = public as $$
  update produtos set visualizacoes = visualizacoes + 1 where id = pid;
$$;

grant execute on function inc_visita()            to anon, authenticated;
grant execute on function inc_visualizacao(uuid)  to anon, authenticated;
