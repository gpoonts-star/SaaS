/** Pure analytics transforms for attempt history + game sessions. */

import {
  DEFAULT_LOCALE,
  LOCALE_LABELS,
  normalizeLocale,
  type AppLocale,
} from "@/lib/i18n/locale";

export type NormalizedAttempt = {
  id: string;
  sessionId: string;
  playedAt: string;
  locale: AppLocale;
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
  blocksUsed?: number;
  optimalBlocks?: number;
  blocksExpanded?: number;
  runAttempts?: number;
  efficiencyPct?: number;
  stepsExecuted?: number;
  sensorsPlaced?: number;
  optimalSensors?: number;
  misconfigPct?: number;
  routingEfficiencyPct?: number;
  simRunAttempts?: number;
  opsUsed?: number;
  optimalOps?: number;
  memoryEfficiencyPct?: number;
  syntaxExceptionPct?: number;
  exceptionsCount?: number;
};

export type LocalePerformanceRow = {
  locale: AppLocale;
  label: string;
  attempts: number;
  avgAccuracy: number;
  passRate: number;
  avgResponseMs: number | null;
  congruentPct: number | null;
  incongruentPct: number | null;
  /** Difference vs student's best language (avg accuracy). */
  vsBestAccuracy: number | null;
};

export type NormalizedSession = {
  id: string;
  endedAt: string;
  startedAt: string;
  locale: AppLocale | null;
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

export type AlgoAttemptTrendPoint = {
  index: number;
  label: string;
  efficiencyPct: number;
  runAttempts: number;
  blocksUsed: number;
  optimalBlocks: number;
  passed: boolean;
};

export type SensorAttemptTrendPoint = {
  index: number;
  label: string;
  misconfigPct: number;
  routingEfficiencyPct: number;
  sensorsPlaced: number;
  optimalSensors: number;
  simRunAttempts: number;
  passed: boolean;
};

export type CodeStackAttemptTrendPoint = {
  index: number;
  label: string;
  memoryEfficiencyPct: number;
  syntaxExceptionPct: number;
  opsUsed: number;
  optimalOps: number;
  runAttempts: number;
  passed: boolean;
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
  /** Algo-Bot: mean compile/run attempts that day (debugging pressure). */
  avgRunAttempts: number | null;
  /** Algo-Bot: mean code efficiency % that day. */
  avgEfficiencyPct: number | null;
  /** Sensor Sync: mean misconfiguration % that day. */
  avgMisconfigPct: number | null;
  /** Sensor Sync: mean routing efficiency % that day. */
  avgRoutingEfficiencyPct: number | null;
  /** Code Stack: mean memory efficiency % that day. */
  avgMemoryEfficiencyPct: number | null;
  /** Code Stack: mean syntax exception % that day. */
  avgSyntaxExceptionPct: number | null;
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
  algoRates: {
    avgEfficiencyPct: number;
    avgBlocksUsed: number;
    avgOptimalBlocks: number;
    avgRunAttempts: number;
    latestEfficiencyPct: number | null;
  } | null;
  algoAttemptTrend: AlgoAttemptTrendPoint[];
  sensorSyncRates: {
    avgMisconfigPct: number;
    avgRoutingEfficiencyPct: number;
    avgSensorsPlaced: number;
    avgOptimalSensors: number;
    avgSimRunAttempts: number;
    latestRoutingEfficiencyPct: number | null;
  } | null;
  sensorAttemptTrend: SensorAttemptTrendPoint[];
  codeStackRates: {
    avgMemoryEfficiencyPct: number;
    avgSyntaxExceptionPct: number;
    avgOpsUsed: number;
    avgOptimalOps: number;
    avgRunAttempts: number;
    latestMemoryEfficiencyPct: number | null;
  } | null;
  codeStackAttemptTrend: CodeStackAttemptTrendPoint[];
  localeBreakdown: LocalePerformanceRow[];
  /** True when rows were rebuilt from game_sessions (history table empty). */
  usedSessionFallback: boolean;
};

export function buildLocalePerformanceComparison(
  attempts: NormalizedAttempt[]
): LocalePerformanceRow[] {
  const byLocale = new Map<AppLocale, NormalizedAttempt[]>();
  for (const a of attempts) {
    const loc = normalizeLocale(a.locale);
    const list = byLocale.get(loc) ?? [];
    list.push(a);
    byLocale.set(loc, list);
  }

  const rows: LocalePerformanceRow[] = [];
  for (const [locale, list] of byLocale.entries()) {
    const passed = list.filter((x) => x.passed).length;
    const avgAccuracy = Math.round(
      list.reduce((s, x) => s + x.accuracyPct, 0) / list.length
    );
    const withMs = list.filter((x) => x.avgResponseMs != null);
    const avgResponseMs =
      withMs.length > 0
        ? Math.round(
            withMs.reduce((s, x) => s + (x.avgResponseMs as number), 0) / withMs.length
          )
        : null;

    let congruentC = 0;
    let congruentT = 0;
    let incongruentC = 0;
    let incongruentT = 0;
    for (const a of list) {
      if (a.congruentTotal != null && a.congruentTotal > 0) {
        congruentC += a.congruentCorrect ?? 0;
        congruentT += a.congruentTotal;
        incongruentC += a.incongruentCorrect ?? 0;
        incongruentT += a.incongruentTotal ?? 0;
      }
    }

    rows.push({
      locale,
      label: LOCALE_LABELS[locale],
      attempts: list.length,
      avgAccuracy,
      passRate: Math.round((passed / list.length) * 100),
      avgResponseMs,
      congruentPct: congruentT > 0 ? pct(congruentC, congruentT) : null,
      incongruentPct: incongruentT > 0 ? pct(incongruentC, incongruentT) : null,
      vsBestAccuracy: null,
    });
  }

  if (rows.length === 0) return [];

  const bestAccuracy = Math.max(...rows.map((r) => r.avgAccuracy));
  for (const row of rows) {
    row.vsBestAccuracy =
      rows.length > 1 ? row.avgAccuracy - bestAccuracy : null;
  }

  return rows.sort((a, b) => b.attempts - a.attempts);
}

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
      const withRuns = list.filter((x) => x.runAttempts != null);
      const avgRunAttempts =
        withRuns.length > 0
          ? Math.round(
              (withRuns.reduce((s, x) => s + (x.runAttempts ?? 1), 0) / withRuns.length) *
                10
            ) / 10
          : null;
      const withEff = list.filter((x) => x.efficiencyPct != null);
      const avgEfficiencyPct =
        withEff.length > 0
          ? Math.round(
              withEff.reduce((s, x) => s + (x.efficiencyPct ?? 0), 0) / withEff.length
            )
          : null;
      const withMis = list.filter((x) => x.misconfigPct != null);
      const avgMisconfigPct =
        withMis.length > 0
          ? Math.round(
              withMis.reduce((s, x) => s + (x.misconfigPct ?? 0), 0) / withMis.length
            )
          : null;
      const withRoute = list.filter((x) => x.routingEfficiencyPct != null);
      const avgRoutingEfficiencyPct =
        withRoute.length > 0
          ? Math.round(
              withRoute.reduce((s, x) => s + (x.routingEfficiencyPct ?? 0), 0) /
                withRoute.length
            )
          : null;
      const withMem = list.filter((x) => x.memoryEfficiencyPct != null);
      const avgMemoryEfficiencyPct =
        withMem.length > 0
          ? Math.round(
              withMem.reduce((s, x) => s + (x.memoryEfficiencyPct ?? 0), 0) / withMem.length
            )
          : null;
      const withSyntax = list.filter((x) => x.syntaxExceptionPct != null);
      const avgSyntaxExceptionPct =
        withSyntax.length > 0
          ? Math.round(
              withSyntax.reduce((s, x) => s + (x.syntaxExceptionPct ?? 0), 0) /
                withSyntax.length
            )
          : null;
      return {
        index: i + 1,
        label: formatShortDate(list[0].playedAt),
        dateKey: key,
        accuracy: best,
        avgAccuracy: avg,
        attemptCount: list.length,
        levelsTouched: levels.size,
        avgRunAttempts,
        avgEfficiencyPct,
        avgMisconfigPct,
        avgRoutingEfficiencyPct,
        avgMemoryEfficiencyPct,
        avgSyntaxExceptionPct,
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

  const algoAttemptTrend: AlgoAttemptTrendPoint[] = sortedAttempts
    .filter((a) => a.blocksUsed != null && a.efficiencyPct != null)
    .map((a, i) => ({
      index: i + 1,
      label: `Try ${i + 1}`,
      efficiencyPct: a.efficiencyPct ?? 0,
      runAttempts: a.runAttempts ?? 1,
      blocksUsed: a.blocksUsed ?? 0,
      optimalBlocks: a.optimalBlocks ?? 0,
      passed: a.passed,
    }));

  const sensorAttemptTrend: SensorAttemptTrendPoint[] = sortedAttempts
    .filter((a) => a.misconfigPct != null && a.routingEfficiencyPct != null)
    .map((a, i) => ({
      index: i + 1,
      label: `Try ${i + 1}`,
      misconfigPct: a.misconfigPct ?? 0,
      routingEfficiencyPct: a.routingEfficiencyPct ?? 0,
      sensorsPlaced: a.sensorsPlaced ?? 0,
      optimalSensors: a.optimalSensors ?? 0,
      simRunAttempts: a.simRunAttempts ?? 1,
      passed: a.passed,
    }));

  const codeStackAttemptTrend: CodeStackAttemptTrendPoint[] = sortedAttempts
    .filter(
      (a) =>
        a.opsUsed != null &&
        a.memoryEfficiencyPct != null &&
        a.syntaxExceptionPct != null
    )
    .map((a, i) => ({
      index: i + 1,
      label: `Try ${i + 1}`,
      memoryEfficiencyPct: a.memoryEfficiencyPct ?? 0,
      syntaxExceptionPct: a.syntaxExceptionPct ?? 0,
      opsUsed: a.opsUsed ?? 0,
      optimalOps: a.optimalOps ?? 0,
      runAttempts: a.runAttempts ?? 1,
      passed: a.passed,
    }));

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
  let algoEffSum = 0;
  let algoEffCount = 0;
  let algoBlocksSum = 0;
  let algoOptimalSum = 0;
  let algoRunSum = 0;
  let algoCount = 0;
  let sensorMisSum = 0;
  let sensorRouteSum = 0;
  let sensorPlacedSum = 0;
  let sensorOptimalSum = 0;
  let sensorSimSum = 0;
  let sensorCount = 0;
  let codeMemSum = 0;
  let codeSyntaxSum = 0;
  let codeOpsSum = 0;
  let codeOptimalSum = 0;
  let codeRunSum = 0;
  let codeCount = 0;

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
    if (a.blocksUsed != null && a.optimalBlocks != null) {
      algoCount += 1;
      algoBlocksSum += a.blocksUsed;
      algoOptimalSum += a.optimalBlocks;
      algoRunSum += a.runAttempts ?? 1;
      if (a.efficiencyPct != null) {
        algoEffSum += a.efficiencyPct;
        algoEffCount += 1;
      }
    }
    if (a.misconfigPct != null && a.routingEfficiencyPct != null) {
      sensorCount += 1;
      sensorMisSum += a.misconfigPct;
      sensorRouteSum += a.routingEfficiencyPct;
      sensorPlacedSum += a.sensorsPlaced ?? 0;
      sensorOptimalSum += a.optimalSensors ?? 0;
      sensorSimSum += a.simRunAttempts ?? 1;
    }
    if (
      a.opsUsed != null &&
      a.memoryEfficiencyPct != null &&
      a.syntaxExceptionPct != null
    ) {
      codeCount += 1;
      codeMemSum += a.memoryEfficiencyPct;
      codeSyntaxSum += a.syntaxExceptionPct;
      codeOpsSum += a.opsUsed;
      codeOptimalSum += a.optimalOps ?? 0;
      codeRunSum += a.runAttempts ?? 1;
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

  const localeBreakdown = buildLocalePerformanceComparison(sortedAttempts);

  const algoRates =
    algoCount > 0
      ? {
          avgEfficiencyPct:
            algoEffCount > 0 ? Math.round(algoEffSum / algoEffCount) : 0,
          avgBlocksUsed: Math.round(algoBlocksSum / algoCount),
          avgOptimalBlocks: Math.round(algoOptimalSum / algoCount),
          avgRunAttempts: Math.round((algoRunSum / algoCount) * 10) / 10,
          latestEfficiencyPct:
            algoEffCount > 0
              ? sortedAttempts.filter((x) => x.efficiencyPct != null).at(-1)
                  ?.efficiencyPct ?? null
              : null,
        }
      : null;

  const sensorSyncRates =
    sensorCount > 0
      ? {
          avgMisconfigPct: Math.round(sensorMisSum / sensorCount),
          avgRoutingEfficiencyPct: Math.round(sensorRouteSum / sensorCount),
          avgSensorsPlaced: Math.round(sensorPlacedSum / sensorCount),
          avgOptimalSensors: Math.round(sensorOptimalSum / sensorCount),
          avgSimRunAttempts: Math.round((sensorSimSum / sensorCount) * 10) / 10,
          latestRoutingEfficiencyPct:
            sortedAttempts.filter((x) => x.routingEfficiencyPct != null).at(-1)
              ?.routingEfficiencyPct ?? null,
        }
      : null;

  const codeStackRates =
    codeCount > 0
      ? {
          avgMemoryEfficiencyPct: Math.round(codeMemSum / codeCount),
          avgSyntaxExceptionPct: Math.round(codeSyntaxSum / codeCount),
          avgOpsUsed: Math.round(codeOpsSum / codeCount),
          avgOptimalOps: Math.round(codeOptimalSum / codeCount),
          avgRunAttempts: Math.round((codeRunSum / codeCount) * 10) / 10,
          latestMemoryEfficiencyPct:
            sortedAttempts.filter((x) => x.memoryEfficiencyPct != null).at(-1)
              ?.memoryEfficiencyPct ?? null,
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
    algoRates,
    algoAttemptTrend,
    sensorSyncRates,
    sensorAttemptTrend,
    codeStackRates,
    codeStackAttemptTrend,
    localeBreakdown,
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
      locale: normalizeLocale(s.locale ?? DEFAULT_LOCALE),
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
