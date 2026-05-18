"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { buildLevelUnlockState } from "@/lib/games/level-map";
import { parseSpatialConfig, scoreSpatialSession } from "@/lib/games/spatial-rotation";
import { finishSoloSession } from "@/lib/games/session-finish";
import { parseStroopConfig, scoreStroopSession } from "@/lib/games/stroop";
import { computeXpProgress } from "@/lib/games/xp";

export type GameActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type PlayerStatsView = {
  total_xp: number;
  level: number;
  progress: ReturnType<typeof computeXpProgress>;
};

export type GameCatalogItem = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  play_mode: string;
  icon_key: string | null;
};

export type GameLevelViewBase = {
  id: string;
  sort_order: number;
  title: string;
  description: string | null;
  base_xp: number;
  min_player_level: number;
  unlocked: boolean;
  completed: boolean;
  best_score: number;
  best_accuracy_pct: number | null;
};

export type StroopLevelView = GameLevelViewBase & {
  config: ReturnType<typeof parseStroopConfig>;
};

export type SpatialLevelView = GameLevelViewBase & {
  config: ReturnType<typeof parseSpatialConfig>;
};

async function fetchGameLevelsForSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  slug: string,
  playerLevel: number
) {
  const { data: game } = await supabase
    .from("games")
    .select("id")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (!game) return null;

  const { data: levels, error } = await supabase
    .from("game_levels")
    .select("*")
    .eq("game_id", game.id)
    .eq("is_active", true)
    .order("sort_order");

  if (error) throw new Error(error.message);

  const levelIds = (levels ?? []).map((l) => l.id);
  const { data: progressRows } = levelIds.length
    ? await supabase
        .from("game_level_progress")
        .select("game_level_id, completed, best_score, best_accuracy_pct")
        .eq("user_id", userId)
        .in("game_level_id", levelIds)
    : { data: [] };

  const progressMap = new Map(
    (progressRows ?? []).map((p) => [
      p.game_level_id,
      {
        game_level_id: p.game_level_id,
        completed: p.completed,
        best_score: p.best_score,
        best_accuracy_pct: p.best_accuracy_pct,
      },
    ])
  );

  const withUnlock = buildLevelUnlockState(levels ?? [], progressMap, playerLevel);

  return { gameId: game.id, levels: withUnlock };
}

async function requireStudent() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false as const, error: "Not authenticated." };

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "student") {
    return { success: false as const, error: "Only students can play solo games." };
  }
  return { success: true as const, userId: user.id, supabase };
}

export async function getPlayerStats(): Promise<GameActionResult<PlayerStatsView>> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const { supabase, userId } = auth;

  let { data: stats } = await supabase
    .from("player_stats")
    .select("total_xp, level")
    .eq("user_id", userId)
    .maybeSingle();

  if (!stats) {
    await supabase.from("player_stats").insert({ user_id: userId });
    const res = await supabase
      .from("player_stats")
      .select("total_xp, level")
      .eq("user_id", userId)
      .single();
    stats = res.data;
  }

  const { data: thresholds } = await supabase
    .from("xp_level_thresholds")
    .select("level, xp_required")
    .order("level");

  const totalXp = stats?.total_xp ?? 0;
  const progress = computeXpProgress(totalXp, thresholds ?? []);

  return {
    success: true,
    data: {
      total_xp: totalXp,
      level: stats?.level ?? progress.level,
      progress,
    },
  };
}

export async function listSoloGames(): Promise<GameActionResult<GameCatalogItem[]>> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const { data, error } = await auth.supabase
    .from("games")
    .select("id, slug, title, description, play_mode, icon_key")
    .eq("is_active", true)
    .eq("play_mode", "solo")
    .order("sort_order");

  if (error) return { success: false, error: error.message };
  return { success: true, data: data ?? [] };
}

export async function getStroopFlexLevels(): Promise<
  GameActionResult<{
    gameId: string;
    levels: StroopLevelView[];
    playerLevel: number;
  }>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const statsResult = await getPlayerStats();
  const playerLevel = statsResult.success ? statsResult.data.level : 1;

  try {
    const fetched = await fetchGameLevelsForSlug(
      auth.supabase,
      auth.userId,
      "stroop-flex",
      playerLevel
    );
    if (!fetched) {
      return {
        success: false,
        error: "Stroop Flex is not available. Run migrations 010–011.",
      };
    }
    const views: StroopLevelView[] = fetched.levels.map((l) => ({
      ...l,
      config: parseStroopConfig(l.config),
    }));
    return {
      success: true,
      data: { gameId: fetched.gameId, levels: views, playerLevel },
    };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Failed to load levels.",
    };
  }
}

export async function getSpatialRotationLevels(): Promise<
  GameActionResult<{
    gameId: string;
    levels: SpatialLevelView[];
    playerLevel: number;
  }>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const statsResult = await getPlayerStats();
  const playerLevel = statsResult.success ? statsResult.data.level : 1;

  try {
    const fetched = await fetchGameLevelsForSlug(
      auth.supabase,
      auth.userId,
      "spatial-rotation",
      playerLevel
    );
    if (!fetched) {
      return {
        success: false,
        error:
          "Spatial Rotation Grid is not available. Run migration 011_attempt_history_spatial_rotation.sql.",
      };
    }
    const views: SpatialLevelView[] = fetched.levels.map((l) => ({
      ...l,
      config: parseSpatialConfig(l.config),
    }));
    return {
      success: true,
      data: { gameId: fetched.gameId, levels: views, playerLevel },
    };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Failed to load levels.",
    };
  }
}

export async function startStroopSession(
  levelId: string
): Promise<
  GameActionResult<{
    sessionId: string;
    level: StroopLevelView;
  }>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const levelsResult = await getStroopFlexLevels();
  if (!levelsResult.success) return { success: false, error: levelsResult.error };

  const level = levelsResult.data.levels.find((l) => l.id === levelId);
  if (!level) return { success: false, error: "Level not found." };
  if (!level.unlocked) return { success: false, error: "This level is locked." };

  const { data: session, error } = await auth.supabase
    .from("game_sessions")
    .insert({
      game_id: levelsResult.data.gameId,
      game_level_id: levelId,
      user_id: auth.userId,
      play_mode: "solo",
      status: "active",
      max_score: level.config.rounds * 100,
      config_snapshot: level.config,
    })
    .select("id")
    .single();

  if (error || !session) {
    return { success: false, error: error?.message ?? "Could not start session." };
  }

  return {
    success: true,
    data: { sessionId: session.id, level },
  };
}

export type CompleteStroopInput = {
  sessionId: string;
  roundsCorrect: number;
  roundsPlayed: number;
  durationMs: number;
  congruentCorrect?: number;
  congruentTotal?: number;
  incongruentCorrect?: number;
  incongruentTotal?: number;
  timeoutCount?: number;
  avgResponseMs?: number;
};

export type CompleteSpatialInput = {
  sessionId: string;
  roundsCorrect: number;
  roundsPlayed: number;
  durationMs: number;
  gridSize: number;
  rot90Correct?: number;
  rot90Total?: number;
  rot180Correct?: number;
  rot180Total?: number;
  rot270Correct?: number;
  rot270Total?: number;
  timeoutCount?: number;
  avgResponseMs?: number;
};

export type SessionCompletePayload = {
  score: number;
  maxScore: number;
  accuracyPct: number;
  xpEarned: number;
  totalXp: number;
  level: number;
  leveledUp: boolean;
  newLevelUnlocked: boolean;
};

export async function completeStroopSession(
  input: CompleteStroopInput
): Promise<GameActionResult<SessionCompletePayload>> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const { data: session, error: sessErr } = await auth.supabase
    .from("game_sessions")
    .select("*")
    .eq("id", input.sessionId)
    .eq("user_id", auth.userId)
    .eq("status", "active")
    .maybeSingle();

  if (sessErr || !session) {
    return { success: false, error: "Session not found or already completed." };
  }

  if (!session.game_level_id) {
    return { success: false, error: "Level configuration missing." };
  }

  const { data: levelRow } = await auth.supabase
    .from("game_levels")
    .select("*")
    .eq("id", session.game_level_id)
    .maybeSingle();

  if (!levelRow) {
    return { success: false, error: "Level configuration missing." };
  }

  const config = parseStroopConfig(session.config_snapshot ?? levelRow.config);

  if (input.roundsPlayed > config.rounds || input.roundsCorrect > input.roundsPlayed) {
    return { success: false, error: "Invalid round counts." };
  }

  const { score, maxScore, accuracyPct, xpEarned } = scoreStroopSession(
    input.roundsCorrect,
    input.roundsPlayed,
    config,
    levelRow.base_xp
  );

  const passed = accuracyPct >= 60;

  const finish = await finishSoloSession(auth.supabase, {
    sessionId: input.sessionId,
    userId: auth.userId,
    levelId: levelRow.id,
    levelSortOrder: levelRow.sort_order,
    score,
    maxScore,
    accuracyPct,
    roundsPlayed: input.roundsPlayed,
    roundsCorrect: input.roundsCorrect,
    durationMs: input.durationMs,
    xpEarned,
    passed,
  });

  const { error: historyErr } = await auth.supabase
    .from("stroop_flex_attempt_history")
    .insert({
      session_id: input.sessionId,
      user_id: auth.userId,
      game_level_id: levelRow.id,
      level_sort_order: levelRow.sort_order,
      score,
      max_score: maxScore,
      accuracy_pct: accuracyPct,
      rounds_played: input.roundsPlayed,
      rounds_correct: input.roundsCorrect,
      congruent_correct: input.congruentCorrect ?? 0,
      congruent_total: input.congruentTotal ?? 0,
      incongruent_correct: input.incongruentCorrect ?? 0,
      incongruent_total: input.incongruentTotal ?? 0,
      timeout_count: input.timeoutCount ?? 0,
      avg_response_ms: input.avgResponseMs ?? null,
      duration_ms: input.durationMs,
      xp_earned: xpEarned,
      passed,
    });

  if (historyErr) {
    console.error("[stroop_flex_attempt_history]", historyErr.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/games");
  revalidatePath("/dashboard/games/stroop-flex");

  return {
    success: true,
    data: {
      score,
      maxScore,
      accuracyPct,
      xpEarned,
      totalXp: finish.totalXp,
      level: finish.level,
      leveledUp: finish.leveledUp,
      newLevelUnlocked: passed,
    },
  };
}

export async function startSpatialSession(
  levelId: string
): Promise<
  GameActionResult<{
    sessionId: string;
    level: SpatialLevelView;
  }>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const levelsResult = await getSpatialRotationLevels();
  if (!levelsResult.success) return { success: false, error: levelsResult.error };

  const level = levelsResult.data.levels.find((l) => l.id === levelId);
  if (!level) return { success: false, error: "Level not found." };
  if (!level.unlocked) return { success: false, error: "This level is locked." };

  const { data: session, error } = await auth.supabase
    .from("game_sessions")
    .insert({
      game_id: levelsResult.data.gameId,
      game_level_id: levelId,
      user_id: auth.userId,
      play_mode: "solo",
      status: "active",
      max_score: level.config.rounds * 100,
      config_snapshot: level.config,
    })
    .select("id")
    .single();

  if (error || !session) {
    return { success: false, error: error?.message ?? "Could not start session." };
  }

  return {
    success: true,
    data: { sessionId: session.id, level },
  };
}

export async function completeSpatialSession(
  input: CompleteSpatialInput
): Promise<GameActionResult<SessionCompletePayload>> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const { data: session, error: sessErr } = await auth.supabase
    .from("game_sessions")
    .select("*")
    .eq("id", input.sessionId)
    .eq("user_id", auth.userId)
    .eq("status", "active")
    .maybeSingle();

  if (sessErr || !session) {
    return { success: false, error: "Session not found or already completed." };
  }

  if (!session.game_level_id) {
    return { success: false, error: "Level configuration missing." };
  }

  const { data: levelRow } = await auth.supabase
    .from("game_levels")
    .select("*")
    .eq("id", session.game_level_id)
    .maybeSingle();

  if (!levelRow) {
    return { success: false, error: "Level configuration missing." };
  }

  const config = parseSpatialConfig(session.config_snapshot ?? levelRow.config);

  if (input.roundsPlayed > config.rounds || input.roundsCorrect > input.roundsPlayed) {
    return { success: false, error: "Invalid round counts." };
  }

  const { score, maxScore, accuracyPct, xpEarned } = scoreSpatialSession(
    input.roundsCorrect,
    input.roundsPlayed,
    config,
    levelRow.base_xp
  );

  const passed = accuracyPct >= 60;

  const finish = await finishSoloSession(auth.supabase, {
    sessionId: input.sessionId,
    userId: auth.userId,
    levelId: levelRow.id,
    levelSortOrder: levelRow.sort_order,
    score,
    maxScore,
    accuracyPct,
    roundsPlayed: input.roundsPlayed,
    roundsCorrect: input.roundsCorrect,
    durationMs: input.durationMs,
    xpEarned,
    passed,
  });

  const { error: spatialHistoryErr } = await auth.supabase
    .from("spatial_rotation_attempt_history")
    .insert({
      session_id: input.sessionId,
      user_id: auth.userId,
      game_level_id: levelRow.id,
      level_sort_order: levelRow.sort_order,
      score,
      max_score: maxScore,
      accuracy_pct: accuracyPct,
      rounds_played: input.roundsPlayed,
      rounds_correct: input.roundsCorrect,
      grid_size: input.gridSize,
      rot90_correct: input.rot90Correct ?? 0,
      rot90_total: input.rot90Total ?? 0,
      rot180_correct: input.rot180Correct ?? 0,
      rot180_total: input.rot180Total ?? 0,
      rot270_correct: input.rot270Correct ?? 0,
      rot270_total: input.rot270Total ?? 0,
      timeout_count: input.timeoutCount ?? 0,
      avg_response_ms: input.avgResponseMs ?? null,
      duration_ms: input.durationMs,
      xp_earned: xpEarned,
      passed,
    });

  if (spatialHistoryErr) {
    console.error("[spatial_rotation_attempt_history]", spatialHistoryErr.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/games");
  revalidatePath("/dashboard/games/spatial-rotation");

  return {
    success: true,
    data: {
      score,
      maxScore,
      accuracyPct,
      xpEarned,
      totalXp: finish.totalXp,
      level: finish.level,
      leveledUp: finish.leveledUp,
      newLevelUnlocked: passed,
    },
  };
}
