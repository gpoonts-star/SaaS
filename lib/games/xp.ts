/** XP curve helpers (mirrors xp_level_thresholds in DB). */

export type XpProgress = {
  level: number;
  totalXp: number;
  xpForCurrentLevel: number;
  xpForNextLevel: number;
  progressPct: number;
};

/** Default curve when thresholds are not loaded: level L starts at (L-1)² × 25 XP. */
export function defaultXpForLevel(level: number): number {
  if (level <= 1) return 0;
  return (level - 1) * (level - 1) * 25;
}

export function computeXpProgress(
  totalXp: number,
  thresholds: { level: number; xp_required: number }[]
): XpProgress {
  const sorted = [...thresholds].sort((a, b) => a.level - b.level);
  if (sorted.length === 0) {
    const level = Math.max(1, Math.floor(Math.sqrt(totalXp / 25)) + 1);
    const xpForCurrent = defaultXpForLevel(level);
    const xpForNext = defaultXpForLevel(level + 1);
    const span = Math.max(1, xpForNext - xpForCurrent);
    return {
      level,
      totalXp,
      xpForCurrentLevel: xpForCurrent,
      xpForNextLevel: xpForNext,
      progressPct: Math.min(100, Math.round(((totalXp - xpForCurrent) / span) * 100)),
    };
  }

  let level = 1;
  for (const row of sorted) {
    if (totalXp >= row.xp_required) level = row.level;
  }

  const currentRow = sorted.find((r) => r.level === level) ?? sorted[0];
  const nextRow = sorted.find((r) => r.level === level + 1);
  const xpForCurrentLevel = currentRow.xp_required;
  const xpForNextLevel = nextRow?.xp_required ?? xpForCurrentLevel + 100;
  const span = Math.max(1, xpForNextLevel - xpForCurrentLevel);

  return {
    level,
    totalXp,
    xpForCurrentLevel,
    xpForNextLevel,
    progressPct: Math.min(
      100,
      Math.round(((totalXp - xpForCurrentLevel) / span) * 100)
    ),
  };
}

export function levelTitle(level: number): string {
  if (level >= 20) return "Legend";
  if (level >= 15) return "Master";
  if (level >= 10) return "Expert";
  if (level >= 5) return "Explorer";
  return "Rookie";
}
