-- Pending accounts: provisioned by staff, Supabase Auth user created on first login.
-- Run after 004_rls_reset.sql

create table if not exists public.pending_users (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  full_name text not null,
  role public.user_role not null default 'student',
  tenant_id uuid references public.tenants (id) on delete set null,
  password_hash text not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  constraint pending_users_email_unique unique (email)
);

create index if not exists pending_users_email_lower_idx
  on public.pending_users (lower(email));

create index if not exists pending_users_tenant_id_idx
  on public.pending_users (tenant_id);

alter table public.pending_users enable row level security;

-- Staff can manage pending users in their scope (mirrors profile provisioning rules)
create policy "pending_select_super_admin"
  on public.pending_users for select to authenticated
  using (public.is_super_admin());

create policy "pending_select_tenant_staff"
  on public.pending_users for select to authenticated
  using (
    (public.is_tenant_admin() or public.is_teacher())
    and public.shares_tenant_with(tenant_id)
  );

create policy "pending_insert_super_admin"
  on public.pending_users for insert to authenticated
  with check (public.is_super_admin());

create policy "pending_insert_tenant_admin"
  on public.pending_users for insert to authenticated
  with check (
    public.is_tenant_admin()
    and role in ('student', 'teacher')
    and tenant_id = public.current_user_tenant_id()
  );

create policy "pending_insert_teacher"
  on public.pending_users for insert to authenticated
  with check (
    public.is_teacher()
    and role = 'student'
    and tenant_id = public.current_user_tenant_id()
  );

create policy "pending_update_super_admin"
  on public.pending_users for update to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "pending_update_tenant_admin"
  on public.pending_users for update to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(tenant_id)
    and role in ('student', 'teacher')
  )
  with check (
    public.is_tenant_admin()
    and tenant_id = public.current_user_tenant_id()
  );

create policy "pending_update_teacher"
  on public.pending_users for update to authenticated
  using (
    public.is_teacher()
    and role = 'student'
    and public.shares_tenant_with(tenant_id)
  )
  with check (
    public.is_teacher()
    and tenant_id = public.current_user_tenant_id()
  );

create policy "pending_delete_super_admin"
  on public.pending_users for delete to authenticated
  using (public.is_super_admin());

create policy "pending_delete_tenant_admin"
  on public.pending_users for delete to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(tenant_id)
    and role in ('student', 'teacher')
  );

create policy "pending_delete_teacher"
  on public.pending_users for delete to authenticated
  using (
    public.is_teacher()
    and role = 'student'
    and public.shares_tenant_with(tenant_id)
  );

grant select, insert, update, delete on public.pending_users to authenticated;
grant all on public.pending_users to service_role;
