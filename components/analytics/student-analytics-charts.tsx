"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { GameAnalyticsPayload, StudentAnalyticsBundle } from "@/app/actions/game-analytics";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TrendingDown, TrendingUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const CHART_PRIMARY = "hsl(0 72% 51%)";
const CHART_SECONDARY = "hsl(240 3.8% 46.1%)";
const CHART_MUTED = "hsl(240 4.8% 85%)";
const CHART_PASS = "hsl(142 76% 36%)";

type StudentAnalyticsChartsProps = {
  bundle: StudentAnalyticsBundle;
  levelTitles: GameAnalyticsPayload["levelTitles"];
  gameSlug: string;
};

function TrendBadge({ value }: { value: number | null }) {
  if (value == null) return null;
  if (value > 0) {
    return (
      <Badge className="gap-1 bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
        <TrendingUp className="h-3 w-3" />+{value}%
      </Badge>
    );
  }
  if (value < 0) {
    return (
      <Badge variant="destructive" className="gap-1 bg-destructive/15 text-destructive">
        <TrendingDown className="h-3 w-3" />
        {value}%
      </Badge>
    );
  }
  return (
    <Badge variant="secondary" className="gap-1">
      <Minus className="h-3 w-3" />
      0%
    </Badge>
  );
}

export function StudentAnalyticsCharts({
  bundle,
  levelTitles,
  gameSlug,
}: StudentAnalyticsChartsProps) {
  const { analytics: a } = bundle;

  const levelChartData = a.levelBreakdown.map((row) => ({
    name: levelTitles[row.level] ?? `Lv ${row.level}`,
    level: row.level,
    first: row.firstAccuracy,
    last: row.lastAccuracy,
    gain: row.accuracyGain,
    attempts: row.attempts,
    attemptsToPass: row.attemptsToPass,
  }));

  const attemptChartData = a.attemptTrend.map((p) => ({
    name: p.label,
    accuracy: p.accuracy,
    level: p.level,
    passed: p.passed,
  }));

  const practiceDayChartData = a.practiceDayTrend.map((p) => ({
    name: p.label,
    accuracy: p.accuracy,
    avgAccuracy: p.avgAccuracy,
    attemptCount: p.attemptCount,
  }));

  const deltaChartData = a.dayDeltas.map((p) => ({
    name: p.label,
    accuracyDelta: p.accuracyDelta,
  }));

  const skillData =
    gameSlug === "stroop-flex" && a.stroopRates
      ? [
          { name: "Congruent", value: a.stroopRates.congruentPct },
          { name: "Incongruent", value: a.stroopRates.incongruentPct },
        ]
      : gameSlug === "spatial-rotation" && a.spatialRates
        ? [
            { name: "90°", value: a.spatialRates.rot90 },
            { name: "180°", value: a.spatialRates.rot180 },
            { name: "270°", value: a.spatialRates.rot270 },
          ]
        : [];

  if (a.totalAttempts === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          No level tries recorded for this game yet. The student must finish at least one
          level (pass or fail) while logged in.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {a.usedSessionFallback && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
          Showing plays from saved game records. Detailed history (Stroop/rotation breakdown)
          appears for new attempts after migration 011 is applied.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Level tries", value: String(a.totalAttempts) },
          { label: "Practice days", value: String(a.practiceDays) },
          { label: "Levels passed", value: `${a.levelsPassed}/${a.levelsAttempted}` },
          {
            label: "Avg tries to pass",
            value: a.avgAttemptsToPass != null ? String(a.avgAttemptsToPass) : "—",
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="pb-2">
              <CardDescription>{stat.label}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
          <div>
            <CardTitle>Improvement overview</CardTitle>
            <CardDescription>
              Each level try is one attempt; practice days group tries by calendar date
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <TrendBadge value={a.overallDayGain} />
            <Badge variant="outline">{a.improvementRatePct}% levels improved</Badge>
            <Badge variant="secondary">{a.avgAccuracy}% avg accuracy</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3 text-sm">
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-muted-foreground">First practice day (best)</p>
            <p className="text-xl font-semibold">
              {a.firstDayAccuracy != null ? `${a.firstDayAccuracy}%` : "—"}
            </p>
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-muted-foreground">Latest practice day (best)</p>
            <p className="text-xl font-semibold">
              {a.latestDayAccuracy != null ? `${a.latestDayAccuracy}%` : "—"}
            </p>
          </div>
          <div className="rounded-lg border bg-muted/30 p-3">
            <p className="text-muted-foreground">Level tries / practice days</p>
            <p className="text-xl font-semibold">
              {a.totalAttempts} / {a.practiceDays}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {a.totalAttempts > a.practiceDays
                ? "Multiple tries per day"
                : "One try per day so far"}
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Accuracy per level try</CardTitle>
            <CardDescription>
              Each point is one finished level (retries count separately). Green = passed
              (60%+).
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={attemptChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: "1px solid hsl(var(--border))" }}
                  formatter={(value) => [`${value ?? 0}%`, "Accuracy"]}
                />
                <ReferenceLine y={60} stroke={CHART_PASS} strokeDasharray="4 4" label="Pass" />
                <Line
                  type="monotone"
                  dataKey="accuracy"
                  stroke={CHART_PRIMARY}
                  strokeWidth={2}
                  dot={(props) => {
                    const { cx, cy, payload } = props;
                    const passed = payload?.passed;
                    return (
                      <circle
                        cx={cx}
                        cy={cy}
                        r={passed ? 5 : 3}
                        fill={passed ? CHART_PASS : CHART_PRIMARY}
                        stroke="#fff"
                        strokeWidth={1}
                      />
                    );
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Progress by practice day</CardTitle>
            <CardDescription>
              One point per calendar day (best accuracy that day). Tooltip shows try count.
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            {practiceDayChartData.length === 0 ? (
              <p className="flex h-full items-center justify-center text-sm text-muted-foreground">
                Not enough data yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={practiceDayChartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={CHART_PRIMARY} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={CHART_PRIMARY} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "accuracy") return [`${value ?? 0}%`, "Best that day"];
                      return [value, name];
                    }}
                    labelFormatter={(_, payload) => {
                      const p = payload?.[0]?.payload as
                        | { attemptCount?: number }
                        | undefined;
                      return p?.attemptCount
                        ? `${p.attemptCount} level tr${p.attemptCount === 1 ? "y" : "ies"}`
                        : "";
                    }}
                  />
                  <ReferenceLine y={60} stroke={CHART_PASS} strokeDasharray="4 4" />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    stroke={CHART_PRIMARY}
                    fill="url(#accGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Per-level improvement</CardTitle>
          <CardDescription>
            First attempt vs best/pass accuracy — students can retry until they pass
          </CardDescription>
        </CardHeader>
        <CardContent className="h-[320px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={levelChartData} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
              <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={56} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
              <Tooltip />
              <Legend />
              <ReferenceLine y={60} stroke={CHART_PASS} strokeDasharray="4 4" />
              <Bar dataKey="first" name="First try" fill={CHART_SECONDARY} radius={[4, 4, 0, 0]} />
              <Bar dataKey="last" name="Best / pass" fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {deltaChartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Day-to-day change</CardTitle>
            <CardDescription>
              Change in best daily accuracy between consecutive practice days
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deltaChartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} unit="%" />
                <Tooltip
                  formatter={(value) => {
                    const n = Number(value ?? 0);
                    return [`${n > 0 ? "+" : ""}${n}%`, "Δ Accuracy"];
                  }}
                />
                <ReferenceLine y={0} stroke={CHART_SECONDARY} />
                <Bar dataKey="accuracyDelta" name="Δ Accuracy" radius={[4, 4, 0, 0]}>
                  {deltaChartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={entry.accuracyDelta >= 0 ? CHART_PASS : "hsl(0 84% 60%)"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {skillData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {gameSlug === "stroop-flex" ? "Stroop breakdown" : "Rotation accuracy"}
            </CardTitle>
            <CardDescription>Aggregated across all attempts</CardDescription>
          </CardHeader>
          <CardContent className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillData} layout="vertical" margin={{ top: 8, right: 24, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} horizontal={false} />
                <XAxis type="number" domain={[0, 100]} unit="%" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value ?? 0}%`, "Accuracy"]} />
                <Bar dataKey="value" fill={CHART_PRIMARY} radius={[0, 4, 4, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {a.levelBreakdown.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Level retry detail</CardTitle>
            <CardDescription>How many tries before passing each level</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="pb-2 pr-4 font-medium">Level</th>
                  <th className="pb-2 pr-4 font-medium">Tries</th>
                  <th className="pb-2 pr-4 font-medium">To pass</th>
                  <th className="pb-2 pr-4 font-medium">First</th>
                  <th className="pb-2 pr-4 font-medium">Best</th>
                  <th className="pb-2 font-medium">Gain</th>
                </tr>
              </thead>
              <tbody>
                {a.levelBreakdown.map((row) => (
                  <tr key={row.level} className="border-b border-border/50">
                    <td className="py-2.5 pr-4 font-medium">
                      {levelTitles[row.level] ?? `Level ${row.level}`}
                    </td>
                    <td className="py-2.5 pr-4">{row.attempts}</td>
                    <td className="py-2.5 pr-4">
                      {row.attemptsToPass ?? "—"}
                    </td>
                    <td className="py-2.5 pr-4">{row.firstAccuracy}%</td>
                    <td className="py-2.5 pr-4">{row.lastAccuracy}%</td>
                    <td
                      className={cn(
                        "py-2.5 font-medium",
                        row.accuracyGain > 0 && "text-emerald-600",
                        row.accuracyGain < 0 && "text-destructive"
                      )}
                    >
                      {row.accuracyGain > 0 ? "+" : ""}
                      {row.accuracyGain}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
