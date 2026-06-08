import type { AppLocale } from "@/lib/i18n/locale";
import type { StudentGameAnalytics } from "@/lib/games/analytics";
import { mistralChatComplete } from "@/lib/ai/mistral";

const LOCALE_INSTRUCTION: Record<AppLocale, string> = {
  en: "Write in English.",
  fr: "Écris en français.",
  ar: "اكتب بالعربية.",
};

export function buildAnalyticsSummaryForAi(
  studentName: string,
  gameSlug: string,
  gameTitle: string,
  analytics: StudentGameAnalytics
): Record<string, unknown> {
  const base = {
    studentName,
    gameTitle,
    gameSlug,
    totalAttempts: analytics.totalAttempts,
    practiceDays: analytics.practiceDays,
    levelsAttempted: analytics.levelsAttempted,
    levelsPassed: analytics.levelsPassed,
    avgAccuracyPct: analytics.avgAccuracy,
    improvementRatePct: analytics.improvementRatePct,
    overallDayGainPct: analytics.overallDayGain,
    firstPracticeDayAccuracyPct: analytics.firstDayAccuracy,
    latestPracticeDayAccuracyPct: analytics.latestDayAccuracy,
    avgAttemptsToPassPerLevel: analytics.avgAttemptsToPass,
    usedSessionFallback: analytics.usedSessionFallback,
    levelBreakdown: analytics.levelBreakdown.map((row) => ({
      level: row.level,
      attempts: row.attempts,
      firstAccuracyPct: row.firstAccuracy,
      lastAccuracyPct: row.lastAccuracy,
      accuracyGainPct: row.accuracyGain,
      improved: row.improved,
      attemptsToPass: row.attemptsToPass,
    })),
    practiceDaysSummary: analytics.practiceDayTrend.map((d) => ({
      day: d.label,
      accuracyPct: d.accuracy,
      attempts: d.attemptCount,
      levelsTouched: d.levelsTouched,
    })),
  };

  if (gameSlug === "stroop-flex") {
    return {
      ...base,
      stroopCongruentAccuracyPct: analytics.stroopRates?.congruentPct ?? null,
      stroopIncongruentAccuracyPct: analytics.stroopRates?.incongruentPct ?? null,
      performanceByLanguage: analytics.localeBreakdown.map((l) => ({
        language: l.label,
        avgAccuracyPct: l.avgAccuracy,
        passRatePct: l.passRate,
        attempts: l.attempts,
        vsBestLanguagePct: l.vsBestAccuracy,
      })),
    };
  }

  if (gameSlug === "spatial-rotation") {
    return {
      ...base,
      rotationAccuracyPct: analytics.spatialRates ?? null,
    };
  }

  if (gameSlug === "algo-bot") {
    return {
      ...base,
      algoAvgEfficiencyPct: analytics.algoRates?.avgEfficiencyPct ?? null,
      algoAvgBlocksUsed: analytics.algoRates?.avgBlocksUsed ?? null,
      algoAvgOptimalBlocks: analytics.algoRates?.avgOptimalBlocks ?? null,
      algoAvgRunAttempts: analytics.algoRates?.avgRunAttempts ?? null,
      algoLatestEfficiencyPct: analytics.algoRates?.latestEfficiencyPct ?? null,
    };
  }

  if (gameSlug === "sensor-sync") {
    return {
      ...base,
      sensorAvgMisconfigPct: analytics.sensorSyncRates?.avgMisconfigPct ?? null,
      sensorAvgRoutingEfficiencyPct:
        analytics.sensorSyncRates?.avgRoutingEfficiencyPct ?? null,
      sensorAvgSensorsPlaced: analytics.sensorSyncRates?.avgSensorsPlaced ?? null,
      sensorAvgSimRunAttempts: analytics.sensorSyncRates?.avgSimRunAttempts ?? null,
    };
  }

  if (gameSlug === "code-stack") {
    return {
      ...base,
      codeAvgMemoryEfficiencyPct: analytics.codeStackRates?.avgMemoryEfficiencyPct ?? null,
      codeAvgSyntaxExceptionPct: analytics.codeStackRates?.avgSyntaxExceptionPct ?? null,
      codeAvgOpsUsed: analytics.codeStackRates?.avgOpsUsed ?? null,
      codeAvgOptimalOps: analytics.codeStackRates?.avgOptimalOps ?? null,
      codeAvgRunAttempts: analytics.codeStackRates?.avgRunAttempts ?? null,
    };
  }

  return base;
}

export async function generateAnalyticsNarrative(
  apiKey: string,
  summary: Record<string, unknown>,
  viewerLocale: AppLocale
): Promise<string> {
  const lang = LOCALE_INSTRUCTION[viewerLocale] ?? LOCALE_INSTRUCTION.en;

  const system = [
    "You help teachers understand student mind-game analytics without reading charts.",
    lang,
    "Write exactly 5 or 6 short lines (one line each).",
    "Line 1: one-sentence overview of effort and progress.",
    "Lines 2-3: clear strengths (use plain language, no jargon).",
    "Lines 4-5: clear weaknesses or risks (supportive tone).",
    "Line 6 (optional): one practical tip for the teacher or student.",
    "Do not invent numbers — only use values from the JSON.",
    "Do not use markdown bullets or headings. Plain text, newline between lines.",
  ].join("\n");

  const content = await mistralChatComplete({
    apiKey,
    model: "mistral-small-latest",
    messages: [
      { role: "system", content: system },
      {
        role: "user",
        content: `Student analytics JSON:\n${JSON.stringify(summary, null, 2)}`,
      },
    ],
    temperature: 0.35,
    maxTokens: 400,
    jsonMode: false,
  });

  const lines = content
    .split(/\n+/)
    .map((l) => l.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter(Boolean)
    .slice(0, 6);

  return lines.join("\n");
}
