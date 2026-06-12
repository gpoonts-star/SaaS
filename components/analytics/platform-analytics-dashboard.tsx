"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PlatformAnalyticsPayload } from "@/app/actions/dw-analytics";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Activity,
  Building2,
  Gamepad2,
  GraduationCap,
  Layers,
  Target,
  Timer,
  Trophy,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const CHART_PRIMARY = "hsl(0 72% 51%)";
const CHART_PASS = "hsl(142 76% 36%)";
const GAME_COLORS = [
  "hsl(0 72% 51%)",
  "hsl(221 83% 53%)",
  "hsl(142 76% 36%)",
  "hsl(38 92% 50%)",
  "hsl(262 83% 58%)",
];

type PlatformAnalyticsDashboardProps = {
  data: PlatformAnalyticsPayload;
};

function KpiCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint?: string;
  icon: typeof Activity;
}) {
  return (
    <Card className="border-border/60 bg-card/50">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {label}
        </CardTitle>
        <Icon className="h-4 w-4 text-primary" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold tracking-tight">{value}</p>
        {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
      </CardContent>
    </Card>
  );
}

export function PlatformAnalyticsDashboard({ data }: PlatformAnalyticsDashboardProps) {
  const t = usePlatformMessages().platformAnalytics;
  const { kpis, bySchool, byGame, byLevel, dailyTrend, topStudents, lastEtlRun, appliedFilters } =
    data;

  const groupBy = appliedFilters.groupBy ?? "day";
  const passRate =
    kpis.session_count > 0
      ? Math.round((kpis.passed_count / kpis.session_count) * 100)
      : 0;

  const trendChart = dailyTrend
    .filter((d) => d.sessions > 0)
    .map((d) => ({
      label: d.trend_label ?? d.full_date.slice(5),
      sessions: d.sessions,
      xp: d.total_xp ?? 0,
      students: d.active_students,
      accuracy: d.avg_accuracy_pct ?? 0,
    }));

  const gameChart = byGame
    .filter((g) => g.sessions > 0)
    .map((g) => ({
      name: g.title.length > 14 ? g.slug : g.title,
      sessions: g.sessions,
      passRate: g.pass_rate_pct ?? 0,
    }));

  const etlLabel = lastEtlRun?.finished_at
    ? new Date(lastEtlRun.finished_at).toLocaleString()
    : null;

  const trendTitle =
    groupBy === "week"
      ? t.weeklyTrend
      : groupBy === "month"
        ? t.monthlyTrend
        : t.dailyTrend;

  const showLevelBreakdown =
    byLevel.length > 0 &&
    (appliedFilters.gameKey != null || appliedFilters.levelKey != null);

  return (
    <div className="space-y-8">
      {etlLabel && (
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="border-primary/30 text-primary">
            {t.dwSynced} {etlLabel}
          </Badge>
          {lastEtlRun && (
            <Badge variant="secondary">
              {lastEtlRun.rows_facts} {t.factRows}
            </Badge>
          )}
        </div>
      )}

      {kpis.session_count === 0 ? (
        <Card className="border-dashed">
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            {t.noDataForSlice}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
            <KpiCard
              label={t.schools}
              value={String(kpis.school_count)}
              hint={t.inSlice}
              icon={Building2}
            />
            <KpiCard
              label={t.students}
              value={String(kpis.student_count)}
              hint={t.inSlice}
              icon={GraduationCap}
            />
            <KpiCard
              label={t.sessions}
              value={kpis.session_count.toLocaleString()}
              icon={Gamepad2}
            />
            <KpiCard
              label={t.avgAccuracy}
              value={
                kpis.avg_accuracy_pct != null ? `${kpis.avg_accuracy_pct}%` : "—"
              }
              hint={`${passRate}% ${t.passRate}`}
              icon={Target}
            />
            <KpiCard
              label={t.totalXp}
              value={kpis.total_xp_earned.toLocaleString()}
              icon={Zap}
            />
            <KpiCard
              label={t.avgDuration}
              value={
                kpis.avg_duration_sec != null
                  ? `${kpis.avg_duration_sec}s`
                  : "—"
              }
              icon={Timer}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Activity className="h-4 w-4 text-primary" />
                  {trendTitle}
                </CardTitle>
                <CardDescription>
                  {groupBy === "day"
                    ? t.dailyTrendDesc
                    : groupBy === "week"
                      ? t.weeklyTrendDesc
                      : t.monthlyTrendDesc}
                </CardDescription>
              </CardHeader>
              <CardContent className="h-[280px]">
                {trendChart.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t.noTrendData}</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trendChart} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip
                        contentStyle={{
                          borderRadius: 8,
                          border: "1px solid hsl(var(--border))",
                        }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="sessions"
                        name={t.sessions}
                        stroke={CHART_PRIMARY}
                        strokeWidth={2}
                        dot={{ r: 3 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="xp"
                        name="XP"
                        stroke={CHART_PASS}
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Gamepad2 className="h-4 w-4 text-primary" />
                  {t.byGame}
                </CardTitle>
                <CardDescription>{t.byGameDesc}</CardDescription>
              </CardHeader>
              <CardContent className="h-[280px]">
                {gameChart.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t.noGameData}</p>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={gameChart} margin={{ top: 8, right: 8, left: 0, bottom: 24 }}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border/60" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="sessions" name={t.sessions} radius={[4, 4, 0, 0]}>
                        {gameChart.map((_, i) => (
                          <Cell key={i} fill={GAME_COLORS[i % GAME_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>
          </div>

          {showLevelBreakdown && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Layers className="h-4 w-4 text-primary" />
                  {t.byLevel}
                </CardTitle>
                <CardDescription>{t.byLevelDesc}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto rounded-lg border">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b bg-muted/30 text-left text-muted-foreground">
                        <th className="px-3 py-2 font-medium">{t.level}</th>
                        <th className="px-3 py-2 font-medium">{t.sessions}</th>
                        <th className="px-3 py-2 font-medium">{t.accuracy}</th>
                        <th className="px-3 py-2 font-medium">{t.passRate}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {byLevel.map((row) => (
                        <tr key={row.sort_order} className="border-b last:border-0">
                          <td className="px-3 py-2.5 font-medium">{row.level_title}</td>
                          <td className="px-3 py-2.5">{row.sessions}</td>
                          <td className="px-3 py-2.5">
                            {row.avg_accuracy_pct != null ? `${row.avg_accuracy_pct}%` : "—"}
                          </td>
                          <td className="px-3 py-2.5">
                            {row.pass_rate_pct != null ? `${row.pass_rate_pct}%` : "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Building2 className="h-4 w-4 text-primary" />
                  {t.bySchool}
                </CardTitle>
                <CardDescription>{t.bySchoolDesc}</CardDescription>
              </CardHeader>
              <CardContent>
                {bySchool.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t.noSchoolData}</p>
                ) : (
                  <div className="overflow-x-auto rounded-lg border">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/30 text-left text-muted-foreground">
                          <th className="px-3 py-2 font-medium">{t.school}</th>
                          <th className="px-3 py-2 font-medium">{t.students}</th>
                          <th className="px-3 py-2 font-medium">{t.sessions}</th>
                          <th className="px-3 py-2 font-medium">{t.accuracy}</th>
                          <th className="px-3 py-2 font-medium">{t.passRate}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bySchool.map((row) => (
                          <tr key={row.school_name} className="border-b last:border-0">
                            <td className="px-3 py-2.5">
                              <p className="font-medium">{row.school_name}</p>
                              {row.region && (
                                <p className="text-xs text-muted-foreground">{row.region}</p>
                              )}
                            </td>
                            <td className="px-3 py-2.5">{row.active_students}</td>
                            <td className="px-3 py-2.5">{row.sessions}</td>
                            <td className="px-3 py-2.5">
                              {row.avg_accuracy_pct != null ? `${row.avg_accuracy_pct}%` : "—"}
                            </td>
                            <td className="px-3 py-2.5">
                              <span
                                className={cn(
                                  "font-medium",
                                  (row.pass_rate_pct ?? 0) >= 60
                                    ? "text-emerald-600 dark:text-emerald-400"
                                    : "text-muted-foreground"
                                )}
                              >
                                {row.pass_rate_pct != null ? `${row.pass_rate_pct}%` : "—"}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Trophy className="h-4 w-4 text-primary" />
                  {t.topStudents}
                </CardTitle>
                <CardDescription>{t.topStudentsDesc}</CardDescription>
              </CardHeader>
              <CardContent>
                {topStudents.length === 0 ? (
                  <p className="text-sm text-muted-foreground">{t.noStudentData}</p>
                ) : (
                  <div className="space-y-2">
                    {topStudents.map((row, i) => (
                      <div
                        key={`${row.full_name}-${i}`}
                        className="flex items-center justify-between gap-3 rounded-lg border bg-muted/20 px-3 py-2.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                            {i + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-medium">{row.full_name}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {row.school_name}
                            </p>
                          </div>
                        </div>
                        <div className="text-right text-sm">
                          <p className="font-semibold text-primary">
                            {(row.total_xp ?? 0).toLocaleString()} XP
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {row.sessions} {t.sessions.toLowerCase()}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
