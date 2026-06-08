import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getAlgoBotLevels, getPlayerStats, type AlgoBotLevelView } from "@/app/actions/games";
import { GameLevelList } from "@/components/games/game-level-list";
import { GamePageHeader } from "@/components/games/game-page-header";
import { PlayerXpBar } from "@/components/games/player-xp-bar";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { formatGameUi, getGameUiMessages } from "@/lib/i18n/game-ui-messages";

export default async function AlgoBotLevelsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "student") {
    redirect("/dashboard");
  }

  const [{ locale, isRtl }, statsResult, levelsResult] = await Promise.all([
    getServerLocale(),
    getPlayerStats(),
    getAlgoBotLevels(),
  ]);
  const ui = getGameUiMessages(locale);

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
    <div className="mx-auto max-w-6xl space-y-8" dir={isRtl ? "rtl" : undefined}>
      <GamePageHeader
        backHref="/dashboard/games"
        backLabel={ui.common.mindGames}
        title={ui.algoBot.title}
        subtitle={`${ui.algoBot.subtitle} — ${completedCount}/${levels.length} ${ui.common.levelsCleared}.`}
        iconKey="algo"
        isRtl={isRtl}
      />

      {stats && <PlayerXpBar stats={stats} compact />}

      <GameLevelList
        iconKey="algo"
        labels={ui.common}
        isRtl={isRtl}
        title={ui.common.levelPath}
        description={formatGameUi(ui.common.levelPathDesc, { level: playerLevel })}
        levels={levels.map((level) => levelToListItem(level, ui))}
        playPathPrefix="/dashboard/games/algo-bot/play"
      />
    </div>
  );
}

function levelToListItem(level: AlgoBotLevelView, ui: ReturnType<typeof getGameUiMessages>) {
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
        <span>{formatGameUi(ui.algoBot.blocksOptimal, { n: level.config.optimalBlocks })}</span>
        <span>·</span>
        <span>
          {formatGameUi(ui.algoBot.gridSize, {
            w: level.config.gridWidth,
            h: level.config.gridHeight,
          })}
        </span>
      </>
    ),
  };
}
