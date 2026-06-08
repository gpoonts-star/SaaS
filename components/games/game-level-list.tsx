import Link from "next/link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Lock, CheckCircle2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { themeFromIconKey, type GameIconKey } from "@/lib/games/game-theme";
import { formatGameUi, type GameUiCommon } from "@/lib/i18n/game-ui-messages";

export type GameLevelListItem = {
  id: string;
  sort_order: number;
  title: string;
  description: string | null;
  base_xp: number;
  min_player_level: number;
  unlocked: boolean;
  completed: boolean;
  best_accuracy_pct: number | null;
  meta?: React.ReactNode;
};

type GameLevelListProps = {
  title: string;
  description: string;
  levels: GameLevelListItem[];
  playPathPrefix: string;
  iconKey?: GameIconKey | string;
  labels: Pick<GameUiCommon, "locked" | "upToXp" | "playerLevel">;
  isRtl?: boolean;
};

export function GameLevelList({
  title,
  description,
  levels,
  playPathPrefix,
  iconKey = "default",
  labels,
  isRtl,
}: GameLevelListProps) {
  const theme = themeFromIconKey(iconKey);

  return (
    <Card dir={isRtl ? "rtl" : undefined}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {levels.map((level) => (
            <LevelTile
              key={level.id}
              level={level}
              href={`${playPathPrefix}/${level.id}`}
              theme={theme}
              labels={labels}
            />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

function LevelTile({
  level,
  href,
  theme,
  labels,
}: {
  level: GameLevelListItem;
  href: string;
  theme: ReturnType<typeof themeFromIconKey>;
  labels: Pick<GameUiCommon, "locked" | "upToXp" | "playerLevel">;
}) {
  const inner = (
    <div
      className={cn(
        "flex h-full min-h-[140px] flex-col gap-3 rounded-xl border p-4 transition-colors",
        level.unlocked
          ? "hover:border-primary/40 hover:bg-accent/20"
          : "bg-muted/20 opacity-60"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
            level.completed
              ? theme.levelBadgeDone
              : level.unlocked
                ? theme.levelBadgeOpen
                : theme.levelBadge
          )}
        >
          {level.completed ? (
            <CheckCircle2 className="h-5 w-5" />
          ) : level.unlocked ? (
            level.sort_order
          ) : (
            <Lock className="h-4 w-4" />
          )}
        </div>
        {level.completed && level.best_accuracy_pct != null && (
          <Badge variant="outline" className="shrink-0 text-[10px]">
            {Math.round(level.best_accuracy_pct)}%
          </Badge>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="line-clamp-2 font-semibold leading-snug">{level.title}</p>
        {level.description && (
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
            {level.description}
          </p>
        )}
      </div>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
        {level.meta}
        <span className="inline-flex items-center gap-0.5">
          <Zap className="h-3 w-3 text-primary" />
          {formatGameUi(labels.upToXp, { xp: level.base_xp })}
        </span>
        {level.min_player_level > 1 && (
          <span>{formatGameUi(labels.playerLevel, { level: level.min_player_level })}</span>
        )}
        {!level.unlocked && (
          <span className="font-medium text-muted-foreground">{labels.locked}</span>
        )}
      </div>
    </div>
  );

  if (level.unlocked) {
    return <Link href={href}>{inner}</Link>;
  }
  return inner;
}
