-- Backfill attempt history from completed game_sessions (for plays before history inserts worked)
-- Safe to run multiple times: skips sessions that already have a history row.

insert into public.stroop_flex_attempt_history (
  session_id,
  user_id,
  game_level_id,
  level_sort_order,
  played_at,
  score,
  max_score,
  accuracy_pct,
  rounds_played,
  rounds_correct,
  congruent_correct,
  congruent_total,
  incongruent_correct,
  incongruent_total,
  timeout_count,
  avg_response_ms,
  duration_ms,
  xp_earned,
  passed
)
select
  gs.id,
  gs.user_id,
  gs.game_level_id,
  gl.sort_order,
  coalesce(gs.ended_at, gs.started_at),
  gs.score,
  gs.max_score,
  coalesce(gs.accuracy_pct, 0),
  gs.rounds_played,
  gs.rounds_correct,
  0,
  0,
  0,
  0,
  0,
  null,
  coalesce(gs.duration_ms, 0),
  gs.xp_earned,
  coalesce(gs.accuracy_pct, 0) >= 60
from public.game_sessions gs
join public.games g on g.id = gs.game_id and g.slug = 'stroop-flex'
join public.game_levels gl on gl.id = gs.game_level_id
where gs.status = 'completed'
  and gs.game_level_id is not null
  and not exists (
    select 1 from public.stroop_flex_attempt_history h where h.session_id = gs.id
  );

insert into public.spatial_rotation_attempt_history (
  session_id,
  user_id,
  game_level_id,
  level_sort_order,
  played_at,
  score,
  max_score,
  accuracy_pct,
  rounds_played,
  rounds_correct,
  grid_size,
  rot90_correct,
  rot90_total,
  rot180_correct,
  rot180_total,
  rot270_correct,
  rot270_total,
  timeout_count,
  avg_response_ms,
  duration_ms,
  xp_earned,
  passed
)
select
  gs.id,
  gs.user_id,
  gs.game_level_id,
  gl.sort_order,
  coalesce(gs.ended_at, gs.started_at),
  gs.score,
  gs.max_score,
  coalesce(gs.accuracy_pct, 0),
  gs.rounds_played,
  gs.rounds_correct,
  coalesce((gl.config->>'gridSize')::int, 3),
  0,
  0,
  0,
  0,
  0,
  0,
  0,
  null,
  coalesce(gs.duration_ms, 0),
  gs.xp_earned,
  coalesce(gs.accuracy_pct, 0) >= 60
from public.game_sessions gs
join public.games g on g.id = gs.game_id and g.slug = 'spatial-rotation'
join public.game_levels gl on gl.id = gs.game_level_id
where gs.status = 'completed'
  and gs.game_level_id is not null
  and not exists (
    select 1 from public.spatial_rotation_attempt_history h where h.session_id = gs.id
  );
