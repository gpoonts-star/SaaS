-- Fix: role snapping back to "student" when edited in Supabase dashboard.
-- Run in SQL Editor after 001 + 002.

-- 1) Only lock sensitive columns when the STUDENT edits their own row (not admins).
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

-- 2) New auth users get role/tenant from metadata; existing profiles are not overwritten on conflict.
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
    -- role + tenant_id intentionally NOT updated here (admin / SQL editor / staff tools)

  return new;
end;
$$;
