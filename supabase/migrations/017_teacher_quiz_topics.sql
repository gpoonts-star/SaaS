-- Teacher-owned custom quiz topics (manual quiz creation)
-- Run after 016_seed_quiz_topics.sql

alter table public.quiz_topics
  drop constraint if exists quiz_topics_category_check;

alter table public.quiz_topics
  add column if not exists created_by uuid references public.profiles (id) on delete cascade;

alter table public.quiz_topics
  add constraint quiz_topics_category_check
  check (category in ('robotics', 'math', 'chess', 'custom'));

create index if not exists quiz_topics_created_by_idx
  on public.quiz_topics (created_by)
  where created_by is not null;

-- Teachers can create custom topics they own
create policy "quiz_topics_insert_teacher"
  on public.quiz_topics for insert to authenticated
  with check (
    created_by = auth.uid()
    and category = 'custom'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'teacher'
    )
  );

create policy "quiz_topics_update_own_teacher"
  on public.quiz_topics for update to authenticated
  using (created_by = auth.uid())
  with check (created_by = auth.uid());

create policy "quiz_topics_delete_own_teacher"
  on public.quiz_topics for delete to authenticated
  using (created_by = auth.uid());

grant insert, update, delete on public.quiz_topics to authenticated;
