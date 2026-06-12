"use client";

import { useCallback, useMemo, useState, useTransition } from "react";
import {
  getPlatformAnalytics,
  type DwAnalyticsFilters,
  type DwFilterOptions,
  type DwTimePreset,
  type PlatformAnalyticsPayload,
} from "@/app/actions/dw-analytics";
import type { TimeGroupBy } from "@/lib/dw/aggregate-analytics";
import { PlatformAnalyticsDashboard } from "@/components/analytics/platform-analytics-dashboard";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { PageLoading } from "@/components/ui/page-loading";
import { Filter, Loader2 } from "lucide-react";

const SELECT_CLASS =
  "flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

type PlatformAnalyticsExplorerProps = {
  initialData: PlatformAnalyticsPayload;
  filterOptions: DwFilterOptions;
};

type FilterState = {
  timePreset: DwTimePreset;
  dateFrom: string;
  dateTo: string;
  schoolKey: string;
  gameKey: string;
  levelKey: string;
  studentKey: string;
  groupBy: TimeGroupBy;
};

function toFilterState(
  data: PlatformAnalyticsPayload,
  options: DwFilterOptions
): FilterState {
  const f = data.appliedFilters;
  return {
    timePreset: f.timePreset ?? "all",
    dateFrom: f.dateFrom ?? options.dateBounds.minDate ?? "",
    dateTo: f.dateTo ?? options.dateBounds.maxDate ?? "",
    schoolKey: f.schoolKey != null ? String(f.schoolKey) : "",
    gameKey: f.gameKey != null ? String(f.gameKey) : "",
    levelKey: f.levelKey != null ? String(f.levelKey) : "",
    studentKey: f.studentKey != null ? String(f.studentKey) : "",
    groupBy: f.groupBy ?? "day",
  };
}

function toApiFilters(state: FilterState): DwAnalyticsFilters {
  return {
    timePreset: state.timePreset,
    dateFrom: state.timePreset === "custom" ? state.dateFrom || undefined : undefined,
    dateTo:
      state.timePreset === "custom"
        ? state.dateTo || undefined
        : state.timePreset === "all"
          ? undefined
          : state.dateTo || undefined,
    schoolKey: state.schoolKey ? Number(state.schoolKey) : null,
    gameKey: state.gameKey ? Number(state.gameKey) : null,
    levelKey: state.levelKey ? Number(state.levelKey) : null,
    studentKey: state.studentKey ? Number(state.studentKey) : null,
    groupBy: state.groupBy,
  };
}

export function PlatformAnalyticsExplorer({
  initialData,
  filterOptions,
}: PlatformAnalyticsExplorerProps) {
  const t = usePlatformMessages().platformAnalytics;
  const [data, setData] = useState(initialData);
  const [filters, setFilters] = useState(() => toFilterState(initialData, filterOptions));
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const levelsForGame = useMemo(() => {
    if (!filters.gameKey) return filterOptions.levels;
    const gameKey = Number(filters.gameKey);
    return filterOptions.levels.filter((l) => l.game_key === gameKey);
  }, [filterOptions.levels, filters.gameKey]);

  const studentsForSchool = useMemo(() => {
    if (!filters.schoolKey) return filterOptions.students;
    const schoolKey = Number(filters.schoolKey);
    return filterOptions.students.filter((s) => s.school_key === schoolKey);
  }, [filterOptions.students, filters.schoolKey]);

  const applyFilters = useCallback(
    (next: FilterState) => {
      setError(null);
      startTransition(async () => {
        const res = await getPlatformAnalytics(toApiFilters(next));
        if (!res.success) {
          setError(res.error);
          return;
        }
        setData(res.data);
      });
    },
    []
  );

  const handleApply = () => applyFilters(filters);

  const handleReset = () => {
    const reset: FilterState = {
      timePreset: "all",
      dateFrom: filterOptions.dateBounds.minDate ?? "",
      dateTo: filterOptions.dateBounds.maxDate ?? "",
      schoolKey: "",
      gameKey: "",
      levelKey: "",
      studentKey: "",
      groupBy: "day",
    };
    setFilters(reset);
    applyFilters(reset);
  };

  const handlePreset = (preset: DwTimePreset) => {
    const next = {
      ...filters,
      timePreset: preset,
      dateTo: filterOptions.dateBounds.maxDate ?? filters.dateTo,
    };
    setFilters(next);
    applyFilters(next);
  };

  const activeChips = useMemo(() => {
    const chips: string[] = [];
    const preset = data.appliedFilters.timePreset ?? "all";
    if (preset !== "all") {
      chips.push(
        preset === "custom"
          ? `${data.appliedFilters.dateFrom ?? "?"} → ${data.appliedFilters.dateTo ?? "?"}`
          : t.timePresets[preset]
      );
    }
    if (data.appliedFilters.schoolKey != null) {
      const s = filterOptions.schools.find(
        (x) => x.school_key === data.appliedFilters.schoolKey
      );
      if (s) chips.push(s.school_name);
    }
    if (data.appliedFilters.gameKey != null) {
      const g = filterOptions.games.find(
        (x) => x.game_key === data.appliedFilters.gameKey
      );
      if (g) chips.push(g.title);
    }
    if (data.appliedFilters.levelKey != null) {
      const l = filterOptions.levels.find(
        (x) => x.level_key === data.appliedFilters.levelKey
      );
      if (l) chips.push(l.title);
    }
    if (data.appliedFilters.studentKey != null) {
      const st = filterOptions.students.find(
        (x) => x.student_key === data.appliedFilters.studentKey
      );
      if (st) chips.push(st.full_name);
    }
    if ((data.appliedFilters.groupBy ?? "day") !== "day") {
      chips.push(t.groupByLabels[data.appliedFilters.groupBy ?? "day"]);
    }
    return chips;
  }, [data.appliedFilters, filterOptions, t]);

  return (
    <div className="relative space-y-6">
      {pending && (
        <div className="absolute inset-0 z-10 flex items-start justify-center rounded-lg bg-background/60 pt-24 backdrop-blur-[1px]">
          <PageLoading label={t.loadingSlice} className="py-8" />
        </div>
      )}

      <Card className="border-border/60">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base">
            <Filter className="h-4 w-4 text-primary" />
            {t.sliceTitle}
          </CardTitle>
          <CardDescription>{t.sliceDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {(["all", "7d", "30d", "90d", "custom"] as DwTimePreset[]).map((preset) => (
              <Button
                key={preset}
                type="button"
                size="sm"
                variant={filters.timePreset === preset ? "default" : "outline"}
                onClick={() => {
                  if (preset === "custom") {
                    setFilters((f) => ({ ...f, timePreset: "custom" }));
                  } else {
                    handlePreset(preset);
                  }
                }}
              >
                {t.timePresets[preset]}
              </Button>
            ))}
          </div>

          {filters.timePreset === "custom" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="dw-from">{t.dateFrom}</Label>
                <input
                  id="dw-from"
                  type="date"
                  value={filters.dateFrom}
                  min={filterOptions.dateBounds.minDate ?? undefined}
                  max={(filters.dateTo || filterOptions.dateBounds.maxDate) ?? undefined}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, dateFrom: e.target.value }))
                  }
                  className={SELECT_CLASS}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="dw-to">{t.dateTo}</Label>
                <input
                  id="dw-to"
                  type="date"
                  value={filters.dateTo}
                  min={(filters.dateFrom || filterOptions.dateBounds.minDate) ?? undefined}
                  max={filterOptions.dateBounds.maxDate ?? undefined}
                  onChange={(e) =>
                    setFilters((f) => ({ ...f, dateTo: e.target.value }))
                  }
                  className={SELECT_CLASS}
                />
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            <div className="space-y-2">
              <Label>{t.filterSchool}</Label>
              <select
                value={filters.schoolKey}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    schoolKey: e.target.value,
                    studentKey: "",
                  }))
                }
                className={SELECT_CLASS}
              >
                <option value="">{t.allSchools}</option>
                {filterOptions.schools.map((s) => (
                  <option key={s.school_key} value={s.school_key}>
                    {s.school_name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>{t.filterGame}</Label>
              <select
                value={filters.gameKey}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    gameKey: e.target.value,
                    levelKey: "",
                  }))
                }
                className={SELECT_CLASS}
              >
                <option value="">{t.allGames}</option>
                {filterOptions.games.map((g) => (
                  <option key={g.game_key} value={g.game_key}>
                    {g.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>{t.filterLevel}</Label>
              <select
                value={filters.levelKey}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, levelKey: e.target.value }))
                }
                className={SELECT_CLASS}
              >
                <option value="">{t.allLevels}</option>
                {levelsForGame.map((l) => (
                  <option key={l.level_key} value={l.level_key}>
                    {filters.gameKey ? l.title : `${l.game_title} · ${l.title}`}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>{t.filterStudent}</Label>
              <select
                value={filters.studentKey}
                onChange={(e) =>
                  setFilters((f) => ({ ...f, studentKey: e.target.value }))
                }
                className={SELECT_CLASS}
              >
                <option value="">{t.allStudents}</option>
                {studentsForSchool.map((s) => (
                  <option key={s.student_key} value={s.student_key}>
                    {s.full_name} ({s.school_name})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <Label>{t.groupByTime}</Label>
              <select
                value={filters.groupBy}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    groupBy: e.target.value as TimeGroupBy,
                  }))
                }
                className={SELECT_CLASS}
              >
                <option value="day">{t.groupByLabels.day}</option>
                <option value="week">{t.groupByLabels.week}</option>
                <option value="month">{t.groupByLabels.month}</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" onClick={handleApply} disabled={pending} className="gap-2">
              {pending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Filter className="h-4 w-4" />
              )}
              {t.applyFilters}
            </Button>
            <Button type="button" variant="outline" onClick={handleReset} disabled={pending}>
              {t.resetFilters}
            </Button>
            {filterOptions.dateBounds.minDate && (
              <span className="text-xs text-muted-foreground">
                {t.dataRange}: {filterOptions.dateBounds.minDate} →{" "}
                {filterOptions.dateBounds.maxDate ?? "—"}
              </span>
            )}
          </div>

          {activeChips.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {activeChips.map((chip) => (
                <Badge key={chip} variant="secondary" className="gap-1">
                  {chip}
                </Badge>
              ))}
              <Badge variant="outline">
                {data.factCount} {t.factRowsInSlice}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <PlatformAnalyticsDashboard data={data} />
    </div>
  );
}
