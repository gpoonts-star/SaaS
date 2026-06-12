"use server";

import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { createDwClient, isDwConfigured } from "@/lib/supabase/dw";
import {
  aggregatePlatformAnalytics,
  type DwFactRecord,
  type TimeGroupBy,
} from "@/lib/dw/aggregate-analytics";


export type DwAnalyticsResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export type PlatformKpis = {
  school_count: number;
  student_count: number;
  session_count: number;
  passed_count: number;
  avg_accuracy_pct: number | null;
  total_xp_earned: number;
  avg_duration_sec: number | null;
};

export type SchoolActivityRow = {
  school_name: string;
  region: string | null;
  active_students: number;
  sessions: number;
  avg_accuracy_pct: number | null;
  total_xp: number | null;
  pass_rate_pct: number | null;
};

export type GameActivityRow = {
  slug: string;
  title: string;
  sessions: number;
  unique_students: number;
  avg_accuracy_pct: number | null;
  total_xp: number | null;
  pass_rate_pct: number | null;
};

export type LevelActivityRow = {
  level_title: string;
  sort_order: number;
  sessions: number;
  avg_accuracy_pct: number | null;
  pass_rate_pct: number | null;
};

export type DailyTrendRow = {
  full_date: string;
  year: number;
  month_name: string;
  day_name: string;
  sessions: number;
  active_students: number;
  avg_accuracy_pct: number | null;
  total_xp: number | null;
  trend_label?: string;
};

export type TopStudentRow = {
  full_name: string;
  school_name: string;
  sessions: number;
  total_xp: number | null;
  avg_accuracy_pct: number | null;
};

export type EtlRunSummary = {
  id: number;
  started_at: string;
  finished_at: string | null;
  status: string;
  rows_facts: number;
};

export type DwTimePreset = "all" | "7d" | "30d" | "90d" | "custom";

export type DwAnalyticsFilters = {
  timePreset?: DwTimePreset;
  dateFrom?: string;
  dateTo?: string;
  schoolKey?: number | null;
  gameKey?: number | null;
  levelKey?: number | null;
  studentKey?: number | null;
  groupBy?: TimeGroupBy;
};

export type DwSchoolOption = {
  school_key: number;
  school_name: string;
  region: string | null;
};

export type DwGameOption = {
  game_key: number;
  slug: string;
  title: string;
};

export type DwLevelOption = {
  level_key: number;
  game_key: number;
  sort_order: number;
  title: string;
  game_slug: string;
  game_title: string;
};

export type DwStudentOption = {
  student_key: number;
  full_name: string;
  school_key: number;
  school_name: string;
};

export type DwDateBounds = {
  minDate: string | null;
  maxDate: string | null;
};

export type DwFilterOptions = {
  schools: DwSchoolOption[];
  games: DwGameOption[];
  levels: DwLevelOption[];
  students: DwStudentOption[];
  dateBounds: DwDateBounds;
};

export type PlatformAnalyticsPayload = {
  kpis: PlatformKpis;
  bySchool: SchoolActivityRow[];
  byGame: GameActivityRow[];
  byLevel: LevelActivityRow[];
  dailyTrend: DailyTrendRow[];
  topStudents: TopStudentRow[];
  lastEtlRun: EtlRunSummary | null;
  appliedFilters: DwAnalyticsFilters;
  factCount: number;
};

const FACT_SELECT = `
  activity_key,
  school_key,
  student_key,
  game_key,
  level_key,
  accuracy_pct,
  xp_earned,
  duration_sec,
  passed,
  played_at,
  dim_school ( school_name, region, is_unknown ),
  dim_game ( slug, title ),
  dim_student ( full_name ),
  dim_date ( full_date, year, month, month_name, day_name ),
  dim_game_level ( sort_order, title )
`;

async function requireSuperAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false as const, error: "Not authenticated." };

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "super_admin") {
    return { success: false as const, error: "Super admin access only." };
  }
  return { success: true as const };
}

function resolveDateRange(filters: DwAnalyticsFilters, bounds: DwDateBounds) {
  const preset = filters.timePreset ?? "all";
  const today = bounds.maxDate ? new Date(bounds.maxDate) : new Date();
  const end = filters.dateTo ?? bounds.maxDate ?? today.toISOString().slice(0, 10);

  if (preset === "custom") {
    return {
      from: filters.dateFrom ?? bounds.minDate,
      to: filters.dateTo ?? bounds.maxDate,
    };
  }
  if (preset === "all") {
    return { from: bounds.minDate, to: bounds.maxDate };
  }

  const days = preset === "7d" ? 7 : preset === "30d" ? 30 : 90;
  const endDate = new Date(`${end}T12:00:00.000Z`);
  const startDate = new Date(endDate);
  startDate.setUTCDate(startDate.getUTCDate() - (days - 1));
  const from = startDate.toISOString().slice(0, 10);
  const min = bounds.minDate;
  if (min && from < min) {
    return { from: min, to: end };
  }
  return { from, to: end };
}

async function fetchDateBounds(dw: NonNullable<ReturnType<typeof createDwClient>>) {
  const [minRes, maxRes] = await Promise.all([
    dw
      .from("fact_learning_activity")
      .select("played_at")
      .order("played_at", { ascending: true })
      .limit(1)
      .maybeSingle(),
    dw
      .from("fact_learning_activity")
      .select("played_at")
      .order("played_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  return {
    minDate: minRes.data?.played_at
      ? String(minRes.data.played_at).slice(0, 10)
      : null,
    maxDate: maxRes.data?.played_at
      ? String(maxRes.data.played_at).slice(0, 10)
      : null,
  } satisfies DwDateBounds;
}

async function fetchFilteredFacts(
  dw: NonNullable<ReturnType<typeof createDwClient>>,
  filters: DwAnalyticsFilters,
  bounds: DwDateBounds
) {
  const { from, to } = resolveDateRange(filters, bounds);

  let query = dw.from("fact_learning_activity").select(FACT_SELECT).limit(10000);

  if (from) {
    query = query.gte("played_at", `${from}T00:00:00.000Z`);
  }
  if (to) {
    query = query.lte("played_at", `${to}T23:59:59.999Z`);
  }
  if (filters.schoolKey != null) {
    query = query.eq("school_key", filters.schoolKey);
  }
  if (filters.gameKey != null) {
    query = query.eq("game_key", filters.gameKey);
  }
  if (filters.levelKey != null) {
    query = query.eq("level_key", filters.levelKey);
  }
  if (filters.studentKey != null) {
    query = query.eq("student_key", filters.studentKey);
  }

  const { data, error } = await query.order("played_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as DwFactRecord[];
}

export async function getDwFilterOptions(): Promise<DwAnalyticsResult<DwFilterOptions>> {
  const auth = await requireSuperAdmin();
  if (!auth.success) return auth;

  if (!isDwConfigured()) {
    return {
      success: false,
      error:
        "Data warehouse is not configured. Add DW_SUPABASE_URL and DW_SUPABASE_SERVICE_ROLE_KEY to .env.local.",
    };
  }

  const dw = createDwClient();
  if (!dw) {
    return { success: false, error: "Could not connect to data warehouse." };
  }

  const [schoolsRes, gamesRes, levelsRes, studentsRes, dateBounds] = await Promise.all([
    dw
      .from("dim_school")
      .select("school_key, school_name, region")
      .eq("is_unknown", false)
      .order("school_name"),
    dw
      .from("dim_game")
      .select("game_key, slug, title")
      .eq("is_active", true)
      .order("title"),
    dw
      .from("dim_game_level")
      .select("level_key, game_key, sort_order, title, dim_game ( slug, title )")
      .order("sort_order"),
    dw
      .from("dim_student")
      .select("student_key, full_name, school_key, dim_school ( school_name )")
      .order("full_name"),
    fetchDateBounds(dw),
  ]);

  const firstError =
    schoolsRes.error?.message ??
    gamesRes.error?.message ??
    levelsRes.error?.message ??
    studentsRes.error?.message;

  if (firstError) {
    return { success: false, error: `Warehouse query failed: ${firstError}` };
  }

  type LevelRow = {
    level_key: number;
    game_key: number;
    sort_order: number;
    title: string;
    dim_game: { slug: string; title: string } | null;
  };

  type StudentRow = {
    student_key: number;
    full_name: string;
    school_key: number;
    dim_school: { school_name: string } | null;
  };

  const levels = ((levelsRes.data ?? []) as LevelRow[]).map((l) => ({
    level_key: l.level_key,
    game_key: l.game_key,
    sort_order: l.sort_order,
    title: l.title,
    game_slug: l.dim_game?.slug ?? "",
    game_title: l.dim_game?.title ?? "",
  }));

  const students = ((studentsRes.data ?? []) as StudentRow[]).map((s) => ({
    student_key: s.student_key,
    full_name: s.full_name,
    school_key: s.school_key,
    school_name: s.dim_school?.school_name ?? "",
  }));

  return {
    success: true,
    data: {
      schools: (schoolsRes.data ?? []) as DwSchoolOption[],
      games: (gamesRes.data ?? []) as DwGameOption[],
      levels,
      students,
      dateBounds,
    },
  };
}

export async function getPlatformAnalytics(
  filters: DwAnalyticsFilters = {}
): Promise<DwAnalyticsResult<PlatformAnalyticsPayload>> {
  const auth = await requireSuperAdmin();
  if (!auth.success) return auth;

  if (!isDwConfigured()) {
    return {
      success: false,
      error:
        "Data warehouse is not configured. Add DW_SUPABASE_URL and DW_SUPABASE_SERVICE_ROLE_KEY to .env.local.",
    };
  }

  const dw = createDwClient();
  if (!dw) {
    return { success: false, error: "Could not connect to data warehouse." };
  }

  try {
    const [dateBounds, etlRes] = await Promise.all([
      fetchDateBounds(dw),
      dw
        .from("etl_run_log")
        .select("id, started_at, finished_at, status, rows_facts")
        .eq("status", "success")
        .order("finished_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const facts = await fetchFilteredFacts(dw, filters, dateBounds);
    const groupBy = filters.groupBy ?? "day";
    const aggregated = aggregatePlatformAnalytics(facts, groupBy);

    if (aggregated.kpis.session_count === 0 && dateBounds.minDate) {
      return {
        success: true,
        data: {
          ...aggregated,
          lastEtlRun: (etlRes.data as EtlRunSummary | null) ?? null,
          appliedFilters: { timePreset: "all", groupBy, ...filters },
          factCount: 0,
        },
      };
    }

    return {
      success: true,
      data: {
        ...aggregated,
        lastEtlRun: (etlRes.data as EtlRunSummary | null) ?? null,
        appliedFilters: { timePreset: "all", groupBy, ...filters },
        factCount: facts.length,
      },
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return {
      success: false,
      error: `Warehouse query failed: ${message}. Did you run supabase/dw/001_star_schema.sql in the DW project?`,
    };
  }
}
