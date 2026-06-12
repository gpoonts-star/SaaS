-- =============================================================================
-- LearnSphere Data Warehouse — Star Schema
-- Run this entire script in your **DW** Supabase project (SQL Editor).
-- Platform DB is read-only for ETL; all writes go here.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- ETL bookkeeping
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.etl_run_log (
  id BIGSERIAL PRIMARY KEY,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  finished_at TIMESTAMPTZ,
  status TEXT NOT NULL CHECK (status IN ('running', 'success', 'failed')),
  rows_schools INTEGER NOT NULL DEFAULT 0,
  rows_students INTEGER NOT NULL DEFAULT 0,
  rows_games INTEGER NOT NULL DEFAULT 0,
  rows_levels INTEGER NOT NULL DEFAULT 0,
  rows_dates INTEGER NOT NULL DEFAULT 0,
  rows_facts INTEGER NOT NULL DEFAULT 0,
  error_message TEXT
);

-- -----------------------------------------------------------------------------
-- DIMENSION: Date (role-playing date for activity)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dim_date (
  date_key INTEGER PRIMARY KEY, -- YYYYMMDD e.g. 20260526
  full_date DATE NOT NULL UNIQUE,
  year SMALLINT NOT NULL,
  quarter SMALLINT NOT NULL CHECK (quarter BETWEEN 1 AND 4),
  month SMALLINT NOT NULL CHECK (month BETWEEN 1 AND 12),
  month_name TEXT NOT NULL,
  day_of_month SMALLINT NOT NULL,
  day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
  day_name TEXT NOT NULL,
  is_weekend BOOLEAN NOT NULL DEFAULT false
);

-- -----------------------------------------------------------------------------
-- DIMENSION: School (tenant)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dim_school (
  school_key SERIAL PRIMARY KEY,
  tenant_id UUID NOT NULL UNIQUE,
  school_name TEXT NOT NULL,
  region TEXT,
  slug TEXT,
  is_unknown BOOLEAN NOT NULL DEFAULT false
);

-- Default row when student has no tenant
INSERT INTO public.dim_school (tenant_id, school_name, region, slug, is_unknown)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'Unknown school',
  NULL,
  'unknown',
  true
)
ON CONFLICT (tenant_id) DO NOTHING;

-- -----------------------------------------------------------------------------
-- DIMENSION: Student
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dim_student (
  student_key SERIAL PRIMARY KEY,
  student_id UUID NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT,
  school_key INTEGER NOT NULL REFERENCES public.dim_school (school_key),
  preferred_locale TEXT NOT NULL DEFAULT 'en'
);

-- -----------------------------------------------------------------------------
-- DIMENSION: Game
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dim_game (
  game_key SERIAL PRIMARY KEY,
  game_id UUID NOT NULL UNIQUE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  play_mode TEXT NOT NULL DEFAULT 'solo',
  is_active BOOLEAN NOT NULL DEFAULT true
);

-- -----------------------------------------------------------------------------
-- DIMENSION: Game level
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.dim_game_level (
  level_key SERIAL PRIMARY KEY,
  level_id UUID NOT NULL UNIQUE,
  game_key INTEGER NOT NULL REFERENCES public.dim_game (game_key),
  sort_order INTEGER NOT NULL,
  title TEXT NOT NULL,
  base_xp INTEGER NOT NULL DEFAULT 50
);

-- -----------------------------------------------------------------------------
-- FACT: Learning activity (grain = one completed solo game session)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.fact_learning_activity (
  activity_key BIGSERIAL PRIMARY KEY,
  session_id UUID NOT NULL UNIQUE,
  date_key INTEGER NOT NULL REFERENCES public.dim_date (date_key),
  school_key INTEGER NOT NULL REFERENCES public.dim_school (school_key),
  student_key INTEGER NOT NULL REFERENCES public.dim_student (student_key),
  game_key INTEGER NOT NULL REFERENCES public.dim_game (game_key),
  level_key INTEGER REFERENCES public.dim_game_level (level_key),
  -- measures
  score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 0,
  accuracy_pct NUMERIC(5, 2),
  xp_earned INTEGER NOT NULL DEFAULT 0,
  duration_sec INTEGER,
  rounds_played INTEGER NOT NULL DEFAULT 0,
  rounds_correct INTEGER NOT NULL DEFAULT 0,
  passed BOOLEAN NOT NULL DEFAULT false,
  session_status TEXT NOT NULL,
  played_at TIMESTAMPTZ NOT NULL,
  loaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS fact_learning_activity_date_idx
  ON public.fact_learning_activity (date_key);
CREATE INDEX IF NOT EXISTS fact_learning_activity_school_idx
  ON public.fact_learning_activity (school_key);
CREATE INDEX IF NOT EXISTS fact_learning_activity_game_idx
  ON public.fact_learning_activity (game_key);

-- -----------------------------------------------------------------------------
-- Analytics views (Super Admin global dashboard)
-- -----------------------------------------------------------------------------

-- KPI strip: schools, students, sessions, avg accuracy, total XP
CREATE OR REPLACE VIEW public.vw_platform_kpis AS
SELECT
  (SELECT COUNT(*) FROM public.dim_school WHERE NOT is_unknown) AS school_count,
  (SELECT COUNT(*) FROM public.dim_student) AS student_count,
  (SELECT COUNT(*) FROM public.fact_learning_activity) AS session_count,
  (SELECT COUNT(*) FROM public.fact_learning_activity WHERE passed) AS passed_count,
  (SELECT ROUND(AVG(accuracy_pct)::numeric, 1) FROM public.fact_learning_activity) AS avg_accuracy_pct,
  (SELECT COALESCE(SUM(xp_earned), 0) FROM public.fact_learning_activity) AS total_xp_earned,
  (SELECT ROUND(AVG(duration_sec)::numeric, 0) FROM public.fact_learning_activity) AS avg_duration_sec;

-- Activity by school
CREATE OR REPLACE VIEW public.vw_activity_by_school AS
SELECT
  s.school_name,
  s.region,
  COUNT(DISTINCT st.student_key) AS active_students,
  COUNT(f.activity_key) AS sessions,
  ROUND(AVG(f.accuracy_pct)::numeric, 1) AS avg_accuracy_pct,
  SUM(f.xp_earned) AS total_xp,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE f.passed) / NULLIF(COUNT(*), 0),
    1
  ) AS pass_rate_pct
FROM public.dim_school s
LEFT JOIN public.dim_student st ON st.school_key = s.school_key
LEFT JOIN public.fact_learning_activity f ON f.school_key = s.school_key
WHERE NOT s.is_unknown
GROUP BY s.school_key, s.school_name, s.region
ORDER BY sessions DESC;

-- Activity by game
CREATE OR REPLACE VIEW public.vw_activity_by_game AS
SELECT
  g.slug,
  g.title,
  COUNT(f.activity_key) AS sessions,
  COUNT(DISTINCT f.student_key) AS unique_students,
  ROUND(AVG(f.accuracy_pct)::numeric, 1) AS avg_accuracy_pct,
  SUM(f.xp_earned) AS total_xp,
  ROUND(
    100.0 * COUNT(*) FILTER (WHERE f.passed) / NULLIF(COUNT(*), 0),
    1
  ) AS pass_rate_pct
FROM public.dim_game g
LEFT JOIN public.fact_learning_activity f ON f.game_key = g.game_key
GROUP BY g.game_key, g.slug, g.title
ORDER BY sessions DESC;

-- Daily trend (last 90 days in app; filter in BI tool)
CREATE OR REPLACE VIEW public.vw_daily_activity_trend AS
SELECT
  d.full_date,
  d.year,
  d.month_name,
  d.day_name,
  COUNT(f.activity_key) AS sessions,
  COUNT(DISTINCT f.student_key) AS active_students,
  ROUND(AVG(f.accuracy_pct)::numeric, 1) AS avg_accuracy_pct,
  SUM(f.xp_earned) AS total_xp
FROM public.dim_date d
LEFT JOIN public.fact_learning_activity f ON f.date_key = d.date_key
GROUP BY d.date_key, d.full_date, d.year, d.month_name, d.day_name
ORDER BY d.full_date;

-- Top students by XP (platform-wide)
CREATE OR REPLACE VIEW public.vw_top_students AS
SELECT
  st.full_name,
  sch.school_name,
  COUNT(f.activity_key) AS sessions,
  SUM(f.xp_earned) AS total_xp,
  ROUND(AVG(f.accuracy_pct)::numeric, 1) AS avg_accuracy_pct
FROM public.dim_student st
JOIN public.dim_school sch ON sch.school_key = st.school_key
LEFT JOIN public.fact_learning_activity f ON f.student_key = st.student_key
GROUP BY st.student_key, st.full_name, sch.school_name
ORDER BY total_xp DESC NULLS LAST
LIMIT 100;

-- Grant read access for service role / future super-admin API
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT ON ALL SEQUENCES IN SCHEMA public TO service_role;
