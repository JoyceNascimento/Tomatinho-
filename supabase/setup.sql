-- Tomatinho: lista compartilhada. Cole tudo no SQL Editor do Supabase e clique em Run.

create table if not exists public.lists (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  goal numeric not null default 1000,
  owner uuid not null default auth.uid() references auth.users on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.list_members (
  list_id uuid not null references public.lists on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  display_name text not null default '',
  primary key (list_id, user_id)
);

create table if not exists public.items (
  list_id uuid not null references public.lists on delete cascade,
  id text not null,
  name text not null,
  qty integer not null default 1,
  unit text not null default '',
  price numeric not null default 0,
  aisle text not null default 'Outros',
  on_cart boolean not null default false,
  checked_by uuid,
  checked_by_name text,
  deleted boolean not null default false,
  updated_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  primary key (list_id, id)
);

create or replace function public.is_member(l uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from list_members where list_id = l and user_id = auth.uid())
$$;

create or replace function public.add_owner_member() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into list_members (list_id, user_id) values (new.id, new.owner) on conflict do nothing;
  return new;
end $$;
drop trigger if exists lists_owner_member on public.lists;
create trigger lists_owner_member after insert on public.lists for each row execute function public.add_owner_member();

-- Entrar numa lista pelo link de convite
create or replace function public.join_list(p_list uuid, p_name text) returns json
language plpgsql security definer set search_path = public as $$
declare r lists;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into r from lists where id = p_list;
  if not found then raise exception 'list not found'; end if;
  insert into list_members (list_id, user_id, display_name) values (p_list, auth.uid(), coalesce(p_name, ''))
    on conflict (list_id, user_id) do update set display_name = excluded.display_name;
  return row_to_json(r);
end $$;
revoke all on function public.join_list(uuid, text) from public, anon;
grant execute on function public.join_list(uuid, text) to authenticated;

alter table public.lists enable row level security;
alter table public.list_members enable row level security;
alter table public.items enable row level security;

drop policy if exists "ver listas" on public.lists;
create policy "ver listas" on public.lists for select to authenticated using (owner = auth.uid() or public.is_member(id));
drop policy if exists "criar listas" on public.lists;
create policy "criar listas" on public.lists for insert to authenticated with check (owner = auth.uid());
drop policy if exists "editar listas" on public.lists;
create policy "editar listas" on public.lists for update to authenticated using (public.is_member(id));
drop policy if exists "apagar listas" on public.lists;
create policy "apagar listas" on public.lists for delete to authenticated using (owner = auth.uid());

drop policy if exists "ver membros" on public.list_members;
create policy "ver membros" on public.list_members for select to authenticated using (public.is_member(list_id));
drop policy if exists "mudar meu nome" on public.list_members;
create policy "mudar meu nome" on public.list_members for update to authenticated using (user_id = auth.uid());
drop policy if exists "sair da lista" on public.list_members;
create policy "sair da lista" on public.list_members for delete to authenticated using (user_id = auth.uid());

drop policy if exists "itens da lista" on public.items;
create policy "itens da lista" on public.items for all to authenticated using (public.is_member(list_id)) with check (public.is_member(list_id));

-- Tempo real
do $$ begin
  alter publication supabase_realtime add table public.items;
exception when duplicate_object then null; end $$;
do $$ begin
  alter publication supabase_realtime add table public.lists;
exception when duplicate_object then null; end $$;

-- Permissões da API para quem está logado (o RLS acima decide quais linhas)
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.lists, public.list_members, public.items to authenticated;
grant execute on function public.is_member(uuid) to authenticated;

-- Itens guardados para a próxima compra
alter table public.items add column if not exists later boolean not null default false;

-- Apagar conta (Perfil › Apagar conta): a pessoa apaga o próprio usuário.
-- As listas que ela criou e a participação dela em outras listas somem em cascata.
create or replace function public.delete_me() returns void
language sql security definer set search_path = public, auth as $$
  delete from auth.users where id = auth.uid();
$$;
revoke all on function public.delete_me() from public, anon;
grant execute on function public.delete_me() to authenticated;

-- Uso da IA (foto da lista): conta quantas vezes cada pessoa usou no mês.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users on delete cascade,
  month text not null,
  kind text not null,
  n int not null default 0,
  primary key (user_id, month, kind)
);
alter table public.ai_usage enable row level security;
drop policy if exists "ver meu uso" on public.ai_usage;
create policy "ver meu uso" on public.ai_usage for select to authenticated using (user_id = auth.uid());

-- Soma 1 ao uso do mês e devolve quantos restam; -1 se o limite acabou.
create or replace function public.ai_use(p_kind text, p_limit int) returns int
language plpgsql security definer set search_path = public as $$
declare m text := to_char(now() at time zone 'America/Sao_Paulo', 'YYYY-MM'); cur int;
begin
  if auth.uid() is null then return -1; end if;
  insert into ai_usage (user_id, month, kind, n) values (auth.uid(), m, p_kind, 0) on conflict do nothing;
  select n into cur from ai_usage where user_id = auth.uid() and month = m and kind = p_kind for update;
  if cur >= p_limit then return -1; end if;
  update ai_usage set n = n + 1 where user_id = auth.uid() and month = m and kind = p_kind;
  return p_limit - cur - 1;
end $$;
revoke all on function public.ai_use(text, int) from public, anon;
grant execute on function public.ai_use(text, int) to authenticated;

-- Backup da conta: histórico, pontos e preferências de cada pessoa (as listas ficam em lists/items).
create table if not exists public.profiles (
  user_id uuid primary key default auth.uid() references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
drop policy if exists "meu perfil" on public.profiles;
create policy "meu perfil" on public.profiles for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
grant select, insert, update, delete on public.profiles to authenticated;

-- v8: quem entrou e quando, dono pode remover pessoas, aviso em tempo real e prévia do convite
alter table public.list_members add column if not exists joined_at timestamptz not null default now();
drop policy if exists "dono remove" on public.list_members;
create policy "dono remove" on public.list_members for delete to authenticated
  using (exists (select 1 from public.lists l where l.id = list_id and l.owner = auth.uid()));
do $$ begin
  alter publication supabase_realtime add table public.list_members;
exception when duplicate_object then null; end $$;
create or replace function public.invite_info(p_list uuid) returns json
language sql stable security definer set search_path = public as $$
  select json_build_object(
    'name', l.name,
    'items', (select count(*) from items i where i.list_id = l.id and not coalesce(i.deleted, false)),
    'owner', (select m.display_name from list_members m where m.list_id = l.id and m.user_id = l.owner),
    'people', (select coalesce(json_agg(m.display_name order by m.joined_at), '[]'::json) from list_members m where m.list_id = l.id))
  from lists l where l.id = p_list
$$;
revoke all on function public.invite_info(uuid) from public;
grant execute on function public.invite_info(uuid) to anon, authenticated;
