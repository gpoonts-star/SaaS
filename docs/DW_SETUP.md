# LearnSphere Data Warehouse (Star Schema + ETL)

Separate **DW** Supabase project for Super Admin global analytics.  
Platform DB is **read-only** for ETL — nothing is written back to production.

---

## 1. Star schema overview

```
                    dim_date
                       │
    dim_school ──► fact_learning_activity ◄── dim_student
                       │
              dim_game ─┴─ dim_game_level
```

| Table | Type | Purpose |
|-------|------|---------|
| `dim_date` | Dimension | Calendar (YYYYMMDD key) |
| `dim_school` | Dimension | Partner schools (tenants) |
| `dim_student` | Dimension | Students |
| `dim_game` | Dimension | Mind games catalog |
| `dim_game_level` | Dimension | Levels per game |
| `fact_learning_activity` | **Fact** | One row per **completed solo** `game_session` |
| `etl_run_log` | Meta | ETL run history |

**Grain:** one fact row = one completed solo game session.

**Measures:** score, max_score, accuracy_pct, xp_earned, duration_sec, rounds, passed.

### Analytics views (query from DW)

| View | Use |
|------|-----|
| `vw_platform_kpis` | Global KPIs (schools, students, sessions, avg accuracy, XP) |
| `vw_activity_by_school` | Per-school engagement |
| `vw_activity_by_game` | Per-game popularity & pass rate |
| `vw_daily_activity_trend` | Daily sessions / XP trend |
| `vw_top_students` | Leaderboard by XP |

---

## 2. Create the DW database

1. Create a new Supabase project named **DW** (same org).
2. Open **SQL Editor** in the DW project.
3. Paste and run the full script:

   `supabase/dw/001_star_schema.sql`

4. Copy from DW project → **Settings → API**:
   - Project URL → `DW_SUPABASE_URL`
   - `service_role` secret → `DW_SUPABASE_SERVICE_ROLE_KEY`

---

## 3. Deploy the Edge Function (on **platform** project)

The function lives in `supabase/functions/etl-to-dw/` and runs on your **main LearnSphere** project.

### Install Supabase CLI (once)

```bash
npm install -g supabase
supabase login
supabase link --project-ref YOUR_PLATFORM_PROJECT_REF
```

### Set secrets

You can deploy the function on **either** project. Always set **four** connection secrets so source ≠ warehouse:

| Secret | Value |
|--------|--------|
| `PLATFORM_SUPABASE_URL` | LearnSphere app URL (e.g. `https://fsnusovfldmlczmjduqf.supabase.co`) |
| `PLATFORM_SUPABASE_SERVICE_ROLE_KEY` | App project **service_role** key |
| `DW_SUPABASE_URL` | DW project URL (e.g. `https://thyxbnhkoxqbzboeyyjd.supabase.co`) |
| `DW_SUPABASE_SERVICE_ROLE_KEY` | DW project **service_role** key |
| `ETL_CRON_SECRET` | Random string for `Authorization: Bearer …` |

**If you deployed on the DW project** (common): you **must** set `PLATFORM_*` to the app project.  
Without that, the function reads from DW and fails with `Could not find table 'public.tenants'`.

```bash
# Link to the project where you deployed the function (DW or platform)
supabase link --project-ref thyxbnhkoxqbzboeyyjd

supabase secrets set PLATFORM_SUPABASE_URL=https://fsnusovfldmlczmjduqf.supabase.co
supabase secrets set PLATFORM_SUPABASE_SERVICE_ROLE_KEY=eyJ...service_role_from_APP...
supabase secrets set DW_SUPABASE_URL=https://thyxbnhkoxqbzboeyyjd.supabase.co
supabase secrets set DW_SUPABASE_SERVICE_ROLE_KEY=eyJ...service_role_from_DW...
supabase secrets set ETL_CRON_SECRET=choose-a-long-random-string

supabase functions deploy etl-to-dw --no-verify-jwt
```

### Deploy

```bash
cd c:\Users\yasse\Desktop\saasapp
supabase functions deploy etl-to-dw --no-verify-jwt
```

> `--no-verify-jwt` allows cron/manual calls with only `ETL_CRON_SECRET`.  
> For production, prefer JWT verification + service role invoke.

### Run manually

```bash
curl -X POST "https://YOUR_PLATFORM_REF.supabase.co/functions/v1/etl-to-dw" \
  -H "Authorization: Bearer YOUR_ETL_CRON_SECRET" \
  -H "Content-Type: application/json"
```

Success response example:

```json
{
  "ok": true,
  "rows_schools": 4,
  "rows_students": 120,
  "rows_games": 5,
  "rows_levels": 50,
  "rows_dates": 30,
  "rows_facts": 840
}
```

### Schedule (optional)

In platform Supabase → **Database → Extensions** enable `pg_cron` + `pg_net`, then:

```sql
SELECT cron.schedule(
  'learnsphere-etl-nightly',
  '0 3 * * *',
  $$
  SELECT net.http_post(
    url := 'https://YOUR_PLATFORM_REF.supabase.co/functions/v1/etl-to-dw',
    headers := jsonb_build_object(
      'Authorization', 'Bearer YOUR_ETL_CRON_SECRET',
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb
  );
  $$
);
```

Or use Supabase Dashboard → **Edge Functions → etl-to-dw → Schedules**.

---

## 4. Verify in DW

```sql
SELECT * FROM etl_run_log ORDER BY started_at DESC LIMIT 5;
SELECT * FROM vw_platform_kpis;
SELECT * FROM vw_activity_by_school;
SELECT * FROM vw_activity_by_game;
```

---

## 5. Super Admin analytics dashboard

Route: **`/dashboard/analytics`** (super_admin only).

Add to **app** `.env.local` (server-only, never expose to the browser):

```env
DW_SUPABASE_URL=https://YOUR_DW_REF.supabase.co
DW_SUPABASE_SERVICE_ROLE_KEY=eyJ...service_role_from_DW...
```

Restart `npm run dev` after changing env vars.

The page queries **`fact_learning_activity`** joined to all dimensions (`dim_date`, `dim_school`, `dim_student`, `dim_game`, `dim_game_level`) so you can slice by:

- **Time** — All time, last 7/30/90 days, or custom range; trend grouped by day / week / month
- **School** — `dim_school`
- **Game** — `dim_game`
- **Level** — `dim_game_level` (level table when a game is selected)
- **Student** — `dim_student`

KPIs, charts, and tables re-aggregate for the active slice. Re-run the ETL after platform activity to refresh data.

---

## 6. ETL behaviour (simple)

1. **Extract** — paginated read from platform: `tenants`, `profiles`, `games`, `game_levels`, `game_sessions`
2. **Transform** — map UUIDs → DW surrogate keys; build `date_key`; derive `passed` (accuracy ≥ 60%)
3. **Load** — upsert dimensions, then upsert facts on `session_id` (idempotent re-runs)

No deletes on platform. Re-running ETL refreshes dimensions and upserts facts safely.
