export type LevelProgressRow = {
  game_level_id: string;
  completed: boolean;
  best_score: number;
  best_accuracy_pct: number | null;
};

export type RawGameLevel = {
  id: string;
  sort_order: number;
  title: string;
  description: string | null;
  config: unknown;
  base_xp: number;
  min_player_level: number;
};

export function buildLevelUnlockState<T extends RawGameLevel>(
  levels: T[],
  progressMap: Map<string, LevelProgressRow>,
  playerLevel: number
): Array<
  T & {
    unlocked: boolean;
    completed: boolean;
    best_score: number;
    best_accuracy_pct: number | null;
  }
> {
  const sorted = [...levels].sort((a, b) => a.sort_order - b.sort_order);
  return sorted.map((level, idx) => {
    const prog = progressMap.get(level.id);
    const completed = prog?.completed ?? false;
    const meetsLevel = playerLevel >= level.min_player_level;
    const prevLevel = idx > 0 ? sorted[idx - 1] : null;
    const prevCompleted =
      !prevLevel || (progressMap.get(prevLevel.id)?.completed ?? false);
    const unlocked = (idx === 0 || prevCompleted) && meetsLevel;
    return {
      ...level,
      unlocked,
      completed,
      best_score: prog?.best_score ?? 0,
      best_accuracy_pct: prog?.best_accuracy_pct ?? null,
    };
  });
}
