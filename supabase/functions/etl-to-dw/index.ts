/**
 * LearnSphere ETL → Data Warehouse
 *
 * Reads the **platform** DB (LearnSphere app). Writes to the **DW** project.
 * Can be deployed on either project — set secrets explicitly (see docs/DW_SETUP.md).
 *
 * Required secrets:
 *   PLATFORM_SUPABASE_URL              → LearnSphere app (has tenants, game_sessions, …)
 *   PLATFORM_SUPABASE_SERVICE_ROLE_KEY
 *   DW_SUPABASE_URL                    → DW project (star schema)
 *   DW_SUPABASE_SERVICE_ROLE_KEY
 *   ETL_CRON_SECRET                    (optional Bearer token)
 *
 * If deployed ON the platform project only, you may omit PLATFORM_* (uses auto SUPABASE_*).
 * If deployed ON the DW project (your case), you MUST set PLATFORM_* to the app project.
 */
import { createClient, type SupabaseClient } from "npm:@supabase/supabase-js@2";

const UNKNOWN_TENANT_ID = "00000000-0000-0000-0000-000000000000";
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

type EtlLogRow = { id: number };

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function dateKeyFromIso(iso: string): number {
  const d = new Date(iso);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return Number(`${y}${m}${day}`);
}

function buildDateRow(iso: string) {
  const d = new Date(iso);
  const y = d.getUTCFullYear();
  const month = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const dow = d.getUTCDay();
  const mm = String(month).padStart(2, "0");
  const dd = String(day).padStart(2, "0");
  return {
    date_key: Number(`${y}${mm}${dd}`),
    full_date: `${y}-${mm}-${dd}`,
    year: y,
    quarter: Math.ceil(month / 3),
    month,
    month_name: MONTH_NAMES[month - 1],
    day_of_month: day,
    day_of_week: dow,
    day_name: DAY_NAMES[dow],
    is_weekend: dow === 0 || dow === 6,
  };
}

async function fetchAll<T>(
  client: SupabaseClient,
  table: string,
  select: string,
  pageSize = 1000
): Promise<T[]> {
  const rows: T[] = [];
  let from = 0;
  while (true) {
    const { data, error } = await client
      .from(table)
      .select(select)
      .range(from, from + pageSize - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    if (!data?.length) break;
    rows.push(...(data as T[]));
    if (data.length < pageSize) break;
    from += pageSize;
  }
  return rows;
}

function passedFromSession(row: {
  accuracy_pct: number | null;
  score: number;
  max_score: number;
}): boolean {
  if (row.accuracy_pct != null) return Number(row.accuracy_pct) >= 60;
  if (row.max_score > 0) return row.score / row.max_score >= 0.6;
  return false;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "authorization, content-type",
      },
    });
  }

  const cronSecret = Deno.env.get("ETL_CRON_SECRET");
  if (cronSecret) {
    const auth = req.headers.get("Authorization") ?? "";
    if (auth !== `Bearer ${cronSecret}`) {
      return jsonResponse({ error: "Unauthorized" }, 401);
    }
  }

  const platformUrl =
    Deno.env.get("PLATFORM_SUPABASE_URL") ?? Deno.env.get("SUPABASE_URL");
  const platformKey =
    Deno.env.get("PLATFORM_SUPABASE_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  const dwUrl =
    Deno.env.get("DW_SUPABASE_URL") ?? Deno.env.get("SUPABASE_URL");
  const dwKey =
    Deno.env.get("DW_SUPABASE_SERVICE_ROLE_KEY") ??
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

  if (!platformUrl || !platformKey) {
    return jsonResponse({
      error:
        "Missing PLATFORM_SUPABASE_URL and PLATFORM_SUPABASE_SERVICE_ROLE_KEY (LearnSphere app DB).",
    }, 500);
  }
  if (!dwUrl || !dwKey) {
    return jsonResponse({
      error: "Missing DW_SUPABASE_URL or DW_SUPABASE_SERVICE_ROLE_KEY.",
    }, 500);
  }

  if (platformUrl.replace(/\/$/, "") === dwUrl.replace(/\/$/, "")) {
    return jsonResponse({
      error:
        "Platform and DW URLs are the same. When the function runs on the DW project, set PLATFORM_SUPABASE_URL to your LearnSphere app project (not the DW project).",
      platform_url: platformUrl,
      dw_url: dwUrl,
      hint:
        "Example: PLATFORM_SUPABASE_URL=https://fsnusovfldmlczmjduqf.supabase.co and DW uses this project's auto URL.",
    }, 500);
  }

  const platform = createClient(platformUrl, platformKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const dw = createClient(dwUrl, dwKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // Fail fast if source is not the app database
  const { error: probeErr } = await platform.from("tenants").select("id").limit(1);
  if (probeErr) {
    return jsonResponse({
      error: `Cannot read platform table 'tenants': ${probeErr.message}`,
      platform_url: platformUrl,
      hint:
        "PLATFORM_SUPABASE_URL must point to LearnSphere (where tenants exists), not the DW project. Redeploy secrets and try again.",
    }, 500);
  }

  const { data: logRow, error: logErr } = await dw
    .from("etl_run_log")
    .insert({ status: "running" })
    .select("id")
    .single();

  if (logErr || !logRow) {
    return jsonResponse({ error: `Could not start ETL log: ${logErr?.message}` }, 500);
  }

  const logId = (logRow as EtlLogRow).id;
  const stats = {
    rows_schools: 0,
    rows_students: 0,
    rows_games: 0,
    rows_levels: 0,
    rows_dates: 0,
    rows_facts: 0,
  };

  try {
    // ----- EXTRACT (platform, read-only) -----
    const [tenants, students, games, levels, sessions] = await Promise.all([
      fetchAll<{ id: string; name: string; region: string | null; slug: string | null }>(
        platform, "tenants", "id, name, region, slug"
      ),
      fetchAll<{
        id: string;
        full_name: string;
        email: string | null;
        tenant_id: string | null;
        preferred_locale: string;
        role: string;
      }>(platform, "profiles", "id, full_name, email, tenant_id, preferred_locale, role"),
      fetchAll<{
        id: string;
        slug: string;
        title: string;
        play_mode: string;
        is_active: boolean;
      }>(platform, "games", "id, slug, title, play_mode, is_active"),
      fetchAll<{
        id: string;
        game_id: string;
        sort_order: number;
        title: string;
        base_xp: number;
      }>(platform, "game_levels", "id, game_id, sort_order, title, base_xp"),
      fetchAll<{
        id: string;
        game_id: string;
        game_level_id: string | null;
        user_id: string;
        status: string;
        score: number;
        max_score: number;
        accuracy_pct: number | null;
        rounds_played: number;
        rounds_correct: number;
        duration_ms: number | null;
        xp_earned: number;
        started_at: string;
        ended_at: string | null;
        play_mode: string;
      }>(
        platform,
        "game_sessions",
        "id, game_id, game_level_id, user_id, status, score, max_score, accuracy_pct, rounds_played, rounds_correct, duration_ms, xp_earned, started_at, ended_at, play_mode"
      ),
    ]);

    const studentProfiles = students.filter((s) => s.role === "student");
    const completedSessions = sessions.filter(
      (s) => s.status === "completed" && s.play_mode === "solo"
    );

    // ----- TRANSFORM + LOAD dimensions -----

    const schoolRows = tenants.map((t) => ({
      tenant_id: t.id,
      school_name: t.name,
      region: t.region,
      slug: t.slug,
      is_unknown: false,
    }));

    if (schoolRows.length) {
      const { error } = await dw.from("dim_school").upsert(schoolRows, {
        onConflict: "tenant_id",
      });
      if (error) throw new Error(`dim_school: ${error.message}`);
      stats.rows_schools = schoolRows.length;
    }

    const { data: dwSchools, error: schoolFetchErr } = await dw
      .from("dim_school")
      .select("school_key, tenant_id");
    if (schoolFetchErr) throw new Error(schoolFetchErr.message);

    const schoolKeyByTenant = new Map<string, number>();
    for (const s of dwSchools ?? []) {
      schoolKeyByTenant.set(s.tenant_id, s.school_key);
    }
    const unknownSchoolKey = schoolKeyByTenant.get(UNKNOWN_TENANT_ID) ?? 1;

    const studentRows = studentProfiles.map((s) => ({
      student_id: s.id,
      full_name: s.full_name,
      email: s.email,
      school_key: s.tenant_id
        ? schoolKeyByTenant.get(s.tenant_id) ?? unknownSchoolKey
        : unknownSchoolKey,
      preferred_locale: s.preferred_locale ?? "en",
    }));

    if (studentRows.length) {
      const { error } = await dw.from("dim_student").upsert(studentRows, {
        onConflict: "student_id",
      });
      if (error) throw new Error(`dim_student: ${error.message}`);
      stats.rows_students = studentRows.length;
    }

    const gameRows = games.map((g) => ({
      game_id: g.id,
      slug: g.slug,
      title: g.title,
      play_mode: g.play_mode,
      is_active: g.is_active,
    }));

    if (gameRows.length) {
      const { error } = await dw.from("dim_game").upsert(gameRows, {
        onConflict: "game_id",
      });
      if (error) throw new Error(`dim_game: ${error.message}`);
      stats.rows_games = gameRows.length;
    }

    const { data: dwGames, error: gameFetchErr } = await dw
      .from("dim_game")
      .select("game_key, game_id");
    if (gameFetchErr) throw new Error(gameFetchErr.message);

    const gameKeyById = new Map<string, number>();
    for (const g of dwGames ?? []) {
      gameKeyById.set(g.game_id, g.game_key);
    }

    const levelRows = levels
      .filter((l) => gameKeyById.has(l.game_id))
      .map((l) => ({
        level_id: l.id,
        game_key: gameKeyById.get(l.game_id)!,
        sort_order: l.sort_order,
        title: l.title,
        base_xp: l.base_xp,
      }));

    if (levelRows.length) {
      const { error } = await dw.from("dim_game_level").upsert(levelRows, {
        onConflict: "level_id",
      });
      if (error) throw new Error(`dim_game_level: ${error.message}`);
      stats.rows_levels = levelRows.length;
    }

    const { data: dwLevels, error: levelFetchErr } = await dw
      .from("dim_game_level")
      .select("level_key, level_id");
    if (levelFetchErr) throw new Error(levelFetchErr.message);

    const levelKeyById = new Map<string, number>();
    for (const l of dwLevels ?? []) {
      levelKeyById.set(l.level_id, l.level_key);
    }

    const { data: dwStudents, error: studentFetchErr } = await dw
      .from("dim_student")
      .select("student_key, student_id");
    if (studentFetchErr) throw new Error(studentFetchErr.message);

    const studentKeyById = new Map<string, number>();
    for (const s of dwStudents ?? []) {
      studentKeyById.set(s.student_id, s.student_key);
    }

    // Dates from session timestamps
    const dateMap = new Map<number, ReturnType<typeof buildDateRow>>();
    for (const s of completedSessions) {
      const playedAt = s.ended_at ?? s.started_at;
      const row = buildDateRow(playedAt);
      dateMap.set(row.date_key, row);
    }

    const dateRows = [...dateMap.values()];
    if (dateRows.length) {
      const { error } = await dw.from("dim_date").upsert(dateRows, {
        onConflict: "date_key",
      });
      if (error) throw new Error(`dim_date: ${error.message}`);
      stats.rows_dates = dateRows.length;
    }

    // ----- FACT rows -----
    const factRows = completedSessions
      .map((s) => {
        const studentKey = studentKeyById.get(s.user_id);
        const gameKey = gameKeyById.get(s.game_id);
        if (!studentKey || !gameKey) return null;

        const playedAt = s.ended_at ?? s.started_at;
        const dateKey = dateKeyFromIso(playedAt);
        const student = studentProfiles.find((p) => p.id === s.user_id);
        const schoolKey = student?.tenant_id
          ? schoolKeyByTenant.get(student.tenant_id) ?? unknownSchoolKey
          : unknownSchoolKey;

        return {
          session_id: s.id,
          date_key: dateKey,
          school_key: schoolKey,
          student_key: studentKey,
          game_key: gameKey,
          level_key: s.game_level_id
            ? levelKeyById.get(s.game_level_id) ?? null
            : null,
          score: s.score,
          max_score: s.max_score,
          accuracy_pct: s.accuracy_pct,
          xp_earned: s.xp_earned,
          duration_sec: s.duration_ms != null ? Math.round(s.duration_ms / 1000) : null,
          rounds_played: s.rounds_played,
          rounds_correct: s.rounds_correct,
          passed: passedFromSession(s),
          session_status: s.status,
          played_at: playedAt,
        };
      })
      .filter((r): r is NonNullable<typeof r> => r !== null);

    if (factRows.length) {
      const chunkSize = 500;
      for (let i = 0; i < factRows.length; i += chunkSize) {
        const chunk = factRows.slice(i, i + chunkSize);
        const { error } = await dw.from("fact_learning_activity").upsert(chunk, {
          onConflict: "session_id",
        });
        if (error) throw new Error(`fact_learning_activity: ${error.message}`);
      }
      stats.rows_facts = factRows.length;
    }

    await dw
      .from("etl_run_log")
      .update({
        status: "success",
        finished_at: new Date().toISOString(),
        ...stats,
      })
      .eq("id", logId);

    return jsonResponse({
      ok: true,
      message: "ETL completed",
      log_id: logId,
      ...stats,
      platform_sessions_scanned: sessions.length,
      facts_loaded: factRows.length,
    });
  } catch (e) {
    const message = e instanceof Error ? e.message : String(e);
    await dw
      .from("etl_run_log")
      .update({
        status: "failed",
        finished_at: new Date().toISOString(),
        error_message: message,
        ...stats,
      })
      .eq("id", logId);

    return jsonResponse({ ok: false, error: message, log_id: logId, ...stats }, 500);
  }
});
