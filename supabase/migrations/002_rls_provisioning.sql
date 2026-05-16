-- Role-based access: students login only; higher roles provision accounts + tenants.
-- Run after 001_profiles.sql in Supabase SQL Editor.

-- ---------------------------------------------------------------------------
-- Helper functions (security definer — safe for RLS)
-- ---------------------------------------------------------------------------
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

create or replace function public.current_user_tenant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select tenant_id from public.profiles where id = auth.uid();
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'super_admin'
  );
$$;

create or replace function public.is_tenant_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'tenant_admin'
  );
$$;

create or replace function public.is_teacher()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'teacher'
  );
$$;

create or replace function public.is_student()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'student'
  );
$$;

create or replace function public.shares_tenant_with(target_tenant_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select target_tenant_id is not null
    and public.current_user_tenant_id() = target_tenant_id;
$$;

-- ---------------------------------------------------------------------------
-- Auth trigger: profile from admin metadata (role + tenant_id)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  parsed_role public.user_role;
  parsed_tenant uuid;
begin
  parsed_role := public.parse_user_role(new.raw_user_meta_data ->> 'role');
  parsed_tenant := nullif(trim(new.raw_user_meta_data ->> 'tenant_id'), '')::uuid;

  -- Non–super-admin users must belong to a tenant (except super_admin)
  if parsed_role <> 'super_admin' and parsed_tenant is null then
    parsed_tenant := null;
  end if;

  insert into public.profiles (id, email, full_name, role, tenant_id)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'user'), '@', 1)),
    parsed_role,
    case when parsed_role = 'super_admin' then null else parsed_tenant end
  )
  on conflict (id) do update set
    email = excluded.email,
    full_name = excluded.full_name,
    updated_at = now();
    -- role + tenant_id: set on INSERT only; not overwritten from auth metadata on conflict

  return new;
end;
$$;

-- Students may only change safe profile fields on self-service updates
create or replace function public.protect_student_profile_columns()
returns trigger
language plpgsql
as $$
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
-- Drop legacy policies
-- ---------------------------------------------------------------------------
drop policy if exists "Users can read own profile" on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;
drop policy if exists "Super admins can read all profiles" on public.profiles;
drop policy if exists "Authenticated users can read tenants" on public.tenants;

-- ---------------------------------------------------------------------------
-- PROFILES — SELECT
-- ---------------------------------------------------------------------------
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

create policy "profiles_select_super_admin"
  on public.profiles for select to authenticated
  using (public.is_super_admin());

create policy "profiles_select_same_tenant_staff"
  on public.profiles for select to authenticated
  using (
    (public.is_tenant_admin() or public.is_teacher())
    and public.shares_tenant_with(tenant_id)
  );

-- ---------------------------------------------------------------------------
-- PROFILES — INSERT (provisioning only; not self-signup)
-- ---------------------------------------------------------------------------
create policy "profiles_insert_super_admin"
  on public.profiles for insert to authenticated
  with check (public.is_super_admin());

create policy "profiles_insert_tenant_admin"
  on public.profiles for insert to authenticated
  with check (
    public.is_tenant_admin()
    and role in ('student', 'teacher')
    and tenant_id = public.current_user_tenant_id()
  );

create policy "profiles_insert_teacher"
  on public.profiles for insert to authenticated
  with check (
    public.is_teacher()
    and role = 'student'
    and tenant_id = public.current_user_tenant_id()
  );

-- ---------------------------------------------------------------------------
-- PROFILES — UPDATE
-- ---------------------------------------------------------------------------
create policy "profiles_update_student_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id and role = 'student')
  with check (auth.uid() = id and role = 'student');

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

create policy "profiles_update_super_admin"
  on public.profiles for update to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- TENANTS
-- ---------------------------------------------------------------------------
create policy "tenants_select_authenticated"
  on public.tenants for select to authenticated
  using (
    public.is_super_admin()
    or id = public.current_user_tenant_id()
  );

create policy "tenants_insert_super_admin"
  on public.tenants for insert to authenticated
  with check (public.is_super_admin());

create policy "tenants_update_super_admin"
  on public.tenants for update to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- Optional: first super admin bootstrap (run once, change email/password)
-- Create user in Authentication → Users, then:
-- insert into profiles (id, email, full_name, role)
-- select id, email, 'Platform Admin', 'super_admin' from auth.users where email = 'admin@example.com';
