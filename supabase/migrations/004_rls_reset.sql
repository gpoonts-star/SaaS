-- Full RLS reset for profiles + tenants (run after 001, replaces 002 policy set if needed)
-- https://supabase.com/dashboard/project/fsnusovfldmlczmjduqf/sql

-- ---------------------------------------------------------------------------
-- Helpers (security definer)
-- ---------------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql stable security definer set search_path = public
as $$ select role from public.profiles where id = auth.uid(); $$;

create or replace function public.current_user_tenant_id()
returns uuid
language sql stable security definer set search_path = public
as $$ select tenant_id from public.profiles where id = auth.uid(); $$;

create or replace function public.is_super_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'super_admin'
  );
$$;

create or replace function public.is_tenant_admin()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'tenant_admin'
  );
$$;

create or replace function public.is_teacher()
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.profiles where id = auth.uid() and role = 'teacher'
  );
$$;

create or replace function public.shares_tenant_with(target_tenant_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select target_tenant_id is not null
    and public.current_user_tenant_id() = target_tenant_id;
$$;

-- ---------------------------------------------------------------------------
-- Triggers (role revert fix)
-- ---------------------------------------------------------------------------
create or replace function public.protect_student_profile_columns()
returns trigger language plpgsql as $$
begin
  if old.role = 'student'
     and new.role = 'student'
     and auth.uid() is not null
     and auth.uid() = old.id then
    new.id := old.id;
    new.role := old.role;
    new.tenant_id := old.tenant_id;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_student_profile on public.profiles;
create trigger protect_student_profile
  before update on public.profiles
  for each row execute procedure public.protect_student_profile_columns();

-- ---------------------------------------------------------------------------
-- Drop ALL profile + tenant policies
-- ---------------------------------------------------------------------------
do $$
declare pol record;
begin
  for pol in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public' and tablename in ('profiles', 'tenants')
  loop
    execute format('drop policy if exists %I on public.%I', pol.policyname, pol.tablename);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- PROFILES
-- ---------------------------------------------------------------------------
alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create policy "profiles_select_super_admin"
  on public.profiles for select to authenticated
  using (public.is_super_admin());

create policy "profiles_select_tenant_staff"
  on public.profiles for select to authenticated
  using (
    (public.is_tenant_admin() or public.is_teacher())
    and public.shares_tenant_with(tenant_id)
  );

create policy "profiles_insert_super_admin"
  on public.profiles for insert to authenticated
  with check (public.is_super_admin());

create policy "profiles_insert_tenant_admin"
  on public.profiles for insert to authenticated
  with check (
    public.is_tenant_admin()
    and role in ('student', 'teacher')
    and tenant_id is not null
    and tenant_id = public.current_user_tenant_id()
  );

create policy "profiles_insert_teacher"
  on public.profiles for insert to authenticated
  with check (
    public.is_teacher()
    and role = 'student'
    and tenant_id is not null
    and tenant_id = public.current_user_tenant_id()
  );

create policy "profiles_update_student_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id and role = 'student')
  with check (auth.uid() = id and role = 'student');

create policy "profiles_update_super_admin"
  on public.profiles for update to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "profiles_update_tenant_admin"
  on public.profiles for update to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(tenant_id)
    and role in ('student', 'teacher')
  )
  with check (
    public.is_tenant_admin()
    and tenant_id = public.current_user_tenant_id()
    and role in ('student', 'teacher')
  );

create policy "profiles_update_teacher_students"
  on public.profiles for update to authenticated
  using (
    public.is_teacher()
    and role = 'student'
    and public.shares_tenant_with(tenant_id)
  )
  with check (
    public.is_teacher()
    and role = 'student'
    and tenant_id = public.current_user_tenant_id()
  );

-- ---------------------------------------------------------------------------
-- TENANTS
-- ---------------------------------------------------------------------------
alter table public.tenants enable row level security;

create policy "tenants_select"
  on public.tenants for select to authenticated
  using (public.is_super_admin() or id = public.current_user_tenant_id());

create policy "tenants_insert_super_admin"
  on public.tenants for insert to authenticated
  with check (public.is_super_admin());

create policy "tenants_update_super_admin"
  on public.tenants for update to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- Grants (authenticated + service_role; service_role bypasses RLS for admin API)
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on public.profiles to authenticated;
grant select on public.tenants to authenticated;
grant all on public.profiles to service_role;
grant all on public.tenants to service_role;
