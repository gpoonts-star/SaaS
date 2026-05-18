-- Allow every role to update their own profile (name + avatar)
-- Locks role, tenant, and email on self-service edits

create or replace function public.protect_student_profile_columns()
returns trigger
language plpgsql
as $$
begin
  if auth.uid() is not null and auth.uid() = old.id then
    new.id := old.id;
    new.role := old.role;
    new.tenant_id := old.tenant_id;
    new.email := old.email;
    new.created_at := old.created_at;
  end if;
  return new;
end;
$$;

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);
