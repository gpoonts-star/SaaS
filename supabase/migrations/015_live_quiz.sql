-- Live quiz: topics, class sessions, participants
-- Run after 014_locales_en_fr_ar.sql

-- ---------------------------------------------------------------------------
-- Quiz topic catalog (seeded from app on first read)
-- ---------------------------------------------------------------------------
create table if not exists public.quiz_topics (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  category text not null check (category in ('robotics', 'math', 'chess')),
  questions jsonb not null,
  question_count int not null default 0,
  question_duration_sec int not null default 30 check (question_duration_sec > 0),
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists quiz_topics_category_idx on public.quiz_topics (category, sort_order);

-- ---------------------------------------------------------------------------
-- Live session hosted by a teacher for one class
-- ---------------------------------------------------------------------------
create table if not exists public.live_quiz_sessions (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  topic_id uuid not null references public.quiz_topics (id) on delete restrict,
  host_teacher_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'lobby' check (status in ('lobby', 'live', 'ended')),
  allow_offline boolean not null default false,
  current_question_index int not null default -1,
  question_started_at timestamptz,
  join_code text not null unique,
  started_at timestamptz,
  ended_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists live_quiz_sessions_class_idx on public.live_quiz_sessions (class_id, created_at desc);
create index if not exists live_quiz_sessions_host_idx on public.live_quiz_sessions (host_teacher_id);
create index if not exists live_quiz_sessions_code_idx on public.live_quiz_sessions (join_code);

-- ---------------------------------------------------------------------------
-- Students in a session
-- ---------------------------------------------------------------------------
create table if not exists public.live_quiz_participants (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.live_quiz_sessions (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  score int not null default 0 check (score >= 0),
  answers jsonb not null default '[]'::jsonb,
  offline_answers jsonb not null default '[]'::jsonb,
  offline_score int not null default 0 check (offline_score >= 0),
  joined_at timestamptz not null default now(),
  finished_live_at timestamptz,
  finished_offline_at timestamptz,
  unique (session_id, student_id)
);

create index if not exists live_quiz_participants_session_idx
  on public.live_quiz_participants (session_id);

drop trigger if exists live_quiz_sessions_updated_at on public.live_quiz_sessions;
create trigger live_quiz_sessions_updated_at
  before update on public.live_quiz_sessions
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS helpers
-- ---------------------------------------------------------------------------
create or replace function public.is_host_of_live_quiz(p_session_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.live_quiz_sessions
    where id = p_session_id and host_teacher_id = auth.uid()
  );
$$;

create or replace function public.live_quiz_class_id(p_session_id uuid)
returns uuid
language sql stable security definer set search_path = public
as $$
  select class_id from public.live_quiz_sessions where id = p_session_id;
$$;

create or replace function public.can_access_live_quiz_session(p_session_id uuid)
returns boolean
language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.live_quiz_sessions s
    where s.id = p_session_id
      and (
        public.is_super_admin()
        or (public.is_tenant_admin() and public.shares_tenant_with(public.class_tenant_id(s.class_id)))
        or public.is_teacher_of_class(s.class_id)
        or public.is_enrolled_in_class(s.class_id)
      )
  );
$$;

-- ---------------------------------------------------------------------------
-- RLS: quiz_topics (read-only for authenticated)
-- ---------------------------------------------------------------------------
alter table public.quiz_topics enable row level security;

create policy "quiz_topics_select_authenticated"
  on public.quiz_topics for select to authenticated
  using (is_active = true);

create policy "quiz_topics_all_super_admin"
  on public.quiz_topics for all to authenticated
  using (public.is_super_admin())
  with check (public.is_super_admin());

-- ---------------------------------------------------------------------------
-- RLS: live_quiz_sessions
-- ---------------------------------------------------------------------------
alter table public.live_quiz_sessions enable row level security;

create policy "live_quiz_sessions_select"
  on public.live_quiz_sessions for select to authenticated
  using (public.can_access_live_quiz_session(id));

create policy "live_quiz_sessions_insert_teacher"
  on public.live_quiz_sessions for insert to authenticated
  with check (
    host_teacher_id = auth.uid()
    and public.is_teacher_of_class(class_id)
  );

create policy "live_quiz_sessions_update_host"
  on public.live_quiz_sessions for update to authenticated
  using (host_teacher_id = auth.uid())
  with check (host_teacher_id = auth.uid());

-- ---------------------------------------------------------------------------
-- RLS: live_quiz_participants
-- ---------------------------------------------------------------------------
alter table public.live_quiz_participants enable row level security;

create policy "live_quiz_participants_select"
  on public.live_quiz_participants for select to authenticated
  using (
    public.can_access_live_quiz_session(session_id)
  );

create policy "live_quiz_participants_insert_student"
  on public.live_quiz_participants for insert to authenticated
  with check (
    student_id = auth.uid()
    and public.is_enrolled_in_class(public.live_quiz_class_id(session_id))
  );

create policy "live_quiz_participants_update_own"
  on public.live_quiz_participants for update to authenticated
  using (student_id = auth.uid())
  with check (student_id = auth.uid());

grant select on public.quiz_topics to authenticated;
grant select, insert, update on public.live_quiz_sessions to authenticated;
grant select, insert, update on public.live_quiz_participants to authenticated;
