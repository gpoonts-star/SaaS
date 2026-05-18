/** Pure analytics transforms for attempt history + game sessions. */

export type NormalizedAttempt = {
  id: string;
  sessionId: string;
  playedAt: string;
  levelSortOrder: number;
  accuracyPct: number;
  score: number;
  maxScore: number;
  passed: boolean;
  avgResponseMs: number | null;
  durationMs: number;
  timeoutCount: number;
  congruentCorrect?: number;
  congruentTotal?: number;
  incongruentCorrect?: number;
  incongruentTotal?: number;
  rot90Correct?: number;
  rot90Total?: number;
  rot180Correct?: number;
  rot180Total?: number;
  rot270Correct?: number;
  rot270Total?: number;
};

export type NormalizedSession = {
  id: string;
  endedAt: string;
  startedAt: string;
  levelSortOrder: number | null;
  accuracyPct: number | null;
  score: number;
  maxScore: number;
  roundsPlayed: number;
  roundsCorrect: number;
  durationMs: number | null;
};

export type AttemptTrendPoint = {
  index: number;
  label: string;
  playedAt: string;
  accuracy: number;
  passed: boolean;
  level: number;
  avgResponseMs: number | null;
};

/** One calendar practice day — may include many level tries (attempts). */
export type PracticeDayPoint = {
  index: number;
  label: string;
  dateKey: string;
  accuracy: number;
  avgAccuracy: number;
  attemptCount: number;
  levelsTouched: number;
};

export type DayDeltaPoint = {
  index: number;
  label: string;
  accuracyDelta: number;
  attemptCountDelta: number;
};

export type LevelImprovementRow = {
  level: number;
  attempts: number;
  firstAccuracy: number;
  lastAccuracy: number;
  passAccuracy: number | null;
  improved: boolean;
  attemptsToPass: number | null;
  accuracyGain: number;
};

export type StudentGameAnalytics = {
  totalAttempts: number;
  practiceDays: number;
  levelsAttempted: number;
  levelsPassed: number;
  avgAccuracy: number;
  firstDayAccuracy: number | null;
  latestDayAccuracy: number | null;
  overallDayGain: number | null;
  improvementRatePct: number;
  avgAttemptsToPass: number | null;
  attemptTrend: AttemptTrendPoint[];
  practiceDayTrend: PracticeDayPoint[];
  dayDeltas: DayDeltaPoint[];
  levelBreakdown: LevelImprovementRow[];
  stroopRates: { congruentPct: number; incongruentPct: number } | null;
  spatialRates: { rot90: number; rot180: number; rot270: number } | null;
  /** True when rows were rebuilt from game_sessions (history table empty). */
  usedSessionFallback: boolean;
};

function pct(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}

function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

function dateKey(iso: string): string {
  return iso.slice(0, 10);
}

function buildPracticeDayTrend(
  sortedAttempts: NormalizedAttempt[]
): PracticeDayPoint[] {
  const byDay = new Map<string, NormalizedAttempt[]>();
  for (const a of sortedAttempts) {
    const key = dateKey(a.playedAt);
    const list = byDay.get(key) ?? [];
    list.push(a);
    byDay.set(key, list);
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([key, list], i) => {
      const accuracies = list.map((x) => x.accuracyPct);
      const avg = Math.round(
        accuracies.reduce((s, v) => s + v, 0) / accuracies.length
      );
      const best = Math.max(...accuracies);
      const levels = new Set(list.map((x) => x.levelSortOrder));
      return {
        index: i + 1,
        label: formatShortDate(list[0].playedAt),
        dateKey: key,
        accuracy: best,
        avgAccuracy: avg,
        attemptCount: list.length,
        levelsTouched: levels.size,
      };
    });
}

export function buildStudentGameAnalytics(
  attempts: NormalizedAttempt[],
  options?: { usedSessionFallback?: boolean }
): StudentGameAnalytics {
  const sortedAttempts = [...attempts].sort(
    (a, b) => new Date(a.playedAt).getTime() - new Date(b.playedAt).getTime()
  );

  const attemptTrend: AttemptTrendPoint[] = sortedAttempts.map((a, i) => ({
    index: i + 1,
    label: `Try ${i + 1}`,
    playedAt: a.playedAt,
    accuracy: a.accuracyPct,
    passed: a.passed,
    level: a.levelSortOrder,
    avgResponseMs: a.avgResponseMs,
  }));

  const practiceDayTrend = buildPracticeDayTrend(sortedAttempts);

  const dayDeltas: DayDeltaPoint[] = [];
  for (let i = 1; i < practiceDayTrend.length; i++) {
    const prev = practiceDayTrend[i - 1];
    const curr = practiceDayTrend[i];
    dayDeltas.push({
      index: i,
      label: `${prev.label} → ${curr.label}`,
      accuracyDelta: curr.accuracy - prev.accuracy,
      attemptCountDelta: curr.attemptCount - prev.attemptCount,
    });
  }

  const byLevel = new Map<number, NormalizedAttempt[]>();
  for (const a of sortedAttempts) {
    const list = byLevel.get(a.levelSortOrder) ?? [];
    list.push(a);
    byLevel.set(a.levelSortOrder, list);
  }

  const levelBreakdown: LevelImprovementRow[] = [];
  let improvedLevels = 0;
  let passCount = 0;
  let attemptsToPassSum = 0;

  for (const [level, levelAttempts] of [...byLevel.entries()].sort(
    (a, b) => a[0] - b[0]
  )) {
    const first = levelAttempts[0];
    const last = levelAttempts[levelAttempts.length - 1];
    const passIdx = levelAttempts.findIndex((x) => x.passed);
    const passAttempt = passIdx >= 0 ? levelAttempts[passIdx] : null;
    const attemptsToPass = passIdx >= 0 ? passIdx + 1 : null;
    const passAccuracy = passAttempt?.accuracyPct ?? null;
    const referenceLast = passAccuracy ?? last.accuracyPct;
    const accuracyGain = referenceLast - first.accuracyPct;
    const improved = levelAttempts.length > 1 && accuracyGain > 0;

    if (improved) improvedLevels += 1;
    if (passAttempt) {
      passCount += 1;
      if (attemptsToPass != null) attemptsToPassSum += attemptsToPass;
    }

    levelBreakdown.push({
      level,
      attempts: levelAttempts.length,
      firstAccuracy: first.accuracyPct,
      lastAccuracy: referenceLast,
      passAccuracy,
      improved,
      attemptsToPass,
      accuracyGain,
    });
  }

  const levelsAttempted = byLevel.size;
  const improvementRatePct =
    levelsAttempted > 0 ? Math.round((improvedLevels / levelsAttempted) * 100) : 0;
  const avgAttemptsToPass =
    passCount > 0 ? Math.round((attemptsToPassSum / passCount) * 10) / 10 : null;

  const avgAccuracy =
    sortedAttempts.length > 0
      ? Math.round(
          sortedAttempts.reduce((s, a) => s + a.accuracyPct, 0) / sortedAttempts.length
        )
      : 0;

  const firstDayAccuracy = practiceDayTrend[0]?.accuracy ?? null;
  const latestDayAccuracy =
    practiceDayTrend.length > 0
      ? practiceDayTrend[practiceDayTrend.length - 1].accuracy
      : null;
  const overallDayGain =
    firstDayAccuracy != null && latestDayAccuracy != null
      ? latestDayAccuracy - firstDayAccuracy
      : null;

  let congruentC = 0;
  let congruentT = 0;
  let incongruentC = 0;
  let incongruentT = 0;
  let r90c = 0;
  let r90t = 0;
  let r180c = 0;
  let r180t = 0;
  let r270c = 0;
  let r270t = 0;

  for (const a of sortedAttempts) {
    if (a.congruentTotal != null && a.congruentTotal > 0) {
      congruentC += a.congruentCorrect ?? 0;
      congruentT += a.congruentTotal;
      incongruentC += a.incongruentCorrect ?? 0;
      incongruentT += a.incongruentTotal ?? 0;
    }
    if (a.rot90Total != null && a.rot90Total > 0) {
      r90c += a.rot90Correct ?? 0;
      r90t += a.rot90Total;
      r180c += a.rot180Correct ?? 0;
      r180t += a.rot180Total ?? 0;
      r270c += a.rot270Correct ?? 0;
      r270t += a.rot270Total ?? 0;
    }
  }

  const stroopRates =
    congruentT + incongruentT > 0
      ? {
          congruentPct: pct(congruentC, congruentT),
          incongruentPct: pct(incongruentC, incongruentT),
        }
      : null;

  const spatialRates =
    r90t + r180t + r270t > 0
      ? {
          rot90: pct(r90c, r90t),
          rot180: pct(r180c, r180t),
          rot270: pct(r270c, r270t),
        }
      : null;

  return {
    totalAttempts: sortedAttempts.length,
    practiceDays: practiceDayTrend.length,
    levelsAttempted,
    levelsPassed: passCount,
    avgAccuracy,
    firstDayAccuracy,
    latestDayAccuracy,
    overallDayGain,
    improvementRatePct,
    avgAttemptsToPass,
    attemptTrend,
    practiceDayTrend,
    dayDeltas,
    levelBreakdown,
    stroopRates,
    spatialRates,
    usedSessionFallback: options?.usedSessionFallback ?? false,
  };
}

/** Rebuild attempts from completed game_sessions when history rows are missing. */
export function attemptsFromGameSessions(
  sessionRows: NormalizedSession[]
): NormalizedAttempt[] {
  return sessionRows
    .filter((s) => s.endedAt && s.accuracyPct != null && s.levelSortOrder != null)
    .map((s) => ({
      id: s.id,
      sessionId: s.id,
      playedAt: s.endedAt,
      levelSortOrder: s.levelSortOrder as number,
      accuracyPct: s.accuracyPct as number,
      score: s.score,
      maxScore: s.maxScore,
      passed: (s.accuracyPct as number) >= 60,
      avgResponseMs: null,
      durationMs: s.durationMs ?? 0,
      timeoutCount: 0,
    }));
}
