-- Code Stack mind game + attempt history for teacher analytics
-- Run after 019_sensor_sync_level_fixes.sql

create table if not exists public.code_stack_attempt_history (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_level_id uuid not null references public.game_levels (id) on delete cascade,
  level_sort_order smallint not null,
  played_at timestamptz not null default now(),
  score smallint not null,
  max_score smallint not null,
  accuracy_pct smallint not null check (accuracy_pct between 0 and 100),
  ops_used smallint not null,
  optimal_ops smallint not null,
  memory_efficiency_pct smallint not null check (memory_efficiency_pct between 0 and 100),
  syntax_exception_pct smallint not null check (syntax_exception_pct between 0 and 100),
  exceptions_count smallint not null default 0,
  run_attempts smallint not null default 1,
  duration_ms int not null,
  xp_earned smallint not null,
  passed boolean not null
);

create index if not exists code_stack_history_user_played_idx
  on public.code_stack_attempt_history (user_id, played_at desc);
create index if not exists code_stack_history_level_idx
  on public.code_stack_attempt_history (game_level_id, played_at desc);
create index if not exists code_stack_history_session_idx
  on public.code_stack_attempt_history (session_id);

alter table public.code_stack_attempt_history enable row level security;

create policy "code_stack_history_select_own"
  on public.code_stack_attempt_history for select to authenticated
  using (user_id = auth.uid());

create policy "code_stack_history_select_staff"
  on public.code_stack_attempt_history for select to authenticated
  using (
    public.is_super_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = code_stack_attempt_history.user_id
        and (public.is_tenant_admin() or public.is_teacher())
        and public.shares_tenant_with(p.tenant_id)
    )
  );

create policy "code_stack_history_insert_own"
  on public.code_stack_attempt_history for insert to authenticated
  with check (user_id = auth.uid());

grant select, insert on public.code_stack_attempt_history to authenticated;

insert into public.games (slug, title, description, play_mode, icon_key, sort_order, config)
values (
  'code-stack',
  'Code Stack',
  'Sequence push, pop, enqueue, and dequeue operations to sort the warehouse stream into the target output.',
  'solo',
  'stack',
  5,
  '{"category":"mind","tags":["coding","data-structures","arrays"]}'::jsonb
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  icon_key = excluded.icon_key,
  sort_order = excluded.sort_order;

do $$
declare
  v_game_id uuid;
begin
  select id into v_game_id from public.games where slug = 'code-stack';

  delete from public.game_levels where game_id = v_game_id;

  insert into public.game_levels (game_id, sort_order, title, description, config, base_xp, min_player_level)
  values
    (v_game_id, 1, 'Stack Basics', 'Push all packages, then pop them out in reverse order (LIFO).',
      '{"incomingStream":["A","B","C"],"targetOutput":["C","B","A"],"mode":"stack","maxOps":8,"optimalOps":6,"maxStructureSize":6}'::jsonb, 50, 1),
    (v_game_id, 2, 'Stack Shuffle', 'Interleave pushes and pops to reorder the stream.',
      '{"incomingStream":["1","2","3","4"],"targetOutput":["2","1","4","3"],"mode":"stack","maxOps":10,"optimalOps":8,"maxStructureSize":6}'::jsonb, 60, 1),
    (v_game_id, 3, 'Queue Line', 'Enqueue packages, then dequeue in first-in-first-out order.',
      '{"incomingStream":["A","B","C","D"],"targetOutput":["A","B","C","D"],"mode":"queue","maxOps":10,"optimalOps":8,"maxStructureSize":6}'::jsonb, 75, 2),
    (v_game_id, 4, 'Queue Window', 'Release items from the queue while more packages still arrive.',
      '{"incomingStream":["R","G","B","Y"],"targetOutput":["R","G","B","Y"],"mode":"queue","maxOps":12,"optimalOps":8,"maxStructureSize":6}'::jsonb, 90, 2),
    (v_game_id, 5, 'Two Lanes', 'Use the stack and queue together — pick the right structure per step.',
      '{"incomingStream":["A","B","C"],"targetOutput":["A","C","B"],"mode":"both","maxOps":12,"optimalOps":7,"maxStructureSize":6}'::jsonb, 105, 3),
    (v_game_id, 6, 'Warehouse Merge', 'Route mixed IDs through stack + queue to hit the target manifest.',
      '{"incomingStream":["X","Y","Z","W"],"targetOutput":["Y","X","W","Z"],"mode":"both","maxOps":14,"optimalOps":10,"maxStructureSize":6}'::jsonb, 120, 4),
    (v_game_id, 7, 'Syntax Check', 'Minimize exceptions — every pop/dequeue needs data ready.',
      '{"incomingStream":["P","Q","R","S","T"],"targetOutput":["Q","P","T","S","R"],"mode":"stack","maxOps":14,"optimalOps":10,"maxStructureSize":6}'::jsonb, 145, 5),
    (v_game_id, 8, 'Master Sorter', 'Longest stream — optimize memory ops and avoid syntax errors.',
      '{"incomingStream":["1","2","3","4","5","6"],"targetOutput":["2","1","4","3","6","5"],"mode":"both","maxOps":18,"optimalOps":12,"maxStructureSize":8}'::jsonb, 180, 6);
end $$;
