-- Classes (school-scoped) + student enrollments + teacher assignment
-- Run in Supabase SQL Editor after 006

-- ---------------------------------------------------------------------------
-- classes: one row per class/section within a tenant (school)
-- ---------------------------------------------------------------------------
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.tenants (id) on delete cascade,
  name text not null,
  description text,
  teacher_id uuid references public.profiles (id) on delete set null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists classes_tenant_id_idx on public.classes (tenant_id);
create index if not exists classes_teacher_id_idx on public.classes (teacher_id);

-- ---------------------------------------------------------------------------
-- class_enrollments: many-to-many between classes and active student profiles
-- ---------------------------------------------------------------------------
create table if not exists public.class_enrollments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  unique (class_id, student_id)
);

create index if not exists class_enrollments_class_id_idx on public.class_enrollments (class_id);
create index if not exists class_enrollments_student_id_idx on public.class_enrollments (student_id);

-- ---------------------------------------------------------------------------
-- Validation triggers
-- ---------------------------------------------------------------------------
create or replace function public.validate_class_teacher()
returns trigger
language plpgsql
as $$
declare
  t_role public.user_role;
  t_tenant uuid;
begin
  if new.teacher_id is null then
    return new;
  end if;

  select role, tenant_id into t_role, t_tenant
  from public.profiles
  where id = new.teacher_id;

  if t_role is distinct from 'teacher' then
    raise exception 'Assigned user must have role teacher';
  end if;

  if t_tenant is distinct from new.tenant_id then
    raise exception 'Teacher must belong to the same school as the class';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_class_teacher on public.classes;
create trigger validate_class_teacher
  before insert or update of teacher_id, tenant_id on public.classes
  for each row execute procedure public.validate_class_teacher();

create or replace function public.validate_class_enrollment()
returns trigger
language plpgsql
as $$
declare
  s_role public.user_role;
  s_tenant uuid;
  c_tenant uuid;
begin
  select tenant_id into c_tenant from public.classes where id = new.class_id;

  select role, tenant_id into s_role, s_tenant
  from public.profiles
  where id = new.student_id;

  if s_role is distinct from 'student' then
    raise exception 'Only students can be enrolled in a class';
  end if;

  if s_tenant is distinct from c_tenant then
    raise exception 'Student must belong to the same school as the class';
  end if;

  return new;
end;
$$;

drop trigger if exists validate_class_enrollment on public.class_enrollments;
create trigger validate_class_enrollment
  before insert on public.class_enrollments
  for each row execute procedure public.validate_class_enrollment();

drop trigger if exists classes_updated_at on public.classes;
create trigger classes_updated_at
  before update on public.classes
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS helpers
-- ---------------------------------------------------------------------------
create or replace function public.class_tenant_id(p_class_id uuid)
returns uuid
language sql stable security definer set search_path = public
as $$
  select tenant_id from public.classes where id = p_class_id;
$$;

create or replace function public.is_teacher_of_class(p_class_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.classes
    where id = p_class_id and teacher_id = auth.uid()
  );
$$;

create or replace function public.is_enrolled_in_class(p_class_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.class_enrollments
    where class_id = p_class_id and student_id = auth.uid()
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS: classes
-- ---------------------------------------------------------------------------
alter table public.classes enable row level security;

create policy "classes_select_super_admin"
  on public.classes for select to authenticated
  using (public.is_super_admin());

create policy "classes_select_tenant_admin"
  on public.classes for select to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(tenant_id)
  );

create policy "classes_select_teacher_assigned"
  on public.classes for select to authenticated
  using (
    public.is_teacher()
    and teacher_id = auth.uid()
  );

create policy "classes_select_student_enrolled"
  on public.classes for select to authenticated
  using (
    public.current_user_role() = 'student'
    and public.is_enrolled_in_class(id)
  );

create policy "classes_insert_super_admin"
  on public.classes for insert to authenticated
  with check (public.is_super_admin());

create policy "classes_insert_tenant_admin"
  on public.classes for insert to authenticated
  with check (
    public.is_tenant_admin()
    and tenant_id = public.current_user_tenant_id()
  );

create policy "classes_update_super_admin"
  on public.classes for update to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

create policy "classes_update_tenant_admin"
  on public.classes for update to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(tenant_id)
  )
  with check (
    public.is_tenant_admin()
    and tenant_id = public.current_user_tenant_id()
  );

create policy "classes_delete_super_admin"
  on public.classes for delete to authenticated
  using (public.is_super_admin());

create policy "classes_delete_tenant_admin"
  on public.classes for delete to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(tenant_id)
  );

-- ---------------------------------------------------------------------------
-- RLS: class_enrollments
-- ---------------------------------------------------------------------------
alter table public.class_enrollments enable row level security;

create policy "enrollments_select_super_admin"
  on public.class_enrollments for select to authenticated
  using (public.is_super_admin());

create policy "enrollments_select_tenant_admin"
  on public.class_enrollments for select to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(public.class_tenant_id(class_id))
  );

create policy "enrollments_select_teacher"
  on public.class_enrollments for select to authenticated
  using (public.is_teacher_of_class(class_id));

create policy "enrollments_select_student_own"
  on public.class_enrollments for select to authenticated
  using (student_id = auth.uid());

create policy "enrollments_insert_super_admin"
  on public.class_enrollments for insert to authenticated
  with check (public.is_super_admin());

create policy "enrollments_insert_tenant_admin"
  on public.class_enrollments for insert to authenticated
  with check (
    public.is_tenant_admin()
    and public.shares_tenant_with(public.class_tenant_id(class_id))
  );

create policy "enrollments_delete_super_admin"
  on public.class_enrollments for delete to authenticated
  using (public.is_super_admin());

create policy "enrollments_delete_tenant_admin"
  on public.class_enrollments for delete to authenticated
  using (
    public.is_tenant_admin()
    and public.shares_tenant_with(public.class_tenant_id(class_id))
  );

grant select, insert, update, delete on public.classes to authenticated;
grant select, insert, delete on public.class_enrollments to authenticated;
