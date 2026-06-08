-- Sensor Sync mind game + attempt history for teacher analytics
-- Run after 017_algo_bot.sql

create table if not exists public.sensor_sync_attempt_history (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.game_sessions (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_level_id uuid not null references public.game_levels (id) on delete cascade,
  level_sort_order smallint not null,
  played_at timestamptz not null default now(),
  score smallint not null,
  max_score smallint not null,
  accuracy_pct smallint not null check (accuracy_pct between 0 and 100),
  sensors_placed smallint not null,
  optimal_sensors smallint not null,
  misconfig_pct smallint not null check (misconfig_pct between 0 and 100),
  routing_efficiency_pct smallint not null check (routing_efficiency_pct between 0 and 100),
  sim_run_attempts smallint not null default 1,
  steps_executed smallint not null,
  optimal_steps smallint not null,
  duration_ms int not null,
  xp_earned smallint not null,
  passed boolean not null
);

create index if not exists sensor_sync_history_user_played_idx
  on public.sensor_sync_attempt_history (user_id, played_at desc);
create index if not exists sensor_sync_history_level_idx
  on public.sensor_sync_attempt_history (game_level_id, played_at desc);
create index if not exists sensor_sync_history_session_idx
  on public.sensor_sync_attempt_history (session_id);

alter table public.sensor_sync_attempt_history enable row level security;

create policy "sensor_sync_history_select_own"
  on public.sensor_sync_attempt_history for select to authenticated
  using (user_id = auth.uid());

create policy "sensor_sync_history_select_staff"
  on public.sensor_sync_attempt_history for select to authenticated
  using (
    public.is_super_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = sensor_sync_attempt_history.user_id
        and (public.is_tenant_admin() or public.is_teacher())
        and public.shares_tenant_with(p.tenant_id)
    )
  );

create policy "sensor_sync_history_insert_own"
  on public.sensor_sync_attempt_history for insert to authenticated
  with check (user_id = auth.uid());

grant select, insert on public.sensor_sync_attempt_history to authenticated;

insert into public.games (slug, title, description, play_mode, icon_key, sort_order, config)
values (
  'sensor-sync',
  'Sensor Sync',
  'Place IF Color and IF Distance sensor nodes on intersections to route the delivery robot to its matching cargo bay.',
  'solo',
  'sensor',
  4,
  '{"category":"mind","tags":["robotics","sensors","automation"]}'::jsonb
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
  select id into v_game_id from public.games where slug = 'sensor-sync';

  delete from public.game_levels where game_id = v_game_id;

  insert into public.game_levels (game_id, sort_order, title, description, config, base_xp, min_player_level)
  values
    (v_game_id, 1, 'First Delivery', 'Use one distance sensor, then turn into the blue bay.',
      '{"gridWidth":5,"gridHeight":5,"start":[0,2],"startDir":1,"targetBayColor":"blue","cargoBays":[{"pos":[4,1],"color":"red"},{"pos":[4,3],"color":"blue"}],"obstacles":[],"cellColors":{},"cellDistances":{"0,2":4,"1,2":3,"2,2":2,"3,2":2,"4,2":1,"4,3":1},"maxSensors":5,"optimalSensors":2,"optimalSteps":7,"maxSteps":20}'::jsonb, 50, 1),
    (v_game_id, 2, 'Color Fork', 'Drive east along the top corridor, then south down column 4 into the green bay.',
      '{"gridWidth":5,"gridHeight":5,"start":[0,1],"startDir":1,"targetBayColor":"green","cargoBays":[{"pos":[4,0],"color":"yellow"},{"pos":[4,4],"color":"green"}],"obstacles":[[2,2]],"cellColors":{"1,1":"yellow","2,1":"yellow","3,1":"yellow","4,1":"yellow"},"cellDistances":{"0,1":4,"1,1":3,"2,1":3,"3,1":2,"4,1":1,"4,2":2,"4,3":1},"maxSensors":6,"optimalSensors":3,"optimalSteps":8,"maxSteps":22}'::jsonb, 60, 1),
    (v_game_id, 3, 'Distance Gate', 'Detour north around the blocker, then east to the red bay.',
      '{"gridWidth":6,"gridHeight":5,"start":[0,2],"startDir":1,"targetBayColor":"red","cargoBays":[{"pos":[5,2],"color":"red"},{"pos":[5,0],"color":"blue"}],"obstacles":[[3,2]],"cellColors":{},"cellDistances":{"0,2":5,"1,2":4,"2,2":3,"2,1":2,"3,1":2,"4,1":3,"5,1":4,"5,2":1},"maxSensors":6,"optimalSensors":4,"optimalSteps":10,"maxSteps":24}'::jsonb, 75, 2),
    (v_game_id, 4, 'Dual Sensors', 'Go north before the wall, cross the upper lane, then drop to the blue bay.',
      '{"gridWidth":6,"gridHeight":6,"start":[0,3],"startDir":1,"targetBayColor":"blue","cargoBays":[{"pos":[0,0],"color":"red"},{"pos":[5,5],"color":"blue"}],"obstacles":[[3,3],[4,3]],"cellColors":{"2,3":"blue"},"cellDistances":{"0,3":5,"1,3":4,"2,3":3,"2,2":2,"2,1":1,"3,1":2,"4,1":3,"4,2":2,"4,3":2,"4,4":1,"4,5":1,"5,1":5,"5,5":0},"maxSensors":8,"optimalSensors":5,"optimalSteps":13,"maxSteps":28}'::jsonb, 90, 2),
    (v_game_id, 5, 'Reactive Loop', 'Cross the top row, then descend into the yellow cargo slot.',
      '{"gridWidth":7,"gridHeight":6,"start":[0,0],"startDir":1,"targetBayColor":"yellow","cargoBays":[{"pos":[6,2],"color":"yellow"},{"pos":[6,5],"color":"green"}],"obstacles":[[3,1],[3,4]],"cellColors":{},"cellDistances":{"0,0":6,"1,0":5,"2,0":4,"4,0":3,"5,0":2,"6,0":1,"6,1":2,"6,2":1},"maxSensors":9,"optimalSensors":2,"optimalSteps":10,"maxSteps":32}'::jsonb, 105, 3),
    (v_game_id, 6, 'Bay Maze', 'Route above the center wall, then south into the green bay on the right.',
      '{"gridWidth":7,"gridHeight":7,"start":[0,3],"startDir":1,"targetBayColor":"green","cargoBays":[{"pos":[6,0],"color":"red"},{"pos":[6,3],"color":"blue"},{"pos":[6,5],"color":"green"}],"obstacles":[[3,3],[4,3]],"cellColors":{"2,3":"blue"},"cellDistances":{"0,3":6,"1,3":5,"2,3":4,"2,2":3,"2,1":2,"3,1":2,"4,1":3,"5,1":4,"5,4":3,"5,5":2,"6,5":1},"maxSensors":10,"optimalSensors":5,"optimalSteps":15,"maxSteps":35}'::jsonb, 120, 4),
    (v_game_id, 7, 'Precision Sync', 'Slip north before the mid-grid blocks, then arc to the blue bay.',
      '{"gridWidth":8,"gridHeight":6,"start":[0,2],"startDir":1,"targetBayColor":"blue","cargoBays":[{"pos":[7,0],"color":"red"},{"pos":[7,5],"color":"blue"}],"obstacles":[[2,2],[5,2],[5,3]],"cellColors":{},"cellDistances":{"0,2":7,"1,2":6,"1,1":5,"2,1":4,"3,1":3,"4,1":3,"5,1":4,"6,1":5,"7,1":6,"7,2":5,"7,5":1},"maxSensors":10,"optimalSensors":4,"optimalSteps":15,"maxSteps":38}'::jsonb, 145, 5),
    (v_game_id, 8, 'Master Routing', 'Full reactive route: top lane, then final drop to red.',
      '{"gridWidth":8,"gridHeight":7,"start":[0,0],"startDir":1,"targetBayColor":"red","cargoBays":[{"pos":[7,2],"color":"red"},{"pos":[7,6],"color":"yellow"}],"obstacles":[[2,1],[4,3],[5,4]],"cellColors":{},"cellDistances":{"0,0":7,"1,0":6,"3,0":5,"4,0":4,"5,0":3,"6,0":2,"7,0":1,"7,1":2,"7,2":1},"maxSensors":12,"optimalSensors":2,"optimalSteps":10,"maxSteps":42}'::jsonb, 180, 6);
end $$;
