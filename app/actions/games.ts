"use server";

import { revalidatePath } from "next/cache";
import {
  getGameBySlugCached,
  getGameLevelsCached,
  getSoloGamesCached,
  getXpThresholdsCached,
} from "@/lib/cache/catalog-cache";
import { invalidatePlayerGameProgress } from "@/lib/cache/invalidate";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { buildLevelUnlockState } from "@/lib/games/level-map";
import {
  parseAlgoConfig,
  scoreAlgoSession,
  type AlgoProgramBlock,
} from "@/lib/games/algo-bot";
import {
  parseCodeStackConfig,
  scoreCodeStackSession,
  type CodeStackProgramStep,
} from "@/lib/games/code-stack";
import {
  parseSensorSyncConfig,
  scoreSensorSyncSession,
  type SensorNode,
} from "@/lib/games/sensor-sync";
import { parseSpatialConfig, scoreSpatialSession } from "@/lib/games/spatial-rotation";
import { finishSoloSession } from "@/lib/games/session-finish";
import { localizeGameCopy, localizeLevelCopy } from "@/lib/games/localize-catalog";
import {
  getStroopColorDefs,
  parseStroopConfig,
  scoreStroopSession,
  type StroopColorDefsMap,
} from "@/lib/games/stroop";
import { computeXpProgress } from "@/lib/games/xp";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/locale";
import { getStroopMessages, type StroopMessages } from "@/lib/i18n/stroop-messages";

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
  locale: AppLocale;
  colorDefs: StroopColorDefsMap;
  messages: StroopMessages;
};

export type StroopFlexLevelsPayload = {
  gameId: string;
  gameTitle: string;
  gameDescription: string | null;
  locale: AppLocale;
  levels: StroopLevelView[];
  playerLevel: number;
};

export type SpatialLevelView = GameLevelViewBase & {
  config: ReturnType<typeof parseSpatialConfig>;
};

export type AlgoBotLevelView = GameLevelViewBase & {
  config: ReturnType<typeof parseAlgoConfig>;
};

export type SensorSyncLevelView = GameLevelViewBase & {
  config: ReturnType<typeof parseSensorSyncConfig>;
};

export type CodeStackLevelView = GameLevelViewBase & {
  config: ReturnType<typeof parseCodeStackConfig>;
};

async function fetchGameLevelsForSlug(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  slug: string,
  playerLevel: number
) {
  const cachedGame = await getGameBySlugCached(slug);
  let gameId: string | null = cachedGame?.id ?? null;

  if (cachedGame === undefined) {
    const { data: game } = await supabase
      .from("games")
      .select("id")
      .eq("slug", slug)
      .eq("is_active", true)
      .maybeSingle();
    gameId = game?.id ?? null;
  }

  if (!gameId) return null;

  const cachedLevels = await getGameLevelsCached(slug, gameId);
  let levels = cachedLevels;

  if (levels === null) {
    const { data, error } = await supabase
      .from("game_levels")
      .select("*")
      .eq("game_id", gameId)
      .eq("is_active", true)
      .order("sort_order");

    if (error) throw new Error(error.message);
    levels = data ?? [];
  }

  const levelIds = levels.map((l) => l.id);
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

  const withUnlock = buildLevelUnlockState(levels, progressMap, playerLevel);

  return { gameId, levels: withUnlock };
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
  const locale = normalizeLocale(profile.preferred_locale);
  return { success: true as const, userId: user.id, supabase, locale };
}

function buildStroopLevelView(
  level: {
    id: string;
    sort_order: number;
    title: string;
    description: string | null;
    config: unknown;
    base_xp: number;
    min_player_level: number;
    unlocked: boolean;
    completed: boolean;
    best_score: number;
    best_accuracy_pct: number | null;
  },
  locale: AppLocale
): StroopLevelView {
  const copy = localizeLevelCopy(level, locale);
  const config = parseStroopConfig(level.config, locale);
  return {
    id: level.id,
    sort_order: level.sort_order,
    title: copy.title,
    description: copy.description,
    base_xp: level.base_xp,
    min_player_level: level.min_player_level,
    unlocked: level.unlocked,
    completed: level.completed,
    best_score: level.best_score,
    best_accuracy_pct: level.best_accuracy_pct,
    config,
    locale,
    colorDefs: getStroopColorDefs(locale),
    messages: getStroopMessages(locale),
  };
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

  const cachedThresholds = await getXpThresholdsCached();
  let thresholds = cachedThresholds;

  if (thresholds === null) {
    const { data } = await supabase
      .from("xp_level_thresholds")
      .select("level, xp_required")
      .order("level");
    thresholds = data ?? [];
  }

  const totalXp = stats?.total_xp ?? 0;
  const progress = computeXpProgress(totalXp, thresholds);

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

  const cached = await getSoloGamesCached();
  let rows = cached;

  if (rows === null) {
    const { data, error } = await auth.supabase
      .from("games")
      .select("id, slug, title, description, play_mode, icon_key, config, sort_order")
      .eq("is_active", true)
      .eq("play_mode", "solo")
      .order("sort_order");

    if (error) return { success: false, error: error.message };
    rows = data ?? [];
  }

  const items = rows.map((g) => {
    if (g.slug === "stroop-flex") {
      const copy = localizeGameCopy(g, auth.locale);
      return {
        id: g.id,
        slug: g.slug,
        title: copy.title,
        description: copy.description,
        play_mode: g.play_mode,
        icon_key: g.icon_key,
      };
    }
    return {
      id: g.id,
      slug: g.slug,
      title: g.title,
      description: g.description,
      play_mode: g.play_mode,
      icon_key: g.icon_key,
    };
  });

  return { success: true, data: items };
}

export async function getStroopFlexLevels(): Promise<
  GameActionResult<StroopFlexLevelsPayload>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const statsResult = await getPlayerStats();
  const playerLevel = statsResult.success ? statsResult.data.level : 1;
  const messages = getStroopMessages(auth.locale);

  try {
    const { data: gameRow } = await auth.supabase
      .from("games")
      .select("id, title, description, config")
      .eq("slug", "stroop-flex")
      .eq("is_active", true)
      .maybeSingle();

    const fetched = await fetchGameLevelsForSlug(
      auth.supabase,
      auth.userId,
      "stroop-flex",
      playerLevel
    );
    if (!fetched || !gameRow) {
      return {
        success: false,
        error: messages.unavailable,
      };
    }
    const gameCopy = localizeGameCopy(gameRow, auth.locale);
    const views: StroopLevelView[] = fetched.levels.map((l) =>
      buildStroopLevelView(l, auth.locale)
    );
    return {
      success: true,
      data: {
        gameId: fetched.gameId,
        gameTitle: gameCopy.title,
        gameDescription: gameCopy.description,
        locale: auth.locale,
        levels: views,
        playerLevel,
      },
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

  const configSnapshot = { ...level.config, locale: level.locale };

  const { data: session, error } = await auth.supabase
    .from("game_sessions")
    .insert({
      game_id: levelsResult.data.gameId,
      game_level_id: levelId,
      user_id: auth.userId,
      play_mode: "solo",
      status: "active",
      max_score: level.config.rounds * 100,
      config_snapshot: configSnapshot,
      locale: level.locale,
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

  const snapshot = session.config_snapshot as Record<string, unknown> | null;
  const sessionLocale = normalizeLocale(
    session.locale ?? (typeof snapshot?.locale === "string" ? snapshot.locale : null)
  );
  const config = parseStroopConfig(snapshot ?? levelRow.config, sessionLocale);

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
      locale: sessionLocale,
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
  invalidatePlayerGameProgress(auth.userId, "stroop-flex");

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
  invalidatePlayerGameProgress(auth.userId, "spatial-rotation");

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

export async function getAlgoBotLevels(): Promise<
  GameActionResult<{
    gameId: string;
    levels: AlgoBotLevelView[];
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
      "algo-bot",
      playerLevel
    );
    if (!fetched) {
      return {
        success: false,
        error:
          "Algo-Bot is not available. Run migration 017_algo_bot.sql in Supabase.",
      };
    }
    const views: AlgoBotLevelView[] = fetched.levels.map((l) => ({
      ...l,
      config: parseAlgoConfig(l.config),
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

export async function startAlgoBotSession(
  levelId: string
): Promise<
  GameActionResult<{
    sessionId: string;
    level: AlgoBotLevelView;
  }>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const levelsResult = await getAlgoBotLevels();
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
      max_score: 100,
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

export type CompleteAlgoBotInput = {
  sessionId: string;
  program: AlgoProgramBlock[];
  runAttempts: number;
  durationMs: number;
};

export async function completeAlgoBotSession(
  input: CompleteAlgoBotInput
): Promise<
  GameActionResult<
    SessionCompletePayload & {
      blocksUsed: number;
      optimalBlocks: number;
      efficiencyPct: number;
      runAttempts: number;
    }
  >
> {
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

  const config = parseAlgoConfig(session.config_snapshot ?? levelRow.config);

  if (input.program.length > config.maxBlocks) {
    return { success: false, error: "Too many blocks in program." };
  }

  const scored = scoreAlgoSession(
    config,
    input.program,
    Math.max(1, input.runAttempts),
    input.durationMs,
    levelRow.base_xp
  );

  const finish = await finishSoloSession(auth.supabase, {
    sessionId: input.sessionId,
    userId: auth.userId,
    levelId: levelRow.id,
    levelSortOrder: levelRow.sort_order,
    score: scored.score,
    maxScore: scored.maxScore,
    accuracyPct: scored.accuracyPct,
    roundsPlayed: 1,
    roundsCorrect: scored.passed ? 1 : 0,
    durationMs: input.durationMs,
    xpEarned: scored.xpEarned,
    passed: scored.passed,
  });

  const { error: historyErr } = await auth.supabase
    .from("algo_bot_attempt_history")
    .insert({
      session_id: input.sessionId,
      user_id: auth.userId,
      game_level_id: levelRow.id,
      level_sort_order: levelRow.sort_order,
      score: scored.score,
      max_score: scored.maxScore,
      accuracy_pct: scored.accuracyPct,
      blocks_used: scored.blocksUsed,
      optimal_blocks: scored.optimalBlocks,
      blocks_expanded: scored.blocksExpanded,
      run_attempts: Math.max(1, input.runAttempts),
      steps_executed: scored.stepsExecuted,
      max_steps: config.maxSteps,
      efficiency_pct: scored.efficiencyPct,
      duration_ms: input.durationMs,
      xp_earned: scored.xpEarned,
      passed: scored.passed,
    });

  if (historyErr) {
    console.error("[algo_bot_attempt_history]", historyErr.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/games");
  revalidatePath("/dashboard/games/algo-bot");
  revalidatePath("/dashboard/game-analytics");
  invalidatePlayerGameProgress(auth.userId, "algo-bot");

  return {
    success: true,
    data: {
      score: scored.score,
      maxScore: scored.maxScore,
      accuracyPct: scored.accuracyPct,
      xpEarned: scored.xpEarned,
      totalXp: finish.totalXp,
      level: finish.level,
      leveledUp: finish.leveledUp,
      newLevelUnlocked: scored.passed,
      blocksUsed: scored.blocksUsed,
      optimalBlocks: scored.optimalBlocks,
      efficiencyPct: scored.efficiencyPct,
      runAttempts: Math.max(1, input.runAttempts),
    },
  };
}

export async function getSensorSyncLevels(): Promise<
  GameActionResult<{
    gameId: string;
    levels: SensorSyncLevelView[];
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
      "sensor-sync",
      playerLevel
    );
    if (!fetched) {
      return {
        success: false,
        error:
          "Sensor Sync is not available. Run migration 018_sensor_sync.sql in Supabase.",
      };
    }
    const views: SensorSyncLevelView[] = fetched.levels.map((l) => ({
      ...l,
      config: parseSensorSyncConfig(l.config),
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

export async function startSensorSyncSession(
  levelId: string
): Promise<
  GameActionResult<{
    sessionId: string;
    level: SensorSyncLevelView;
  }>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const levelsResult = await getSensorSyncLevels();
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
      max_score: 100,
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

export type CompleteSensorSyncInput = {
  sessionId: string;
  sensors: SensorNode[];
  simRunAttempts: number;
  durationMs: number;
};

export async function completeSensorSyncSession(
  input: CompleteSensorSyncInput
): Promise<
  GameActionResult<
    SessionCompletePayload & {
      sensorsPlaced: number;
      optimalSensors: number;
      misconfigPct: number;
      routingEfficiencyPct: number;
      simRunAttempts: number;
    }
  >
> {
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

  const config = parseSensorSyncConfig(session.config_snapshot ?? levelRow.config);

  if (input.sensors.length > config.maxSensors) {
    return { success: false, error: "Too many sensors placed." };
  }

  const scored = scoreSensorSyncSession(
    config,
    input.sensors,
    Math.max(1, input.simRunAttempts),
    input.durationMs,
    levelRow.base_xp
  );

  const finish = await finishSoloSession(auth.supabase, {
    sessionId: input.sessionId,
    userId: auth.userId,
    levelId: levelRow.id,
    levelSortOrder: levelRow.sort_order,
    score: scored.score,
    maxScore: scored.maxScore,
    accuracyPct: scored.accuracyPct,
    roundsPlayed: 1,
    roundsCorrect: scored.passed ? 1 : 0,
    durationMs: input.durationMs,
    xpEarned: scored.xpEarned,
    passed: scored.passed,
  });

  const { error: historyErr } = await auth.supabase
    .from("sensor_sync_attempt_history")
    .insert({
      session_id: input.sessionId,
      user_id: auth.userId,
      game_level_id: levelRow.id,
      level_sort_order: levelRow.sort_order,
      score: scored.score,
      max_score: scored.maxScore,
      accuracy_pct: scored.accuracyPct,
      sensors_placed: scored.sensorsPlaced,
      optimal_sensors: scored.optimalSensors,
      misconfig_pct: scored.misconfigPct,
      routing_efficiency_pct: scored.routingEfficiencyPct,
      sim_run_attempts: Math.max(1, input.simRunAttempts),
      steps_executed: scored.stepsExecuted,
      optimal_steps: config.optimalSteps,
      duration_ms: input.durationMs,
      xp_earned: scored.xpEarned,
      passed: scored.passed,
    });

  if (historyErr) {
    console.error("[sensor_sync_attempt_history]", historyErr.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/games");
  revalidatePath("/dashboard/games/sensor-sync");
  revalidatePath("/dashboard/game-analytics");
  invalidatePlayerGameProgress(auth.userId, "sensor-sync");

  return {
    success: true,
    data: {
      score: scored.score,
      maxScore: scored.maxScore,
      accuracyPct: scored.accuracyPct,
      xpEarned: scored.xpEarned,
      totalXp: finish.totalXp,
      level: finish.level,
      leveledUp: finish.leveledUp,
      newLevelUnlocked: scored.passed,
      sensorsPlaced: scored.sensorsPlaced,
      optimalSensors: scored.optimalSensors,
      misconfigPct: scored.misconfigPct,
      routingEfficiencyPct: scored.routingEfficiencyPct,
      simRunAttempts: Math.max(1, input.simRunAttempts),
    },
  };
}

export async function getCodeStackLevels(): Promise<
  GameActionResult<{
    gameId: string;
    levels: CodeStackLevelView[];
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
      "code-stack",
      playerLevel
    );
    if (!fetched) {
      return {
        success: false,
        error:
          "Code Stack is not available. Run migration 020_code_stack.sql in Supabase.",
      };
    }
    const views: CodeStackLevelView[] = fetched.levels.map((l) => ({
      ...l,
      config: parseCodeStackConfig(l.config),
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

export async function startCodeStackSession(
  levelId: string
): Promise<
  GameActionResult<{
    sessionId: string;
    level: CodeStackLevelView;
  }>
> {
  const auth = await requireStudent();
  if (!auth.success) return { success: false, error: auth.error };

  const levelsResult = await getCodeStackLevels();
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
      max_score: 100,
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

export type CompleteCodeStackInput = {
  sessionId: string;
  program: CodeStackProgramStep[];
  runAttempts: number;
  durationMs: number;
};

export async function completeCodeStackSession(
  input: CompleteCodeStackInput
): Promise<
  GameActionResult<
    SessionCompletePayload & {
      opsUsed: number;
      optimalOps: number;
      memoryEfficiencyPct: number;
      syntaxExceptionPct: number;
      runAttempts: number;
    }
  >
> {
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

  const config = parseCodeStackConfig(session.config_snapshot ?? levelRow.config);

  if (input.program.length > config.maxOps) {
    return { success: false, error: "Too many operations in program." };
  }

  const scored = scoreCodeStackSession(
    config,
    input.program,
    Math.max(1, input.runAttempts),
    input.durationMs,
    levelRow.base_xp
  );

  const finish = await finishSoloSession(auth.supabase, {
    sessionId: input.sessionId,
    userId: auth.userId,
    levelId: levelRow.id,
    levelSortOrder: levelRow.sort_order,
    score: scored.score,
    maxScore: scored.maxScore,
    accuracyPct: scored.accuracyPct,
    roundsPlayed: 1,
    roundsCorrect: scored.passed ? 1 : 0,
    durationMs: input.durationMs,
    xpEarned: scored.xpEarned,
    passed: scored.passed,
  });

  const { error: historyErr } = await auth.supabase
    .from("code_stack_attempt_history")
    .insert({
      session_id: input.sessionId,
      user_id: auth.userId,
      game_level_id: levelRow.id,
      level_sort_order: levelRow.sort_order,
      score: scored.score,
      max_score: scored.maxScore,
      accuracy_pct: scored.accuracyPct,
      ops_used: scored.opsUsed,
      optimal_ops: scored.optimalOps,
      memory_efficiency_pct: scored.memoryEfficiencyPct,
      syntax_exception_pct: scored.syntaxExceptionPct,
      exceptions_count: scored.exceptionsCount,
      run_attempts: Math.max(1, input.runAttempts),
      duration_ms: input.durationMs,
      xp_earned: scored.xpEarned,
      passed: scored.passed,
    });

  if (historyErr) {
    console.error("[code_stack_attempt_history]", historyErr.message);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/games");
  revalidatePath("/dashboard/games/code-stack");
  revalidatePath("/dashboard/game-analytics");
  invalidatePlayerGameProgress(auth.userId, "code-stack");

  return {
    success: true,
    data: {
      score: scored.score,
      maxScore: scored.maxScore,
      accuracyPct: scored.accuracyPct,
      xpEarned: scored.xpEarned,
      totalXp: finish.totalXp,
      level: finish.level,
      leveledUp: finish.leveledUp,
      newLevelUnlocked: scored.passed,
      opsUsed: scored.opsUsed,
      optimalOps: scored.optimalOps,
      memoryEfficiencyPct: scored.memoryEfficiencyPct,
      syntaxExceptionPct: scored.syntaxExceptionPct,
      runAttempts: Math.max(1, input.runAttempts),
    },
  };
}
