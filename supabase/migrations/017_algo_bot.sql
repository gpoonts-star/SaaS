-- Algo-Bot mind game + attempt history for teacher analytics
-- Run after 016_seed_quiz_topics.sql

create table if not exists public.algo_bot_attempt_history (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_level_id uuid not null references public.game_levels (id) on delete cascade,
  level_sort_order smallint not null,
  played_at timestamptz not null default now(),
  score smallint not null,
  max_score smallint not null,
  accuracy_pct smallint not null check (accuracy_pct between 0 and 100),
  blocks_used smallint not null,
  optimal_blocks smallint not null,
  blocks_expanded smallint not null,
  run_attempts smallint not null default 1,
  steps_executed smallint not null,
  max_steps smallint not null,
  efficiency_pct smallint not null check (efficiency_pct between 0 and 100),
  duration_ms int not null,
  xp_earned smallint not null,
  passed boolean not null
);

create index if not exists algo_bot_history_user_played_idx
  on public.algo_bot_attempt_history (user_id, played_at desc);
create index if not exists algo_bot_history_level_idx
  on public.algo_bot_attempt_history (game_level_id, played_at desc);
create index if not exists algo_bot_history_session_idx
  on public.algo_bot_attempt_history (session_id);

alter table public.algo_bot_attempt_history enable row level security;

create policy "algo_bot_history_select_own"
  on public.algo_bot_attempt_history for select to authenticated
  using (user_id = auth.uid());

create policy "algo_bot_history_select_staff"
  on public.algo_bot_attempt_history for select to authenticated
  using (
    public.is_super_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = algo_bot_attempt_history.user_id
        and (public.is_tenant_admin() or public.is_teacher())
        and public.shares_tenant_with(p.tenant_id)
    )
  );

create policy "algo_bot_history_insert_own"
  on public.algo_bot_attempt_history for insert to authenticated
  with check (user_id = auth.uid());

grant select, insert on public.algo_bot_attempt_history to authenticated;

insert into public.games (slug, title, description, play_mode, icon_key, sort_order, config)
values (
  'algo-bot',
  'Algo-Bot',
  'Drag logic blocks (Move, Loops, IF/ELSE) to guide a robot through obstacles — compile and run your program all at once.',
  'solo',
  'algo',
  3,
  '{"category":"mind","tags":["robotics","logic","coding"]}'::jsonb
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
  select id into v_game_id from public.games where slug = 'algo-bot';

  delete from public.game_levels where game_id = v_game_id;

  insert into public.game_levels (game_id, sort_order, title, description, config, base_xp, min_player_level)
  values
    (v_game_id, 1, 'First Steps', 'Reach the goal with simple moves.',
      '{"gridWidth":5,"gridHeight":5,"start":[0,2],"startDir":1,"goal":[4,2],"obstacles":[[2,2]],"maxBlocks":8,"optimalBlocks":4,"maxSteps":24}'::jsonb, 50, 1),
    (v_game_id, 2, 'Turn the Corner', 'Add turns to navigate.',
      '{"gridWidth":5,"gridHeight":5,"start":[0,0],"startDir":2,"goal":[4,4],"obstacles":[[2,1],[2,2],[3,3]],"maxBlocks":10,"optimalBlocks":6,"maxSteps":30}'::jsonb, 60, 1),
    (v_game_id, 3, 'Loop Lab', 'Use a loop to shorten your program.',
      '{"gridWidth":6,"gridHeight":5,"start":[0,2],"startDir":1,"goal":[5,2],"obstacles":[[3,2],[3,3]],"maxBlocks":12,"optimalBlocks":5,"maxSteps":32}'::jsonb, 75, 2),
    (v_game_id, 4, 'Obstacle Alley', 'Plan around multiple blocks.',
      '{"gridWidth":6,"gridHeight":6,"start":[0,1],"startDir":1,"goal":[5,4],"obstacles":[[2,1],[2,2],[2,3],[4,3]],"maxBlocks":14,"optimalBlocks":8,"maxSteps":36}'::jsonb, 90, 2),
    (v_game_id, 5, 'If / Else Gate', 'Branch when the path ahead is blocked.',
      '{"gridWidth":6,"gridHeight":6,"start":[0,3],"startDir":1,"goal":[5,3],"obstacles":[[2,3],[4,2],[4,3]],"maxBlocks":16,"optimalBlocks":7,"maxSteps":40}'::jsonb, 105, 3),
    (v_game_id, 6, 'Double Loop', 'Combine loops and turns.',
      '{"gridWidth":7,"gridHeight":6,"start":[0,0],"startDir":2,"goal":[6,5],"obstacles":[[3,1],[3,2],[4,4],[5,4]],"maxBlocks":18,"optimalBlocks":9,"maxSteps":45}'::jsonb, 120, 4),
    (v_game_id, 7, 'Optimizer', 'Fewer blocks = higher efficiency score.',
      '{"gridWidth":7,"gridHeight":7,"start":[0,3],"startDir":1,"goal":[6,3],"obstacles":[[2,2],[2,3],[2,4],[4,2],[4,4]],"maxBlocks":20,"optimalBlocks":8,"maxSteps":48}'::jsonb, 145, 5),
    (v_game_id, 8, 'Master Route', 'Maximum planning challenge.',
      '{"gridWidth":8,"gridHeight":7,"start":[0,0],"startDir":2,"goal":[7,6],"obstacles":[[2,1],[3,1],[4,3],[5,3],[5,4],[6,2]],"maxBlocks":22,"optimalBlocks":11,"maxSteps":55}'::jsonb, 180, 6);
end $$;
