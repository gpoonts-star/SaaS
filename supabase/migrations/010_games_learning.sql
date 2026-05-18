-- Solo games catalog, levels, XP/level progression, and session history
-- Designed for future live-quiz reuse via play_mode + live_room_id on game_sessions
-- Run after 009

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
do $$ begin
  create type public.game_play_mode as enum ('solo', 'live', 'cooperative');
exception when duplicate_object then null;
end $$;

-- ---------------------------------------------------------------------------
-- Games catalog (Stroop Flex + future titles)
-- ---------------------------------------------------------------------------
create table if not exists public.games (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  play_mode public.game_play_mode not null default 'solo',
  icon_key text,
  is_active boolean not null default true,
  sort_order int not null default 0,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists games_slug_idx on public.games (slug);
create index if not exists games_active_idx on public.games (is_active, sort_order);

-- ---------------------------------------------------------------------------
-- Ordered levels per game (config holds mode-specific rules)
-- ---------------------------------------------------------------------------
create table if not exists public.game_levels (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games (id) on delete cascade,
  sort_order int not null,
  title text not null,
  description text,
  config jsonb not null default '{}'::jsonb,
  base_xp int not null default 50 check (base_xp >= 0),
  min_player_level int not null default 1 check (min_player_level >= 1),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (game_id, sort_order)
);

create index if not exists game_levels_game_id_idx on public.game_levels (game_id, sort_order);

-- ---------------------------------------------------------------------------
-- Global XP level curve (cumulative XP required to reach each level)
-- ---------------------------------------------------------------------------
create table if not exists public.xp_level_thresholds (
  level int primary key check (level >= 1),
  xp_required int not null check (xp_required >= 0)
);

-- ---------------------------------------------------------------------------
-- Per-student XP and level (denormalized level for fast reads)
-- ---------------------------------------------------------------------------
create table if not exists public.player_stats (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  total_xp int not null default 0 check (total_xp >= 0),
  level int not null default 1 check (level >= 1),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Play sessions (solo now; live_room_id reserved for live quiz)
-- ---------------------------------------------------------------------------
create table if not exists public.game_sessions (
  id uuid primary key default gen_random_uuid(),
  game_id uuid not null references public.games (id) on delete cascade,
  game_level_id uuid references public.game_levels (id) on delete set null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  play_mode public.game_play_mode not null,
  status text not null default 'active' check (status in ('active', 'completed', 'abandoned')),
  score int not null default 0,
  max_score int not null default 0,
  accuracy_pct numeric(5, 2),
  rounds_played int not null default 0 check (rounds_played >= 0),
  rounds_correct int not null default 0 check (rounds_correct >= 0),
  duration_ms int check (duration_ms is null or duration_ms >= 0),
  xp_earned int not null default 0 check (xp_earned >= 0),
  config_snapshot jsonb,
  live_room_id uuid,
  started_at timestamptz not null default now(),
  ended_at timestamptz
);

create index if not exists game_sessions_user_id_idx on public.game_sessions (user_id, started_at desc);
create index if not exists game_sessions_game_id_idx on public.game_sessions (game_id);
create index if not exists game_sessions_live_room_idx on public.game_sessions (live_room_id)
  where live_room_id is not null;

-- ---------------------------------------------------------------------------
-- Best progress per user per level
-- ---------------------------------------------------------------------------
create table if not exists public.game_level_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  game_level_id uuid not null references public.game_levels (id) on delete cascade,
  best_score int not null default 0,
  best_accuracy_pct numeric(5, 2),
  attempts int not null default 0,
  completed boolean not null default false,
  first_completed_at timestamptz,
  last_played_at timestamptz,
  primary key (user_id, game_level_id)
);

-- ---------------------------------------------------------------------------
-- Helpers
-- ---------------------------------------------------------------------------
create or replace function public.level_for_xp(p_xp int)
returns int
language sql stable
as $$
  select coalesce(
    (select max(level) from public.xp_level_thresholds where xp_required <= p_xp),
    1
  );
$$;

create or replace function public.ensure_player_stats(p_user_id uuid)
returns void
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.player_stats (user_id, total_xp, level)
  values (p_user_id, 0, 1)
  on conflict (user_id) do nothing;
end;
$$;

drop trigger if exists player_stats_updated_at on public.player_stats;
create trigger player_stats_updated_at
  before update on public.player_stats
  for each row execute procedure public.set_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
alter table public.games enable row level security;
alter table public.game_levels enable row level security;
alter table public.xp_level_thresholds enable row level security;
alter table public.player_stats enable row level security;
alter table public.game_sessions enable row level security;
alter table public.game_level_progress enable row level security;

-- Catalog: all authenticated users can read active content
create policy "games_select_authenticated"
  on public.games for select to authenticated
  using (is_active = true or public.is_super_admin());

create policy "game_levels_select_authenticated"
  on public.game_levels for select to authenticated
  using (is_active = true or public.is_super_admin());

create policy "xp_thresholds_select_authenticated"
  on public.xp_level_thresholds for select to authenticated
  using (true);

-- Player stats
create policy "player_stats_select_own"
  on public.player_stats for select to authenticated
  using (user_id = auth.uid());

create policy "player_stats_select_staff"
  on public.player_stats for select to authenticated
  using (
    public.is_super_admin()
    or (
      (public.is_tenant_admin() or public.is_teacher())
      and exists (
        select 1 from public.profiles p
        where p.id = player_stats.user_id
          and public.shares_tenant_with(p.tenant_id)
      )
    )
  );

create policy "player_stats_insert_own"
  on public.player_stats for insert to authenticated
  with check (user_id = auth.uid());

create policy "player_stats_update_own"
  on public.player_stats for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Sessions
create policy "game_sessions_select_own"
  on public.game_sessions for select to authenticated
  using (user_id = auth.uid());

create policy "game_sessions_select_staff"
  on public.game_sessions for select to authenticated
  using (
    public.is_super_admin()
    or exists (
      select 1 from public.profiles p
      where p.id = game_sessions.user_id
        and (
          public.is_super_admin()
          or (
            (public.is_tenant_admin() or public.is_teacher())
            and public.shares_tenant_with(p.tenant_id)
          )
        )
    )
  );

create policy "game_sessions_insert_own"
  on public.game_sessions for insert to authenticated
  with check (
    user_id = auth.uid()
    and play_mode = 'solo'
    and exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'student'
    )
  );

create policy "game_sessions_update_own"
  on public.game_sessions for update to authenticated
  using (user_id = auth.uid() and status = 'active')
  with check (user_id = auth.uid());

-- Level progress
create policy "level_progress_select_own"
  on public.game_level_progress for select to authenticated
  using (user_id = auth.uid());

create policy "level_progress_insert_own"
  on public.game_level_progress for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (select 1 from public.profiles where id = auth.uid() and role = 'student')
  );

create policy "level_progress_update_own"
  on public.game_level_progress for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

grant select on public.games to authenticated;
grant select on public.game_levels to authenticated;
grant select on public.xp_level_thresholds to authenticated;
grant select, insert, update on public.player_stats to authenticated;
grant select, insert, update on public.game_sessions to authenticated;
grant select, insert, update on public.game_level_progress to authenticated;

-- ---------------------------------------------------------------------------
-- Seed: XP curve (levels 1–30)
-- ---------------------------------------------------------------------------
insert into public.xp_level_thresholds (level, xp_required)
select
  gs as level,
  (gs - 1) * (gs - 1) * 25 as xp_required
from generate_series(1, 30) as gs
on conflict (level) do nothing;

-- ---------------------------------------------------------------------------
-- Seed: Stroop Flex game + 10 levels
-- ---------------------------------------------------------------------------
insert into public.games (slug, title, description, play_mode, icon_key, sort_order, config)
values (
  'stroop-flex',
  'Stroop Flex',
  'Train your brain: tap the ink color, not the word. A classic attention challenge.',
  'solo',
  'stroop',
  1,
  '{"category":"mind","colorCountDefault":4}'::jsonb
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  icon_key = excluded.icon_key;

do $$
declare
  v_game_id uuid;
begin
  select id into v_game_id from public.games where slug = 'stroop-flex';

  delete from public.game_levels where game_id = v_game_id;

  insert into public.game_levels (game_id, sort_order, title, description, config, base_xp, min_player_level)
  values
    (v_game_id, 1, 'Warm Up', 'Mostly matching word and color — learn the rules.',
      '{"rounds":6,"timePerRoundMs":4500,"congruentPercent":85,"colorKeys":["red","blue","green","yellow"]}'::jsonb, 40, 1),
    (v_game_id, 2, 'First Stretch', 'A few tricky mismatches appear.',
      '{"rounds":8,"timePerRoundMs":4000,"congruentPercent":70,"colorKeys":["red","blue","green","yellow"]}'::jsonb, 50, 1),
    (v_game_id, 3, 'Focus Flow', 'Half the rounds will try to fool you.',
      '{"rounds":10,"timePerRoundMs":3800,"congruentPercent":55,"colorKeys":["red","blue","green","yellow"]}'::jsonb, 60, 1),
    (v_game_id, 4, 'Quick Eye', 'Less time per round — stay sharp.',
      '{"rounds":10,"timePerRoundMs":3200,"congruentPercent":50,"colorKeys":["red","blue","green","yellow"]}'::jsonb, 70, 2),
    (v_game_id, 5, 'Color Clash', 'More mismatches than matches.',
      '{"rounds":12,"timePerRoundMs":3000,"congruentPercent":40,"colorKeys":["red","blue","green","yellow","purple"]}'::jsonb, 85, 2),
    (v_game_id, 6, 'Speed Stroop', 'Fast decisions only.',
      '{"rounds":12,"timePerRoundMs":2600,"congruentPercent":35,"colorKeys":["red","blue","green","yellow","purple"]}'::jsonb, 100, 3),
    (v_game_id, 7, 'Brain Sprint', 'Six colors in rotation.',
      '{"rounds":14,"timePerRoundMs":2400,"congruentPercent":30,"colorKeys":["red","blue","green","yellow","purple","orange"]}'::jsonb, 120, 4),
    (v_game_id, 8, 'Flex Master', 'Most rounds are incongruent.',
      '{"rounds":16,"timePerRoundMs":2200,"congruentPercent":25,"colorKeys":["red","blue","green","yellow","purple","orange"]}'::jsonb, 140, 5),
    (v_game_id, 9, 'Elite Mind', 'Near-perfect focus required.',
      '{"rounds":18,"timePerRoundMs":2000,"congruentPercent":20,"colorKeys":["red","blue","green","yellow","purple","orange"]}'::jsonb, 165, 6),
    (v_game_id, 10, 'Stroop Legend', 'The ultimate solo challenge.',
      '{"rounds":20,"timePerRoundMs":1800,"congruentPercent":15,"colorKeys":["red","blue","green","yellow","purple","orange"]}'::jsonb, 200, 7);
end $$;
