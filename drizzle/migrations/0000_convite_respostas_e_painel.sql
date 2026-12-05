create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.confirmacoes (
  id uuid primary key default gen_random_uuid(),
  nome text not null check (char_length(nome) between 1 and 200),
  email text not null check (char_length(email) between 3 and 320),
  situacao text not null check (situacao in ('Estarei presente', 'Não poderei ir')),
  acompanhantes integer not null default 0 check (acompanhantes between 0 and 4),
  recado text not null default '' check (char_length(recado) <= 2000),
  numero text not null default '' check (char_length(numero) <= 10),
  created_at timestamptz not null default now()
);
create index confirmacoes_created_at_idx on public.confirmacoes (created_at desc);
grant select, delete on public.confirmacoes to authenticated;
grant all on public.confirmacoes to service_role;
alter table public.confirmacoes enable row level security;
create policy "Admins can read confirmacoes" on public.confirmacoes
  for select to authenticated using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete confirmacoes" on public.confirmacoes
  for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create or replace function public.assign_owner_role()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if lower(new.email) = 'mensagens.dressa@gmail.com' then
    insert into public.user_roles (user_id, role) values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;
  return new;
end;
$$;
revoke execute on function public.assign_owner_role() from public, anon, authenticated;

create trigger on_auth_user_created_assign_owner_role
  after insert on auth.users
  for each row execute function public.assign_owner_role();