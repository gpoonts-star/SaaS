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
import type { StroopMessages } from "@/lib/i18n/stroop-messages";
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
  stroopMessages?: StroopMessages | null;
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
  stroopMessages,
}: StudentAnalyticsChartsProps) {
  const { analytics: a } = bundle;
  const stroop = stroopMessages;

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

  const localeChartData =
    gameSlug === "stroop-flex"
      ? a.localeBreakdown.map((row) => ({
          name: row.label,
          avgAccuracy: row.avgAccuracy,
          passRate: row.passRate,
          attempts: row.attempts,
          vsBest: row.vsBestAccuracy,
        }))
      : [];

  const skillData =
    gameSlug === "stroop-flex" && a.stroopRates && stroop
      ? [
          { name: stroop.congruent, value: a.stroopRates.congruentPct },
          { name: stroop.incongruent, value: a.stroopRates.incongruentPct },
        ]
      : gameSlug === "spatial-rotation" && a.spatialRates
        ? [
            { name: "90°", value: a.spatialRates.rot90 },
            { name: "180°", value: a.spatialRates.rot180 },
            { name: "270°", value: a.spatialRates.rot270 },
          ]
        : [];

  const algoEfficiencyData =
    gameSlug === "algo-bot"
      ? a.algoAttemptTrend.map((p) => ({
          name: p.label,
          efficiency: p.efficiencyPct,
          blocks: p.blocksUsed,
          optimal: p.optimalBlocks,
          runs: p.runAttempts,
        }))
      : [];

  const algoDebugByDay =
    gameSlug === "algo-bot"
      ? a.practiceDayTrend.map((day) => ({
          name: day.label,
          avgRuns: day.avgRunAttempts ?? 0,
          efficiency: day.avgEfficiencyPct ?? 0,
          tries: day.attemptCount,
        }))
      : [];

  const sensorTrendData =
    gameSlug === "sensor-sync"
      ? a.sensorAttemptTrend.map((p) => ({
          name: p.label,
          misconfig: p.misconfigPct,
          routing: p.routingEfficiencyPct,
          sensors: p.sensorsPlaced,
          simRuns: p.simRunAttempts,
        }))
      : [];

  const sensorByDay =
    gameSlug === "sensor-sync"
      ? a.practiceDayTrend.map((day) => ({
          name: day.label,
          misconfig: day.avgMisconfigPct ?? 0,
          routing: day.avgRoutingEfficiencyPct ?? 0,
          tries: day.attemptCount,
        }))
      : [];

  const codeStackTrendData =
    gameSlug === "code-stack"
      ? a.codeStackAttemptTrend.map((p) => ({
          name: p.label,
          memory: p.memoryEfficiencyPct,
          syntax: p.syntaxExceptionPct,
          ops: p.opsUsed,
        }))
      : [];

  const codeStackByDay =
    gameSlug === "code-stack"
      ? a.practiceDayTrend.map((day) => ({
          name: day.label,
          memory: day.avgMemoryEfficiencyPct ?? 0,
          syntax: day.avgSyntaxExceptionPct ?? 0,
          tries: day.attemptCount,
        }))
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
        {(
          gameSlug === "algo-bot" && a.algoRates
            ? [
                { label: "Level tries", value: String(a.totalAttempts) },
                { label: "Practice days", value: String(a.practiceDays) },
                {
                  label: "Avg code efficiency",
                  value: `${a.algoRates.avgEfficiencyPct}%`,
                },
                {
                  label: "Avg runs before pass",
                  value: String(a.algoRates.avgRunAttempts),
                },
              ]
            : gameSlug === "sensor-sync" && a.sensorSyncRates
              ? [
                  { label: "Level tries", value: String(a.totalAttempts) },
                  { label: "Practice days", value: String(a.practiceDays) },
                  {
                    label: "Avg misconfiguration",
                    value: `${a.sensorSyncRates.avgMisconfigPct}%`,
                  },
                  {
                    label: "Avg routing efficiency",
                    value: `${a.sensorSyncRates.avgRoutingEfficiencyPct}%`,
                  },
                ]
              : gameSlug === "code-stack" && a.codeStackRates
                ? [
                    { label: "Level tries", value: String(a.totalAttempts) },
                    { label: "Practice days", value: String(a.practiceDays) },
                    {
                      label: "Memory efficiency",
                      value: `${a.codeStackRates.avgMemoryEfficiencyPct}%`,
                    },
                    {
                      label: "Syntax exception rate",
                      value: `${a.codeStackRates.avgSyntaxExceptionPct}%`,
                    },
                  ]
                : [
                { label: "Level tries", value: String(a.totalAttempts) },
                { label: "Practice days", value: String(a.practiceDays) },
                { label: "Levels passed", value: `${a.levelsPassed}/${a.levelsAttempted}` },
                {
                  label: "Avg tries to pass",
                  value: a.avgAttemptsToPass != null ? String(a.avgAttemptsToPass) : "—",
                },
              ]
        ).map((stat) => (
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

      {gameSlug === "stroop-flex" && localeChartData.length > 0 && stroop && (
        <Card>
          <CardHeader>
            <CardTitle>{stroop.performanceByLanguage}</CardTitle>
            <CardDescription>{stroop.languageComparisonDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={localeChartData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 8 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip />
                  <Legend />
                  <ReferenceLine y={60} stroke={CHART_PASS} strokeDasharray="4 4" />
                  <Bar
                    dataKey="avgAccuracy"
                    name={stroop.avgAccuracy}
                    fill={CHART_PRIMARY}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="passRate"
                    name={stroop.passRate}
                    fill={CHART_SECONDARY}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {a.localeBreakdown.length > 1 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="pb-2 pr-4 font-medium">{stroop.language}</th>
                      <th className="pb-2 pr-4 font-medium">{stroop.tries}</th>
                      <th className="pb-2 pr-4 font-medium">{stroop.avgAccuracy}</th>
                      <th className="pb-2 pr-4 font-medium">{stroop.passRate}</th>
                      <th className="pb-2 font-medium">{stroop.vsBestLanguage}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {a.localeBreakdown.map((row) => (
                      <tr key={row.locale} className="border-b border-border/50">
                        <td className="py-2.5 pr-4 font-medium">{row.label}</td>
                        <td className="py-2.5 pr-4">{row.attempts}</td>
                        <td className="py-2.5 pr-4">{row.avgAccuracy}%</td>
                        <td className="py-2.5 pr-4">{row.passRate}%</td>
                        <td
                          className={cn(
                            "py-2.5 font-medium",
                            row.vsBestAccuracy != null &&
                              row.vsBestAccuracy > 0 &&
                              "text-emerald-600",
                            row.vsBestAccuracy != null &&
                              row.vsBestAccuracy < 0 &&
                              "text-destructive"
                          )}
                        >
                          {row.vsBestAccuracy == null
                            ? "—"
                            : `${row.vsBestAccuracy > 0 ? "+" : ""}${row.vsBestAccuracy}%`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}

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

      {gameSlug === "algo-bot" && algoEfficiencyData.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Code efficiency per try</CardTitle>
              <CardDescription>
                How close block usage is to the optimal program length (higher is better)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={algoEfficiencyData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip
                    formatter={(value, name) => {
                      if (name === "efficiency") return [`${value ?? 0}%`, "Efficiency"];
                      if (name === "blocks") return [value, "Blocks used"];
                      if (name === "optimal") return [value, "Optimal blocks"];
                      return [value, String(name)];
                    }}
                  />
                  <ReferenceLine y={60} stroke={CHART_PASS} strokeDasharray="4 4" />
                  <Line
                    type="monotone"
                    dataKey="efficiency"
                    stroke={CHART_PRIMARY}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Runs per level try</CardTitle>
              <CardDescription>
                Compile/run attempts before submitting — lower usually means faster debugging
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={algoEfficiencyData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip formatter={(value) => [value, "Runs"]} />
                  <Bar dataKey="runs" name="Runs" fill={CHART_SECONDARY} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {gameSlug === "sensor-sync" && sensorTrendData.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Routing efficiency per try</CardTitle>
              <CardDescription>
                How closely the robot path matches the optimal route (higher is better)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={sensorTrendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip formatter={(value) => [`${value ?? 0}%`, "Routing efficiency"]} />
                  <Line
                    type="monotone"
                    dataKey="routing"
                    stroke={CHART_PASS}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Sensor misconfiguration per try</CardTitle>
              <CardDescription>
                Incorrect or misfiring sensor logic (lower is better over time)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sensorTrendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip formatter={(value) => [`${value ?? 0}%`, "Misconfiguration"]} />
                  <Bar dataKey="misconfig" name="Misconfig %" fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {gameSlug === "code-stack" && codeStackTrendData.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Memory management per try</CardTitle>
              <CardDescription>
                How efficiently operations use memory (optimal vs used steps)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={codeStackTrendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip formatter={(value) => [`${value ?? 0}%`, "Memory efficiency"]} />
                  <Line
                    type="monotone"
                    dataKey="memory"
                    stroke={CHART_PASS}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Syntax exceptions per try</CardTitle>
              <CardDescription>
                pop/dequeue on empty or push/enqueue on empty stream (lower is better)
              </CardDescription>
            </CardHeader>
            <CardContent className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={codeStackTrendData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                  <Tooltip formatter={(value) => [`${value ?? 0}%`, "Exception rate"]} />
                  <Bar dataKey="syntax" name="Exceptions" fill={CHART_PRIMARY} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>
      )}

      {gameSlug === "code-stack" && codeStackByDay.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Practice day — memory & syntax</CardTitle>
            <CardDescription>
              Daily trends for memory management efficiency and syntax exception rates
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={codeStackByDay} margin={{ top: 8, right: 48, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="mem" domain={[0, 100]} unit="%" orientation="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="syn" domain={[0, 100]} unit="%" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === "memory") return [`${value ?? 0}%`, "Avg memory efficiency"];
                    if (name === "syntax") return [`${value ?? 0}%`, "Avg syntax exceptions"];
                    return [value, String(name)];
                  }}
                />
                <Legend />
                <Line
                  yAxisId="mem"
                  type="monotone"
                  dataKey="memory"
                  name="Memory efficiency"
                  stroke={CHART_PASS}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="syn"
                  type="monotone"
                  dataKey="syntax"
                  name="Syntax exceptions"
                  stroke={CHART_PRIMARY}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {gameSlug === "sensor-sync" && sensorByDay.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Practice day — sensor logic & routing</CardTitle>
            <CardDescription>
              Calendar practice days: misconfiguration rate vs routing efficiency learning curves
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={sensorByDay} margin={{ top: 8, right: 48, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="route" domain={[0, 100]} unit="%" orientation="left" tick={{ fontSize: 11 }} />
                <YAxis yAxisId="mis" domain={[0, 100]} unit="%" orientation="right" tick={{ fontSize: 11 }} />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === "routing") return [`${value ?? 0}%`, "Avg routing efficiency"];
                    if (name === "misconfig") return [`${value ?? 0}%`, "Avg misconfiguration"];
                    return [value, String(name)];
                  }}
                  labelFormatter={(_, payload) => {
                    const p = payload?.[0]?.payload as { tries?: number } | undefined;
                    return p?.tries
                      ? `${p.tries} level tr${p.tries === 1 ? "y" : "ies"}`
                      : "";
                  }}
                />
                <Legend />
                <Line
                  yAxisId="route"
                  type="monotone"
                  dataKey="routing"
                  name="Routing efficiency"
                  stroke={CHART_PASS}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="mis"
                  type="monotone"
                  dataKey="misconfig"
                  name="Misconfiguration"
                  stroke={CHART_PRIMARY}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {gameSlug === "algo-bot" && algoDebugByDay.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Practice day learning curve</CardTitle>
            <CardDescription>
              Daily average efficiency vs compile/run attempts — scan how optimization and
              debugging improve over calendar practice days
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={algoDebugByDay} margin={{ top: 8, right: 48, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_MUTED} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis
                  yAxisId="eff"
                  domain={[0, 100]}
                  tick={{ fontSize: 11 }}
                  unit="%"
                  orientation="left"
                />
                <YAxis
                  yAxisId="runs"
                  orientation="right"
                  allowDecimals
                  tick={{ fontSize: 11 }}
                />
                <Tooltip
                  formatter={(value, name) => {
                    if (name === "efficiency") return [`${value ?? 0}%`, "Avg efficiency"];
                    if (name === "avgRuns") return [value, "Avg runs"];
                    return [value, String(name)];
                  }}
                  labelFormatter={(_, payload) => {
                    const p = payload?.[0]?.payload as { tries?: number } | undefined;
                    return p?.tries
                      ? `${p.tries} level tr${p.tries === 1 ? "y" : "ies"}`
                      : "";
                  }}
                />
                <Legend />
                <Line
                  yAxisId="eff"
                  type="monotone"
                  dataKey="efficiency"
                  name="Avg efficiency"
                  stroke={CHART_PASS}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  yAxisId="runs"
                  type="monotone"
                  dataKey="avgRuns"
                  name="Avg runs"
                  stroke={CHART_PRIMARY}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {skillData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>
              {gameSlug === "stroop-flex"
                ? (stroop?.stroopBreakdown ?? "Stroop breakdown")
                : "Rotation accuracy"}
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
