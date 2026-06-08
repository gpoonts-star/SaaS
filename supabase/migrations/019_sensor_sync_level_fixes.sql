-- Fix Sensor Sync level layouts (no dead-end columns / wrong-bay traps)
-- Run after 018_sensor_sync.sql

do $$
declare
  v_game_id uuid;
begin
  select id into v_game_id from public.games where slug = 'sensor-sync';
  if v_game_id is null then
    raise exception 'sensor-sync game missing — run 018_sensor_sync.sql first';
  end if;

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
