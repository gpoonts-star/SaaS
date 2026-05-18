import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import {
  getPlayerStats,
  getStroopFlexLevels,
  type StroopLevelView,
} from "@/app/actions/games";
import { PlayerXpBar } from "@/components/games/player-xp-bar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowLeft,
  Brain,
  Lock,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default async function StroopFlexLevelsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "student") {
    redirect("/dashboard");
  }

  const [statsResult, levelsResult] = await Promise.all([
    getPlayerStats(),
    getStroopFlexLevels(),
  ]);

  const stats = statsResult.success ? statsResult.data : null;
  if (!levelsResult.success) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {levelsResult.error}
      </div>
    );
  }

  const { levels, playerLevel } = levelsResult.data;
  const completedCount = levels.filter((l) => l.completed).length;

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <Button variant="ghost" size="sm" className="gap-2" asChild>
        <Link href="/dashboard/games">
          <ArrowLeft className="h-4 w-4" />
          Mind Games
        </Link>
      </Button>

      <div className="flex items-start gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow">
          <Brain className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Stroop Flex</h1>
          <p className="mt-1 text-muted-foreground">
            Tap the ink color, not the word. {completedCount}/{levels.length}{" "}
            levels cleared.
          </p>
        </div>
      </div>

      {stats && <PlayerXpBar stats={stats} compact />}

      <Card>
        <CardHeader>
          <CardTitle>Level path</CardTitle>
          <CardDescription>
            Complete a level with 60%+ accuracy to unlock the next. Player level{" "}
            {playerLevel} required for advanced stages.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {levels.map((level) => (
            <LevelRow key={level.id} level={level} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function LevelRow({ level }: { level: StroopLevelView }) {
  const href = `/dashboard/games/stroop-flex/play/${level.id}`;

  const inner = (
    <div
      className={cn(
        "flex items-center gap-4 rounded-xl border p-4 transition-colors",
        level.unlocked
          ? "hover:border-primary/40 hover:bg-accent/30"
          : "opacity-60 bg-muted/20"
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
        <p className="text-sm text-muted-foreground line-clamp-1">
          {level.description}
        </p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs text-muted-foreground">
          <span>{level.config.rounds} rounds</span>
          <span>·</span>
          <span className="inline-flex items-center gap-0.5">
            <Zap className="h-3 w-3 text-primary" />
            up to {level.base_xp} XP
          </span>
          {level.min_player_level > 1 && (
            <>
              <span>·</span>
              <span>Lv.{level.min_player_level}+</span>
            </>
          )}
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
