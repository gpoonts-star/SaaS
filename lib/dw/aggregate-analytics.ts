import type {
  DailyTrendRow,
  GameActivityRow,
  LevelActivityRow,
  PlatformKpis,
  SchoolActivityRow,
  TopStudentRow,
} from "@/app/actions/dw-analytics";

export type DwFactRecord = {
  activity_key: number;
  school_key: number;
  student_key: number;
  game_key: number;
  level_key: number | null;
  accuracy_pct: number | null;
  xp_earned: number;
  duration_sec: number | null;
  passed: boolean;
  played_at: string;
  dim_school: { school_name: string; region: string | null; is_unknown: boolean } | null;
  dim_game: { slug: string; title: string } | null;
  dim_student: { full_name: string } | null;
  dim_date: {
    full_date: string;
    year: number;
    month: number;
    month_name: string;
    day_name: string;
  } | null;
  dim_game_level: { sort_order: number; title: string } | null;
};

export type TimeGroupBy = "day" | "week" | "month";

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function passRate(passed: number, total: number): number | null {
  if (total === 0) return null;
  return round1((passed / total) * 100);
}

function weekStartKey(iso: string): string {
  const d = new Date(iso);
  const start = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = start.getUTCDay();
  start.setUTCDate(start.getUTCDate() - day);
  return start.toISOString().slice(0, 10);
}

function timeBucketKey(record: DwFactRecord, groupBy: TimeGroupBy): string {
  if (groupBy === "day") {
    return record.dim_date?.full_date ?? record.played_at.slice(0, 10);
  }
  if (groupBy === "week") {
    return weekStartKey(record.played_at);
  }
  const d = record.dim_date;
  if (d) return `${d.year}-${String(d.month).padStart(2, "0")}`;
  const played = new Date(record.played_at);
  return `${played.getUTCFullYear()}-${String(played.getUTCMonth() + 1).padStart(2, "0")}`;
}

function timeBucketLabel(key: string, groupBy: TimeGroupBy, sample?: DwFactRecord): string {
  if (groupBy === "day") return key.slice(5);
  if (groupBy === "week") return `Wk ${key.slice(5)}`;
  if (sample?.dim_date?.month_name) {
    return `${sample.dim_date.month_name} ${sample.dim_date.year}`;
  }
  const [y, m] = key.split("-");
  const monthNames = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${monthNames[Number(m) - 1] ?? m} ${y}`;
}

export function aggregatePlatformAnalytics(
  facts: DwFactRecord[],
  groupBy: TimeGroupBy = "day"
): {
  kpis: PlatformKpis;
  bySchool: SchoolActivityRow[];
  byGame: GameActivityRow[];
  byLevel: LevelActivityRow[];
  dailyTrend: DailyTrendRow[];
  topStudents: TopStudentRow[];
} {
  const visible = facts.filter((f) => !f.dim_school?.is_unknown);

  const schoolKeys = new Set<number>();
  const studentKeys = new Set<number>();
  let passedCount = 0;
  let accuracySum = 0;
  let accuracyCount = 0;
  let durationSum = 0;
  let durationCount = 0;
  let totalXp = 0;

  for (const f of visible) {
    schoolKeys.add(f.school_key);
    studentKeys.add(f.student_key);
    if (f.passed) passedCount++;
    if (f.accuracy_pct != null) {
      accuracySum += Number(f.accuracy_pct);
      accuracyCount++;
    }
    if (f.duration_sec != null) {
      durationSum += f.duration_sec;
      durationCount++;
    }
    totalXp += f.xp_earned;
  }

  const kpis: PlatformKpis = {
    school_count: schoolKeys.size,
    student_count: studentKeys.size,
    session_count: visible.length,
    passed_count: passedCount,
    avg_accuracy_pct: accuracyCount > 0 ? round1(accuracySum / accuracyCount) : null,
    total_xp_earned: totalXp,
    avg_duration_sec: durationCount > 0 ? Math.round(durationSum / durationCount) : null,
  };

  const schoolMap = new Map<
    number,
    {
      school_name: string;
      region: string | null;
      students: Set<number>;
      sessions: number;
      accuracy: number[];
      xp: number;
      passed: number;
    }
  >();

  const gameMap = new Map<
    number,
    {
      slug: string;
      title: string;
      students: Set<number>;
      sessions: number;
      accuracy: number[];
      xp: number;
      passed: number;
    }
  >();

  const levelMap = new Map<
    number,
    {
      level_title: string;
      sort_order: number;
      sessions: number;
      accuracy: number[];
      passed: number;
    }
  >();

  const trendMap = new Map<
    string,
    {
      label: string;
      full_date: string;
      year: number;
      month_name: string;
      day_name: string;
      sessions: number;
      students: Set<number>;
      accuracy: number[];
      xp: number;
      sample?: DwFactRecord;
    }
  >();

  const studentMap = new Map<
    number,
    {
      full_name: string;
      school_name: string;
      sessions: number;
      xp: number;
      accuracy: number[];
    }
  >();

  for (const f of visible) {
    const schoolName = f.dim_school?.school_name ?? "Unknown";
    const region = f.dim_school?.region ?? null;
    let school = schoolMap.get(f.school_key);
    if (!school) {
      school = {
        school_name: schoolName,
        region,
        students: new Set(),
        sessions: 0,
        accuracy: [],
        xp: 0,
        passed: 0,
      };
      schoolMap.set(f.school_key, school);
    }
    school.students.add(f.student_key);
    school.sessions++;
    if (f.accuracy_pct != null) school.accuracy.push(Number(f.accuracy_pct));
    school.xp += f.xp_earned;
    if (f.passed) school.passed++;

    const gameSlug = f.dim_game?.slug ?? "unknown";
    const gameTitle = f.dim_game?.title ?? "Unknown";
    let game = gameMap.get(f.game_key);
    if (!game) {
      game = {
        slug: gameSlug,
        title: gameTitle,
        students: new Set(),
        sessions: 0,
        accuracy: [],
        xp: 0,
        passed: 0,
      };
      gameMap.set(f.game_key, game);
    }
    game.students.add(f.student_key);
    game.sessions++;
    if (f.accuracy_pct != null) game.accuracy.push(Number(f.accuracy_pct));
    game.xp += f.xp_earned;
    if (f.passed) game.passed++;

    if (f.level_key != null && f.dim_game_level) {
      let level = levelMap.get(f.level_key);
      if (!level) {
        level = {
          level_title: f.dim_game_level.title,
          sort_order: f.dim_game_level.sort_order,
          sessions: 0,
          accuracy: [],
          passed: 0,
        };
        levelMap.set(f.level_key, level);
      }
      level.sessions++;
      if (f.accuracy_pct != null) level.accuracy.push(Number(f.accuracy_pct));
      if (f.passed) level.passed++;
    }

    const bucketKey = timeBucketKey(f, groupBy);
    let trend = trendMap.get(bucketKey);
    if (!trend) {
      const fullDate = f.dim_date?.full_date ?? f.played_at.slice(0, 10);
      trend = {
        label: timeBucketLabel(bucketKey, groupBy, f),
        full_date: fullDate,
        year: f.dim_date?.year ?? new Date(f.played_at).getUTCFullYear(),
        month_name: f.dim_date?.month_name ?? "",
        day_name: f.dim_date?.day_name ?? "",
        sessions: 0,
        students: new Set(),
        accuracy: [],
        xp: 0,
        sample: f,
      };
      trendMap.set(bucketKey, trend);
    }
    trend.sessions++;
    trend.students.add(f.student_key);
    if (f.accuracy_pct != null) trend.accuracy.push(Number(f.accuracy_pct));
    trend.xp += f.xp_earned;

    const studentName = f.dim_student?.full_name ?? "Unknown";
    let student = studentMap.get(f.student_key);
    if (!student) {
      student = {
        full_name: studentName,
        school_name: schoolName,
        sessions: 0,
        xp: 0,
        accuracy: [],
      };
      studentMap.set(f.student_key, student);
    }
    student.sessions++;
    student.xp += f.xp_earned;
    if (f.accuracy_pct != null) student.accuracy.push(Number(f.accuracy_pct));
  }

  const bySchool: SchoolActivityRow[] = [...schoolMap.values()]
    .map((s) => ({
      school_name: s.school_name,
      region: s.region,
      active_students: s.students.size,
      sessions: s.sessions,
      avg_accuracy_pct:
        s.accuracy.length > 0
          ? round1(s.accuracy.reduce((a, b) => a + b, 0) / s.accuracy.length)
          : null,
      total_xp: s.xp,
      pass_rate_pct: passRate(s.passed, s.sessions),
    }))
    .sort((a, b) => b.sessions - a.sessions);

  const byGame: GameActivityRow[] = [...gameMap.values()]
    .map((g) => ({
      slug: g.slug,
      title: g.title,
      sessions: g.sessions,
      unique_students: g.students.size,
      avg_accuracy_pct:
        g.accuracy.length > 0
          ? round1(g.accuracy.reduce((a, b) => a + b, 0) / g.accuracy.length)
          : null,
      total_xp: g.xp,
      pass_rate_pct: passRate(g.passed, g.sessions),
    }))
    .sort((a, b) => b.sessions - a.sessions);

  const byLevel: LevelActivityRow[] = [...levelMap.values()]
    .map((l) => ({
      level_title: l.level_title,
      sort_order: l.sort_order,
      sessions: l.sessions,
      avg_accuracy_pct:
        l.accuracy.length > 0
          ? round1(l.accuracy.reduce((a, b) => a + b, 0) / l.accuracy.length)
          : null,
      pass_rate_pct: passRate(l.passed, l.sessions),
    }))
    .sort((a, b) => a.sort_order - b.sort_order);

  const dailyTrend: DailyTrendRow[] = [...trendMap.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, t]) => ({
      full_date: t.full_date,
      year: t.year,
      month_name: t.month_name,
      day_name: t.day_name,
      sessions: t.sessions,
      active_students: t.students.size,
      avg_accuracy_pct:
        t.accuracy.length > 0
          ? round1(t.accuracy.reduce((a, b) => a + b, 0) / t.accuracy.length)
          : null,
      total_xp: t.xp,
      trend_label: t.label,
    }));

  const topStudents: TopStudentRow[] = [...studentMap.values()]
    .map((s) => ({
      full_name: s.full_name,
      school_name: s.school_name,
      sessions: s.sessions,
      total_xp: s.xp,
      avg_accuracy_pct:
        s.accuracy.length > 0
          ? round1(s.accuracy.reduce((a, b) => a + b, 0) / s.accuracy.length)
          : null,
    }))
    .sort((a, b) => (b.total_xp ?? 0) - (a.total_xp ?? 0))
    .slice(0, 10);

  return { kpis, bySchool, byGame, byLevel, dailyTrend, topStudents };
}
