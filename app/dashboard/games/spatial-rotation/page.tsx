import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import {
  getPlayerStats,
  getSpatialRotationLevels,
  type SpatialLevelView,
} from "@/app/actions/games";
import { GameLevelList } from "@/components/games/game-level-list";
import { PlayerXpBar } from "@/components/games/player-xp-bar";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Grid3x3 } from "lucide-react";

export default async function SpatialRotationLevelsPage() {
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
    getSpatialRotationLevels(),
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
          <Grid3x3 className="h-7 w-7" />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Spatial Rotation Grid
          </h1>
          <p className="mt-1 text-muted-foreground">
            Mental rotation training — {completedCount}/{levels.length} levels
            cleared.
          </p>
        </div>
      </div>

      {stats && <PlayerXpBar stats={stats} compact />}

      <GameLevelList
        title="Level path"
        description={`Complete a level with 60%+ accuracy to unlock the next. Player level ${playerLevel} required for advanced stages.`}
        levels={levels.map((level) => levelToListItem(level))}
        playPathPrefix="/dashboard/games/spatial-rotation/play"
      />
    </div>
  );
}

function levelToListItem(level: SpatialLevelView) {
  return {
    id: level.id,
    sort_order: level.sort_order,
    title: level.title,
    description: level.description,
    base_xp: level.base_xp,
    min_player_level: level.min_player_level,
    unlocked: level.unlocked,
    completed: level.completed,
    best_accuracy_pct: level.best_accuracy_pct,
    meta: (
      <>
        <span>{level.config.rounds} rounds</span>
        <span>·</span>
        <span>{level.config.gridSize}×{level.config.gridSize} grid</span>
      </>
    ),
  };
}
