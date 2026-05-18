-- Allow school directors to update their own tenant record
grant update on public.tenants to authenticated;

drop policy if exists "tenants_update_tenant_admin_own" on public.tenants;
create policy "tenants_update_tenant_admin_own"
  on public.tenants for update to authenticated
  using (
    public.is_tenant_admin()
    and id = public.current_user_tenant_id()
  )
  with check (
    public.is_tenant_admin()
    and id = public.current_user_tenant_id()
  );
