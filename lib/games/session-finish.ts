import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";
import { computeXpProgress } from "@/lib/games/xp";

type Client = SupabaseClient<Database>;

export type SessionFinishInput = {
  sessionId: string;
  userId: string;
  levelId: string;
  levelSortOrder: number;
  score: number;
  maxScore: number;
  accuracyPct: number;
  roundsPlayed: number;
  roundsCorrect: number;
  durationMs: number;
  xpEarned: number;
  passed: boolean;
};

export type SessionFinishResult = {
  totalXp: number;
  level: number;
  leveledUp: boolean;
};

export async function finishSoloSession(
  supabase: Client,
  input: SessionFinishInput
): Promise<SessionFinishResult> {
  await supabase
    .from("game_sessions")
    .update({
      status: "completed",
      score: input.score,
      max_score: input.maxScore,
      accuracy_pct: input.accuracyPct,
      rounds_played: input.roundsPlayed,
      rounds_correct: input.roundsCorrect,
      duration_ms: input.durationMs,
      xp_earned: input.xpEarned,
      ended_at: new Date().toISOString(),
    })
    .eq("id", input.sessionId);

  const { data: existingProgress } = await supabase
    .from("game_level_progress")
    .select("*")
    .eq("user_id", input.userId)
    .eq("game_level_id", input.levelId)
    .maybeSingle();

  const newBest = Math.max(existingProgress?.best_score ?? 0, input.score);
  const newAccuracy = Math.max(
    Number(existingProgress?.best_accuracy_pct ?? 0),
    input.accuracyPct
  );

  await supabase.from("game_level_progress").upsert({
    user_id: input.userId,
    game_level_id: input.levelId,
    best_score: newBest,
    best_accuracy_pct: newAccuracy,
    attempts: (existingProgress?.attempts ?? 0) + 1,
    completed: (existingProgress?.completed ?? false) || input.passed,
    first_completed_at:
      existingProgress?.first_completed_at ??
      (input.passed ? new Date().toISOString() : null),
    last_played_at: new Date().toISOString(),
  });

  const { data: statsBefore } = await supabase
    .from("player_stats")
    .select("total_xp, level")
    .eq("user_id", input.userId)
    .maybeSingle();

  const oldLevel = statsBefore?.level ?? 1;
  const newTotalXp = (statsBefore?.total_xp ?? 0) + input.xpEarned;

  const { data: thresholds } = await supabase
    .from("xp_level_thresholds")
    .select("level, xp_required")
    .order("level");

  const progress = computeXpProgress(newTotalXp, thresholds ?? []);

  await supabase.from("player_stats").upsert({
    user_id: input.userId,
    total_xp: newTotalXp,
    level: progress.level,
  });

  return {
    totalXp: newTotalXp,
    level: progress.level,
    leveledUp: progress.level > oldLevel,
  };
}
