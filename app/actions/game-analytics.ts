"use server";

import { createClient } from "@/lib/supabase/server";
import { getSoloGamesCached } from "@/lib/cache/catalog-cache";
import { getProfile } from "@/lib/get-profile";
import { listClasses } from "@/app/actions/classes";
import { listTenantStudents } from "@/app/actions/users";
import {
  attemptsFromGameSessions,
  buildStudentGameAnalytics,
  type NormalizedAttempt,
  type NormalizedSession,
  type StudentGameAnalytics,
} from "@/lib/games/analytics";
import { localizeGameCopy, localizeLevelCopy } from "@/lib/games/localize-catalog";
import {
  buildAnalyticsSummaryForAi,
  generateAnalyticsNarrative,
} from "@/lib/ai/analytics-narrative";
import { DEFAULT_LOCALE, normalizeLocale, type AppLocale } from "@/lib/i18n/locale";
import { getStroopMessages, type StroopMessages } from "@/lib/i18n/stroop-messages";
import type { Profile } from "@/lib/types";

export type GameAnalyticsActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type AnalyticsGameOption = {
  slug: string;
  title: string;
  iconKey: string | null;
};

export type AnalyticsStudentOption = {
  id: string;
  full_name: string;
  email: string | null;
  classNames: string[];
};

export type StudentAnalyticsBundle = {
  studentId: string;
  studentName: string;
  analytics: StudentGameAnalytics;
  /** Plain-language strengths/weaknesses for teachers (Mistral). */
  aiNarrative: string | null;
};

export type GameAnalyticsPayload = {
  gameSlug: string;
  gameTitle: string;
  levelTitles: Record<number, string>;
  viewerLocale: string;
  stroopMessages: StroopMessages | null;
  students: StudentAnalyticsBundle[];
};

const GAME_HISTORY_TABLE = {
  "stroop-flex": "stroop_flex_attempt_history",
  "spatial-rotation": "spatial_rotation_attempt_history",
  "algo-bot": "algo_bot_attempt_history",
  "sensor-sync": "sensor_sync_attempt_history",
  "code-stack": "code_stack_attempt_history",
} as const;

type AnalyticsGameSlug = keyof typeof GAME_HISTORY_TABLE;

function canViewGameAnalytics(role: Profile["role"]): boolean {
  return role === "teacher" || role === "tenant_admin" || role === "super_admin";
}

async function getActor(): Promise<
  { success: true; profile: Profile; supabase: Awaited<ReturnType<typeof createClient>> } | { success: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated." };

  try {
    const profile = await getProfile(user);
    if (!canViewGameAnalytics(profile.role)) {
      return { success: false, error: "You do not have access to game analytics." };
    }
    return { success: true, profile, supabase };
  } catch {
    return { success: false, error: "Profile not found." };
  }
}

async function resolveAllowedStudentIds(
  supabase: Awaited<ReturnType<typeof createClient>>,
  profile: Profile
): Promise<{ ids: string[]; students: AnalyticsStudentOption[] }> {
  if (profile.role === "teacher") {
    const classesResult = await listClasses();
    if (!classesResult.success) {
      return { ids: [], students: [] };
    }
    const classIds = classesResult.data.map((c) => c.id);
    if (classIds.length === 0) {
      return { ids: [], students: [] };
    }

    const { data: enrollments } = await supabase
      .from("class_enrollments")
      .select("student_id, class_id, classes(name)")
      .in("class_id", classIds);

    const byStudent = new Map<string, AnalyticsStudentOption>();

    for (const row of enrollments ?? []) {
      const studentId = row.student_id;
      const className =
        row.classes && typeof row.classes === "object" && "name" in row.classes
          ? String((row.classes as { name: string }).name)
          : "Class";

      const existing = byStudent.get(studentId);
      if (existing) {
        if (!existing.classNames.includes(className)) {
          existing.classNames.push(className);
        }
      } else {
        byStudent.set(studentId, {
          id: studentId,
          full_name: "",
          email: null,
          classNames: [className],
        });
      }
    }

    const ids = [...byStudent.keys()];
    if (ids.length === 0) {
      return { ids: [], students: [] };
    }

    const { data: profiles } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", ids)
      .eq("role", "student");

    for (const p of profiles ?? []) {
      const entry = byStudent.get(p.id);
      if (entry) {
        entry.full_name = p.full_name;
        entry.email = p.email;
      }
    }

    const students = [...byStudent.values()]
      .filter((s) => s.full_name)
      .sort((a, b) => a.full_name.localeCompare(b.full_name));

    return { ids: students.map((s) => s.id), students };
  }

  const listResult = await listTenantStudents();
  if (!listResult.success) {
    return { ids: [], students: [] };
  }

  const students: AnalyticsStudentOption[] = listResult.data.map((s) => ({
    id: s.id,
    full_name: s.full_name,
    email: s.email,
    classNames: [],
  }));

  return { ids: students.map((s) => s.id), students };
}

export async function listAnalyticsGames(): Promise<
  GameAnalyticsActionResult<AnalyticsGameOption[]>
> {
  const auth = await getActor();
  if (!auth.success) return { success: false, error: auth.error };

  const slugs = ["stroop-flex", "spatial-rotation", "algo-bot", "sensor-sync", "code-stack"] as const;
  const cached = await getSoloGamesCached();
  if (cached !== null) {
    return {
      success: true,
      data: cached
        .filter((g) => slugs.includes(g.slug as (typeof slugs)[number]))
        .map((g) => ({
          slug: g.slug,
          title: g.title,
          iconKey: g.icon_key,
        })),
    };
  }

  const { data, error } = await auth.supabase
    .from("games")
    .select("slug, title, icon_key")
    .eq("is_active", true)
    .eq("play_mode", "solo")
    .in("slug", ["stroop-flex", "spatial-rotation", "algo-bot", "sensor-sync", "code-stack"])
    .order("sort_order");

  if (error) return { success: false, error: error.message };

  return {
    success: true,
    data: (data ?? []).map((g) => ({
      slug: g.slug,
      title: g.title,
      iconKey: g.icon_key,
    })),
  };
}

export async function listAnalyticsStudents(): Promise<
  GameAnalyticsActionResult<AnalyticsStudentOption[]>
> {
  const auth = await getActor();
  if (!auth.success) return { success: false, error: auth.error };

  const { students } = await resolveAllowedStudentIds(auth.supabase, auth.profile);
  return { success: true, data: students };
}

function isAnalyticsSlug(slug: string): slug is AnalyticsGameSlug {
  return slug in GAME_HISTORY_TABLE;
}

export async function fetchGameAnalytics(
  gameSlug: string,
  studentIds: string[]
): Promise<GameAnalyticsActionResult<GameAnalyticsPayload>> {
  const auth = await getActor();
  if (!auth.success) return { success: false, error: auth.error };

  if (!isAnalyticsSlug(gameSlug)) {
    return { success: false, error: "Unknown game." };
  }

  if (studentIds.length === 0) {
    return { success: false, error: "Select at least one student." };
  }

  if (studentIds.length > 8) {
    return { success: false, error: "Select up to 8 students at a time." };
  }

  const { ids: allowedIds, students: allowedStudents } = await resolveAllowedStudentIds(
    auth.supabase,
    auth.profile
  );
  const allowedSet = new Set(allowedIds);
  const invalid = studentIds.filter((id) => !allowedSet.has(id));
  if (invalid.length > 0) {
    return { success: false, error: "One or more students are outside your scope." };
  }

  const viewerLocale = normalizeLocale(auth.profile.preferred_locale);

  const { data: game } = await auth.supabase
    .from("games")
    .select("id, title, description, config")
    .eq("slug", gameSlug)
    .maybeSingle();

  if (!game) {
    return {
      success: false,
      error: "Game not found. Run migrations 010–011.",
    };
  }

  const gameCopy = localizeGameCopy(game, viewerLocale);

  const { data: levels } = await auth.supabase
    .from("game_levels")
    .select("id, sort_order, title, description, config")
    .eq("game_id", game.id)
    .order("sort_order");

  const levelTitles: Record<number, string> = {};
  const levelSortById = new Map<string, number>();
  for (const l of levels ?? []) {
    const copy = localizeLevelCopy(l, viewerLocale);
    levelTitles[l.sort_order] = copy.title;
    levelSortById.set(l.id, l.sort_order);
  }

  const historyTable = GAME_HISTORY_TABLE[gameSlug];
  const nameById = new Map(
    allowedStudents.filter((s) => studentIds.includes(s.id)).map((s) => [s.id, s.full_name])
  );

  const bundles: StudentAnalyticsBundle[] = [];

  for (const studentId of studentIds) {
    const historyTable = GAME_HISTORY_TABLE[gameSlug];
    const historyQuery = auth.supabase
      .from(historyTable)
      .select("*")
      .eq("user_id", studentId)
      .order("played_at", { ascending: true });

    const { data: historyRows, error: histErr } = await historyQuery;

    if (histErr) {
      return { success: false, error: histErr.message };
    }

    const { data: sessionRows, error: sessErr } = await auth.supabase
      .from("game_sessions")
      .select(
        "id, started_at, ended_at, score, max_score, accuracy_pct, rounds_played, rounds_correct, duration_ms, game_level_id, locale"
      )
      .eq("user_id", studentId)
      .eq("game_id", game.id)
      .eq("status", "completed")
      .order("ended_at", { ascending: true });

    if (sessErr) {
      return { success: false, error: sessErr.message };
    }

    const attempts: NormalizedAttempt[] = (historyRows ?? []).map((row) => {
      const rowLocale =
        gameSlug === "stroop-flex"
          ? normalizeLocale((row as { locale?: string }).locale)
          : DEFAULT_LOCALE;

      const base: NormalizedAttempt = {
        id: row.id,
        sessionId: row.session_id,
        playedAt: row.played_at,
        locale: rowLocale,
        levelSortOrder: row.level_sort_order,
        accuracyPct: row.accuracy_pct,
        score: row.score,
        maxScore: row.max_score,
        passed: row.passed,
        avgResponseMs:
          "avg_response_ms" in row ? (row.avg_response_ms as number | null) : null,
        durationMs: row.duration_ms,
        timeoutCount: "timeout_count" in row ? (row.timeout_count as number) : 0,
      };

      if (gameSlug === "stroop-flex") {
        const s = row as (typeof row) & {
          congruent_correct: number;
          congruent_total: number;
          incongruent_correct: number;
          incongruent_total: number;
        };
        return {
          ...base,
          congruentCorrect: s.congruent_correct,
          congruentTotal: s.congruent_total,
          incongruentCorrect: s.incongruent_correct,
          incongruentTotal: s.incongruent_total,
        };
      }

      if (gameSlug === "spatial-rotation") {
        const s = row as (typeof row) & {
          rot90_correct: number;
          rot90_total: number;
          rot180_correct: number;
          rot180_total: number;
          rot270_correct: number;
          rot270_total: number;
        };
        return {
          ...base,
          rot90Correct: s.rot90_correct,
          rot90Total: s.rot90_total,
          rot180Correct: s.rot180_correct,
          rot180Total: s.rot180_total,
          rot270Correct: s.rot270_correct,
          rot270Total: s.rot270_total,
        };
      }

      if (gameSlug === "algo-bot") {
        const a = row as (typeof row) & {
          blocks_used: number;
          optimal_blocks: number;
          blocks_expanded: number;
          run_attempts: number;
          efficiency_pct: number;
          steps_executed: number;
        };
        return {
          ...base,
          blocksUsed: a.blocks_used,
          optimalBlocks: a.optimal_blocks,
          blocksExpanded: a.blocks_expanded,
          runAttempts: a.run_attempts,
          efficiencyPct: a.efficiency_pct,
          stepsExecuted: a.steps_executed,
        };
      }

      if (gameSlug === "sensor-sync") {
        const s = row as (typeof row) & {
          sensors_placed: number;
          optimal_sensors: number;
          misconfig_pct: number;
          routing_efficiency_pct: number;
          sim_run_attempts: number;
          steps_executed: number;
        };
        return {
          ...base,
          sensorsPlaced: s.sensors_placed,
          optimalSensors: s.optimal_sensors,
          misconfigPct: s.misconfig_pct,
          routingEfficiencyPct: s.routing_efficiency_pct,
          simRunAttempts: s.sim_run_attempts,
          stepsExecuted: s.steps_executed,
        };
      }

      const c = row as (typeof row) & {
        ops_used: number;
        optimal_ops: number;
        memory_efficiency_pct: number;
        syntax_exception_pct: number;
        exceptions_count: number;
        run_attempts: number;
      };
      return {
        ...base,
        opsUsed: c.ops_used,
        optimalOps: c.optimal_ops,
        memoryEfficiencyPct: c.memory_efficiency_pct,
        syntaxExceptionPct: c.syntax_exception_pct,
        exceptionsCount: c.exceptions_count,
        runAttempts: c.run_attempts,
      };
    });

    const sessions: NormalizedSession[] = (sessionRows ?? []).map((row) => ({
      id: row.id,
      endedAt: row.ended_at ?? "",
      startedAt: row.started_at,
      locale: row.locale ? normalizeLocale(row.locale) : null,
      levelSortOrder: row.game_level_id
        ? (levelSortById.get(row.game_level_id) ?? null)
        : null,
      accuracyPct: row.accuracy_pct,
      score: row.score,
      maxScore: row.max_score,
      roundsPlayed: row.rounds_played,
      roundsCorrect: row.rounds_correct,
      durationMs: row.duration_ms,
    }));

    let usedSessionFallback = false;
    let finalAttempts = attempts;
    if (finalAttempts.length === 0 && sessions.length > 0) {
      finalAttempts = attemptsFromGameSessions(sessions);
      usedSessionFallback = true;
    }

    bundles.push({
      studentId,
      studentName: nameById.get(studentId) ?? "Student",
      analytics: buildStudentGameAnalytics(finalAttempts, { usedSessionFallback }),
      aiNarrative: null,
    });
  }

  const apiKey = process.env.MISTRAL_API_KEY;
  const viewerLocaleNorm = normalizeLocale(viewerLocale) as AppLocale;

  const studentsWithNarratives = apiKey
    ? await Promise.all(
        bundles.map(async (bundle) => {
          if (bundle.analytics.totalAttempts === 0) {
            return bundle;
          }
          try {
            const summary = buildAnalyticsSummaryForAi(
              bundle.studentName,
              gameSlug,
              gameCopy.title,
              bundle.analytics
            );
            const aiNarrative = await generateAnalyticsNarrative(
              apiKey,
              summary,
              viewerLocaleNorm
            );
            return { ...bundle, aiNarrative };
          } catch {
            return bundle;
          }
        })
      )
    : bundles;

  return {
    success: true,
    data: {
      gameSlug,
      gameTitle: gameCopy.title,
      levelTitles,
      viewerLocale,
      stroopMessages:
        gameSlug === "stroop-flex" ? getStroopMessages(viewerLocale) : null,
      students: studentsWithNarratives,
    },
  };
}
