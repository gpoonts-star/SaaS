import type { PlayerStatsView } from "@/app/actions/games";
import { levelTitle } from "@/lib/games/xp";
import { Zap } from "lucide-react";

type PlayerXpBarProps = {
  stats: PlayerStatsView;
  compact?: boolean;
};

export function PlayerXpBar({ stats, compact }: PlayerXpBarProps) {
  const { progress } = stats;

  if (compact) {
    return (
      <div className="flex items-center gap-3 rounded-lg border bg-card px-3 py-2">
        <Zap className="h-4 w-4 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium">
            Lv.{stats.level} · {stats.total_xp.toLocaleString()} XP
          </p>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-primary transition-all"
              style={{ width: `${progress.progressPct}%` }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-primary/20 bg-gradient-to-br from-primary/5 to-card p-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-primary">
            Level {stats.level} · {levelTitle(stats.level)}
          </p>
          <p className="mt-1 text-2xl font-bold tabular-nums">
            {stats.total_xp.toLocaleString()}{" "}
            <span className="text-base font-normal text-muted-foreground">XP</span>
          </p>
        </div>
        <div className="text-right text-sm text-muted-foreground">
          <p>
            {progress.xpForNextLevel - stats.total_xp} XP to level {stats.level + 1}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <div className="mb-1.5 flex justify-between text-xs text-muted-foreground">
          <span>Progress</span>
          <span className="font-medium text-primary">{progress.progressPct}%</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-500"
            style={{ width: `${progress.progressPct}%` }}
          />
        </div>
      </div>
    </div>
  );
}
