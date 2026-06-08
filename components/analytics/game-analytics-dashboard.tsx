"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import {
  fetchGameAnalytics,
  type AnalyticsGameOption,
  type AnalyticsStudentOption,
  type GameAnalyticsPayload,
} from "@/app/actions/game-analytics";
import { StudentAnalyticsResults } from "@/components/analytics/student-analytics-results";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { PageLoading } from "@/components/ui/page-loading";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BarChart3,
  Bot,
  Brain,
  Grid3x3,
  Layers,
  Loader2,
  Radio,
  Search,
  Users,
} from "lucide-react";

type GameAnalyticsDashboardProps = {
  initialGames: AnalyticsGameOption[];
  initialStudents: AnalyticsStudentOption[];
};

function GameIcon({ iconKey }: { iconKey: string | null }) {
  if (iconKey === "spatial") return <Grid3x3 className="h-6 w-6" />;
  if (iconKey === "stroop") return <Brain className="h-6 w-6" />;
  if (iconKey === "algo") return <Bot className="h-6 w-6" />;
  if (iconKey === "sensor") return <Radio className="h-6 w-6" />;
  if (iconKey === "stack") return <Layers className="h-6 w-6" />;
  return <BarChart3 className="h-6 w-6" />;
}

export function GameAnalyticsDashboard({
  initialGames,
  initialStudents,
}: GameAnalyticsDashboardProps) {
  const ga = usePlatformMessages().gameAnalytics;
  const [games] = useState(initialGames);
  const [students] = useState(initialStudents);
  const [selectedGame, setSelectedGame] = useState<string | null>(
    initialGames[0]?.slug ?? null
  );
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [payload, setPayload] = useState<GameAnalyticsPayload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const filteredStudents = students.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.full_name.toLowerCase().includes(q) ||
      (s.email?.toLowerCase().includes(q) ?? false) ||
      s.classNames.some((c) => c.toLowerCase().includes(q))
    );
  });

  const toggleStudent = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 8) next.add(id);
      return next;
    });
    setPayload(null);
  }, []);

  const loadAnalytics = useCallback(() => {
    if (!selectedGame || selectedIds.size === 0) return;
    setError(null);
    startTransition(async () => {
      const res = await fetchGameAnalytics(selectedGame, [...selectedIds]);
      if (!res.success) {
        setError(res.error);
        setPayload(null);
        return;
      }
      setPayload(res.data);
    });
  }, [selectedGame, selectedIds]);

  useEffect(() => {
    setPayload(null);
    setSelectedIds(new Set());
  }, [selectedGame]);

  return (
    <div className="space-y-8">
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">1. {ga.selectGame}</h2>
          <p className="text-sm text-muted-foreground">
            Analytics use compact attempt history and session records.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {games.map((game) => (
            <button
              key={game.slug}
              type="button"
              onClick={() => setSelectedGame(game.slug)}
              className={cn(
                "flex items-start gap-4 rounded-xl border-2 p-4 text-left transition-all",
                selectedGame === game.slug
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border hover:border-primary/40"
              )}
            >
              <div
                className={cn(
                  "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
                  selectedGame === game.slug
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
                )}
              >
                <GameIcon iconKey={game.iconKey} />
              </div>
              <div>
                <p className="font-semibold">{game.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {game.slug === "stroop-flex"
                    ? "Congruent / incongruent trends"
                    : game.slug === "algo-bot"
                      ? "Code efficiency & debugging runs by practice day"
                      : game.slug === "sensor-sync"
                        ? "Misconfiguration rate & routing efficiency by practice day"
                        : game.slug === "code-stack"
                          ? "Memory efficiency & syntax exceptions by practice day"
                          : "Rotation angle breakdown"}
                </p>
              </div>
            </button>
          ))}
        </div>
        {games.length === 0 && (
          <p className="text-sm text-muted-foreground">
            No solo games found. Run migrations 010–020.
          </p>
        )}
      </section>

      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold">2. {ga.selectStudents}</h2>
            <p className="text-sm text-muted-foreground">{ga.compareUpTo}</p>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={ga.searchStudents}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="h-4 w-4 text-primary" />
              {selectedIds.size} selected
            </CardTitle>
          </CardHeader>
          <CardContent className="max-h-64 space-y-2 overflow-y-auto">
            {filteredStudents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {students.length === 0 ? ga.noStudents : ga.noSearchMatch}
              </p>
            ) : (
              filteredStudents.map((student) => {
                const checked = selectedIds.has(student.id);
                const disabled = !checked && selectedIds.size >= 8;
                return (
                  <label
                    key={student.id}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition-colors",
                      checked && "border-primary/50 bg-primary/5",
                      disabled && "cursor-not-allowed opacity-50"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      disabled={disabled}
                      onChange={() => toggleStudent(student.id)}
                      className="h-4 w-4 rounded border-input accent-primary"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-medium">{student.full_name}</p>
                      {student.email && (
                        <p className="truncate text-xs text-muted-foreground">
                          {student.email}
                        </p>
                      )}
                      {student.classNames.length > 0 && (
                        <p className="mt-1 text-xs text-muted-foreground">
                          {student.classNames.join(" · ")}
                        </p>
                      )}
                    </div>
                  </label>
                );
              })
            )}
          </CardContent>
        </Card>

        <Button
          size="lg"
          disabled={!selectedGame || selectedIds.size === 0 || pending}
          onClick={loadAnalytics}
          className="gap-2"
        >
          {pending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {ga.loadAnalyticsWithAi}
            </>
          ) : (
            <>
              <BarChart3 className="h-4 w-4" />
              {ga.loadAnalytics}
            </>
          )}
        </Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </section>

      {pending && !payload && (
        <section className="space-y-4" aria-busy="true" aria-live="polite">
          <PageLoading label={ga.loadAnalyticsWithAi} compact />
          <div className="space-y-3 rounded-xl border bg-card p-6">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        </section>
      )}

      {payload && payload.students.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">3. Results — {payload.gameTitle}</h2>
            <p className="text-sm text-muted-foreground">{ga.resultsHint}</p>
          </div>

          {payload.students.length === 1 ? (
            <StudentAnalyticsResults
              bundle={payload.students[0]}
              levelTitles={payload.levelTitles}
              gameSlug={payload.gameSlug}
              stroopMessages={payload.stroopMessages}
            />
          ) : (
            <Tabs defaultValue={payload.students[0].studentId}>
              <TabsList className="mb-4 flex h-auto flex-wrap gap-1">
                {payload.students.map((s) => (
                  <TabsTrigger key={s.studentId} value={s.studentId} className="gap-2">
                    {s.studentName}
                    <Badge variant="secondary" className="text-xs">
                      {s.analytics.avgAccuracy}%
                    </Badge>
                  </TabsTrigger>
                ))}
              </TabsList>
              {payload.students.map((s) => (
                <TabsContent key={s.studentId} value={s.studentId}>
                  <StudentAnalyticsResults
                    bundle={s}
                    levelTitles={payload.levelTitles}
                    gameSlug={payload.gameSlug}
                    stroopMessages={payload.stroopMessages}
                  />
                </TabsContent>
              ))}
            </Tabs>
          )}
        </section>
      )}
    </div>
  );
}
