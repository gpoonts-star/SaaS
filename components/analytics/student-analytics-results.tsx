"use client";

import type { GameAnalyticsPayload, StudentAnalyticsBundle } from "@/app/actions/game-analytics";
import type { StroopMessages } from "@/lib/i18n/stroop-messages";
import { StudentAnalyticsNarrative } from "@/components/analytics/student-analytics-narrative";
import { StudentAnalyticsCharts } from "@/components/analytics/student-analytics-charts";

type StudentAnalyticsResultsProps = {
  bundle: StudentAnalyticsBundle;
  levelTitles: GameAnalyticsPayload["levelTitles"];
  gameSlug: string;
  stroopMessages?: StroopMessages | null;
};

/** AI narrative first, then charts — same page, one student. */
export function StudentAnalyticsResults({
  bundle,
  levelTitles,
  gameSlug,
  stroopMessages,
}: StudentAnalyticsResultsProps) {
  return (
    <div className="space-y-6">
      <StudentAnalyticsNarrative
        studentName={bundle.studentName}
        narrative={bundle.aiNarrative}
      />
      <StudentAnalyticsCharts
        bundle={bundle}
        levelTitles={levelTitles}
        gameSlug={gameSlug}
        stroopMessages={stroopMessages}
      />
    </div>
  );
}
