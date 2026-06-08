import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import {
  getPlayerStats,
  getStroopFlexLevels,
  type StroopLevelView,
} from "@/app/actions/games";
import { GameLevelList } from "@/components/games/game-level-list";
import { GamePageHeader } from "@/components/games/game-page-header";
import { PlayerXpBar } from "@/components/games/player-xp-bar";
import { formatStroop } from "@/lib/i18n/stroop-messages";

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

  const { levels, playerLevel, gameTitle, gameDescription, locale } = levelsResult.data;
  const m = levels[0]?.messages;
  const isRtl = locale === "ar";
  const completedCount = levels.filter((l) => l.completed).length;

  if (!m) {
    return null;
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8" dir={isRtl ? "rtl" : undefined}>
      <GamePageHeader
        backHref="/dashboard/games"
        backLabel={m.mindGames}
        title={gameTitle}
        subtitle={`${gameDescription ?? m.tapInkNotWord} — ${completedCount}/${levels.length} ${m.levelsCleared}.`}
        iconKey="stroop"
        isRtl={isRtl}
      />

      {stats && <PlayerXpBar stats={stats} compact />}

      <GameLevelList
        iconKey="stroop"
        isRtl={isRtl}
        labels={{
          locked: m.locked,
          upToXp: m.upToXp,
          playerLevel: m.playerLevel,
        }}
        title={m.levelPath}
        description={formatStroop(m.levelPathDesc, { level: playerLevel })}
        levels={levels.map((level) => levelToListItem(level, m))}
        playPathPrefix="/dashboard/games/stroop-flex/play"
      />
    </div>
  );
}

function levelToListItem(
  level: StroopLevelView,
  m: NonNullable<StroopLevelView["messages"]>
) {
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
      <span>
        {level.config.rounds} {m.rounds}
      </span>
    ),
  };
}
