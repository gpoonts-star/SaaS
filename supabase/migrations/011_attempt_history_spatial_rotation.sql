-- Per-game attempt history (compact analytics rows) + Spatial Rotation Grid
-- Run after 010_games_learning.sql

-- ---------------------------------------------------------------------------
-- Stroop Flex attempt history (one row per completed play)
-- ---------------------------------------------------------------------------
create table if not exists public.stroop_flex_attempt_history (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_level_id uuid not null references public.game_levels (id) on delete cascade,
  level_sort_order smallint not null,
  played_at timestamptz not null default now(),
  score smallint not null,
  max_score smallint not null,
  accuracy_pct smallint not null check (accuracy_pct between 0 and 100),
  rounds_played smallint not null,
  rounds_correct smallint not null,
  congruent_correct smallint not null default 0,
  congruent_total smallint not null default 0,
  incongruent_correct smallint not null default 0,
  incongruent_total smallint not null default 0,
  timeout_count smallint not null default 0,
  avg_response_ms int,
  duration_ms int not null,
  xp_earned smallint not null,
  passed boolean not null
);

create index if not exists stroop_history_user_played_idx
  on public.stroop_flex_attempt_history (user_id, played_at desc);
create index if not exists stroop_history_level_idx
  on public.stroop_flex_attempt_history (game_level_id, played_at desc);
create index if not exists stroop_history_session_idx
  on public.stroop_flex_attempt_history (session_id);

-- ---------------------------------------------------------------------------
-- Spatial Rotation Grid attempt history
-- ---------------------------------------------------------------------------
create table if not exists public.spatial_rotation_attempt_history (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_level_id uuid not null references public.game_levels (id) on delete cascade,
  level_sort_order smallint not null,
  played_at timestamptz not null default now(),
  score smallint not null,
  max_score smallint not null,
  accuracy_pct smallint not null check (accuracy_pct between 0 and 100),
  rounds_played smallint not null,
  rounds_correct smallint not null,
  grid_size smallint not null,
  rot90_correct smallint not null default 0,
  rot90_total smallint not null default 0,
  rot180_correct smallint not null default 0,
  rot180_total smallint not null default 0,
  rot270_correct smallint not null default 0,
  rot270_total smallint not null default 0,
  timeout_count smallint not null default 0,
  avg_response_ms int,
  duration_ms int not null,
  xp_earned smallint not null,
  passed boolean not null
);

create index if not exists spatial_history_user_played_idx
  on public.spatial_rotation_attempt_history (user_id, played_at desc);
create index if not exists spatial_history_level_idx
  on public.spatial_rotation_attempt_history (game_level_id, played_at desc);
create index if not exists spatial_history_session_idx
  on public.spatial_rotation_attempt_history (session_id);

-- ---------------------------------------------------------------------------
-- RLS: history tables
-- ---------------------------------------------------------------------------
alter table public.stroop_flex_attempt_history enable row level security;
alter table public.spatial_rotation_attempt_history enable row level security;

create policy "stroop_history_select_own"
  on public.stroop_flex_attempt_history for select to authenticated
  using (user_id = auth.uid());

create policy "stroop_history_select_staff"
  on public.stroop_flex_attempt_history for select to authenticated
  using (
    public.is_super_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = stroop_flex_attempt_history.user_id
        and (public.is_tenant_admin() or public.is_teacher())
        and public.shares_tenant_with(p.tenant_id)
    )
  );

create policy "stroop_history_insert_own"
  on public.stroop_flex_attempt_history for insert to authenticated
  with check (user_id = auth.uid());

create policy "spatial_history_select_own"
  on public.spatial_rotation_attempt_history for select to authenticated
  using (user_id = auth.uid());

create policy "spatial_history_select_staff"
  on public.spatial_rotation_attempt_history for select to authenticated
  using (
    public.is_super_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = spatial_rotation_attempt_history.user_id
        and (public.is_tenant_admin() or public.is_teacher())
        and public.shares_tenant_with(p.tenant_id)
    )
  );

create policy "spatial_history_insert_own"
  on public.spatial_rotation_attempt_history for insert to authenticated
  with check (user_id = auth.uid());

grant select, insert on public.stroop_flex_attempt_history to authenticated;
grant select, insert on public.spatial_rotation_attempt_history to authenticated;

-- ---------------------------------------------------------------------------
-- Seed: Spatial Rotation Grid + 10 levels
-- ---------------------------------------------------------------------------
insert into public.games (slug, title, description, play_mode, icon_key, sort_order, config)
values (
  'spatial-rotation',
  'Spatial Rotation Grid',
  'Mental rotation challenge — pick the grid that matches the target after rotation.',
  'solo',
  'spatial',
  2,
  '{"category":"mind","defaultGridSize":3}'::jsonb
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
  select id into v_game_id from public.games where slug = 'spatial-rotation';

  delete from public.game_levels where game_id = v_game_id;

  insert into public.game_levels (game_id, sort_order, title, description, config, base_xp, min_player_level)
  values
    (v_game_id, 1, 'First Turn', '3×3 grid — find the 90° rotation.',
      '{"rounds":6,"timePerRoundMs":5000,"gridSize":3,"filledCellsMin":4,"filledCellsMax":6,"rotations":[90]}'::jsonb, 45, 1),
    (v_game_id, 2, 'Double Turn', 'Introduce 180° rotations.',
      '{"rounds":8,"timePerRoundMs":4500,"gridSize":3,"filledCellsMin":4,"filledCellsMax":7,"rotations":[90,180]}'::jsonb, 55, 1),
    (v_game_id, 3, 'Full Circle', 'All rotation angles appear.',
      '{"rounds":8,"timePerRoundMs":4200,"gridSize":3,"filledCellsMin":5,"filledCellsMax":7,"rotations":[90,180,270]}'::jsonb, 65, 1),
    (v_game_id, 4, 'Faster Spin', 'Less time per round.',
      '{"rounds":10,"timePerRoundMs":3800,"gridSize":3,"filledCellsMin":5,"filledCellsMax":8,"rotations":[90,180,270]}'::jsonb, 75, 2),
    (v_game_id, 5, 'Dense Grid', 'More filled cells to track.',
      '{"rounds":10,"timePerRoundMs":3500,"gridSize":3,"filledCellsMin":6,"filledCellsMax":8,"rotations":[90,180,270]}'::jsonb, 90, 2),
    (v_game_id, 6, 'Wide Grid', '4×4 grids unlock.',
      '{"rounds":10,"timePerRoundMs":4000,"gridSize":4,"filledCellsMin":6,"filledCellsMax":10,"rotations":[90,180,270]}'::jsonb, 105, 3),
    (v_game_id, 7, 'Speed Rotate', 'Quick decisions on larger grids.',
      '{"rounds":12,"timePerRoundMs":3200,"gridSize":4,"filledCellsMin":7,"filledCellsMax":11,"rotations":[90,180,270]}'::jsonb, 120, 4),
    (v_game_id, 8, 'Pattern Master', 'Complex patterns, tight timer.',
      '{"rounds":12,"timePerRoundMs":2800,"gridSize":4,"filledCellsMin":8,"filledCellsMax":12,"rotations":[90,180,270]}'::jsonb, 140, 5),
    (v_game_id, 9, 'Rotation Expert', 'High accuracy under pressure.',
      '{"rounds":14,"timePerRoundMs":2600,"gridSize":4,"filledCellsMin":9,"filledCellsMax":13,"rotations":[90,180,270]}'::jsonb, 165, 6),
    (v_game_id, 10, 'Spatial Legend', 'Maximum difficulty rotation test.',
      '{"rounds":16,"timePerRoundMs":2400,"gridSize":4,"filledCellsMin":10,"filledCellsMax":14,"rotations":[90,180,270]}'::jsonb, 200, 7);
end $$;
