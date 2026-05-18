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
};

export function GameLevelList({
  title,
  description,
  levels,
  playPathPrefix,
}: GameLevelListProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {levels.map((level) => (
          <LevelRow
            key={level.id}
            level={level}
            href={`${playPathPrefix}/${level.id}`}
          />
        ))}
      </CardContent>
    </Card>
  );
}

function LevelRow({
  level,
  href,
}: {
  level: GameLevelListItem;
  href: string;
}) {
  const inner = (
    <div
      className={cn(
        "flex items-center gap-4 rounded-xl border p-4 transition-colors",
        level.unlocked
          ? "hover:border-primary/40 hover:bg-accent/30"
          : "bg-muted/20 opacity-60"
      )}
    >
      <div
        className={cn(
          "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold",
          level.completed
            ? "bg-primary text-primary-foreground"
            : level.unlocked
              ? "border-2 border-primary bg-primary/10 text-primary"
              : "bg-muted text-muted-foreground"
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
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{level.title}</p>
        <p className="line-clamp-1 text-sm text-muted-foreground">
          {level.description}
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {level.meta}
          <span className="inline-flex items-center gap-0.5">
            <Zap className="h-3 w-3 text-primary" />
            up to {level.base_xp} XP
          </span>
          {level.min_player_level > 1 && <span>· Lv.{level.min_player_level}+</span>}
        </div>
        </div>
      <div className="shrink-0 text-right">
        {level.completed && level.best_accuracy_pct != null && (
          <Badge variant="outline" className="border-primary/30 text-primary">
            {Math.round(level.best_accuracy_pct)}%
          </Badge>
        )}
        {!level.unlocked && (
          <span className="text-xs text-muted-foreground">Locked</span>
        )}
      </div>
    </div>
  );

  if (level.unlocked) {
    return <Link href={href}>{inner}</Link>;
  }
  return inner;
}
