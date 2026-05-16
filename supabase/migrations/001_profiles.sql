-- LearnSphere: profiles linked to auth.users
-- Run in Supabase SQL Editor: https://supabase.com/dashboard/project/fsnusovfldmlczmjduqf/sql

-- ---------------------------------------------------------------------------
-- Enum: user roles
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.user_role as enum (
    'super_admin',
    'tenant_admin',
    'teacher',
    'student'
  );
exception
  when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Tenants (schools) — optional link for tenant_admin / teacher / student
-- ---------------------------------------------------------------------------
create table if not exists public.tenants (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique,
  region text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.tenants enable row level security;

-- Authenticated users can read tenants (for assignment UI later)
drop policy if exists "Authenticated users can read tenants" on public.tenants;
create policy "Authenticated users can read tenants"
  on public.tenants for select
  to authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text not null,
  role public.user_role not null default 'student',
  tenant_id uuid references public.tenants (id) on delete set null,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_tenant_id_idx on public.profiles (tenant_id);
create index if not exists profiles_email_idx on public.profiles (email);

alter table public.profiles enable row level security;

drop policy if exists "Users can read own profile" on public.profiles;
create policy "Users can read own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Super admins can read all profiles (security definer avoids RLS recursion)
create or replace function public.is_super_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$;

drop policy if exists "Super admins can read all profiles" on public.profiles;
create policy "Super admins can read all profiles"
  on public.profiles for select
  to authenticated
  using (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists tenants_updated_at on public.tenants;
create trigger tenants_updated_at
  before update on public.tenants
  for each row execute procedure public.set_updated_at();

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.set_updated_at();

-- Normalize role from signup metadata (invalid values → student)
create or replace function public.parse_user_role(raw text)
returns public.user_role
language plpgsql
immutable
as $$
begin
  return case raw
    when 'super_admin' then 'super_admin'::public.user_role
    when 'tenant_admin' then 'tenant_admin'::public.user_role
    when 'teacher' then 'teacher'::public.user_role
    when 'student' then 'student'::public.user_role
    else 'student'::public.user_role
  end;
end;
$$;

-- Auto-create profile when auth.users row is inserted
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  parsed_role public.user_role;
begin
  parsed_role := public.parse_user_role(new.raw_user_meta_data ->> 'role');

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'user'), '@', 1)),
    parsed_role
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Keep profile email in sync when auth email changes
create or replace function public.handle_user_email_updated()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.profiles
  set email = new.email, updated_at = now()
  where id = new.id;
  return new;
end;
$$;

drop trigger if exists on_auth_user_email_updated on auth.users;
create trigger on_auth_user_email_updated
  after update of email on auth.users
  for each row execute procedure public.handle_user_email_updated();

-- ---------------------------------------------------------------------------
-- Seed demo tenant (idempotent)
-- ---------------------------------------------------------------------------
insert into public.tenants (id, name, slug, region)
values (
  '00000000-0000-4000-8000-000000000001',
  'Lincoln Academy',
  'lincoln-academy',
  'North America'
)
on conflict (slug) do nothing;

-- Expose profiles to PostgREST
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on public.profiles to authenticated;
grant select on public.tenants to authenticated;
grant all on public.profiles to service_role;
grant all on public.tenants to service_role;

-- Backfill profiles for users created before this migration
insert into public.profiles (id, email, full_name, role)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'full_name', split_part(coalesce(u.email, 'user'), '@', 1)),
  public.parse_user_role(u.raw_user_meta_data ->> 'role')
from auth.users u
where not exists (select 1 from public.profiles p where p.id = u.id)
on conflict (id) do nothing;
