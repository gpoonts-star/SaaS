"use server";

import { revalidatePath } from "next/cache";
import { invalidateGameCatalog } from "@/lib/cache/invalidate";
import { getSoloGamesCached } from "@/lib/cache/catalog-cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { normalizeLocale } from "@/lib/i18n/locale";
import { localizeGameCopy, localizeLevelCopy } from "@/lib/games/localize-catalog";
import { mistralChatComplete } from "@/lib/ai/mistral";
import { parseAlgoConfig } from "@/lib/games/algo-bot";
import { parseSensorSyncConfig } from "@/lib/games/sensor-sync";
import { parseCodeStackConfig } from "@/lib/games/code-stack";
import { parseSpatialConfig } from "@/lib/games/spatial-rotation";
import { parseStroopConfig } from "@/lib/games/stroop";

export type GameActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

type TeacherAuthOk = {
  success: true;
  supabase: Awaited<ReturnType<typeof createClient>>;
  userId: string;
  locale: ReturnType<typeof normalizeLocale>;
};

async function requireTeacher(): Promise<TeacherAuthOk | { success: false; error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false, error: "Not authenticated." };

  const profile = await getProfile(user).catch(() => null);
  if (!profile || (profile.role !== "teacher" && profile.role !== "tenant_admin" && profile.role !== "super_admin")) {
    return { success: false, error: "Only teachers can create AI levels." };
  }

  const locale = normalizeLocale(profile.preferred_locale);
  return { success: true, supabase, userId: user.id, locale };
}

export type AiGameOption = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  icon_key: string | null;
};

export async function listAiLevelGames(): Promise<GameActionResult<AiGameOption[]>> {
  const auth = await requireTeacher();
  if (!auth.success) return { success: false, error: auth.error };

  const { supabase, locale } = auth;
  const cached = await getSoloGamesCached();
  if (cached !== null) {
    const games = cached.map((g) => {
      const copy = localizeGameCopy(g, locale);
      return {
        id: g.id,
        slug: g.slug,
        title: copy.title,
        description: copy.description,
        icon_key: g.icon_key,
      };
    });
    return { success: true, data: games };
  }

  const { data, error } = await supabase
    .from("games")
    .select("id, slug, title, description, icon_key, config")
    .eq("is_active", true)
    .eq("play_mode", "solo")
    .order("sort_order");

  if (error) return { success: false, error: error.message };

  const games = (data ?? []).map((g) => {
    const copy = localizeGameCopy(g, locale);
    return {
      id: g.id,
      slug: g.slug,
      title: copy.title,
      description: copy.description,
      icon_key: g.icon_key,
    };
  });
  return { success: true, data: games };
}

type LevelContextRow = {
  sort_order: number;
  title: string;
  description: string | null;
  config: unknown;
  base_xp: number;
  min_player_level: number;
};

async function getLevelContext(gameId: string, limit = 6): Promise<LevelContextRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("game_levels")
    .select("sort_order, title, description, config, base_xp, min_player_level")
    .eq("game_id", gameId)
    .eq("is_active", true)
    .order("sort_order", { ascending: false })
    .limit(limit);
  if (error) throw new Error(error.message);
  return (data ?? []) as LevelContextRow[];
}

function gameSchemaHint(slug: string) {
  switch (slug) {
    case "algo-bot":
      return {
        requiredKeys: [
          "gridWidth",
          "gridHeight",
          "start",
          "startDir",
          "goal",
          "obstacles",
          "maxBlocks",
          "optimalBlocks",
          "maxSteps",
        ],
      };
    case "sensor-sync":
      return {
        requiredKeys: [
          "gridWidth",
          "gridHeight",
          "start",
          "startDir",
          "targetBayColor",
          "cargoBays",
          "obstacles",
          "cellColors",
          "cellDistances",
          "maxSensors",
          "optimalSensors",
          "optimalSteps",
          "maxSteps",
        ],
      };
    case "code-stack":
      return {
        requiredKeys: [
          "incomingStream",
          "targetOutput",
          "mode",
          "maxOps",
          "optimalOps",
          "maxStructureSize",
        ],
      };
    case "spatial-rotation":
      return {
        requiredKeys: [
          "rounds",
          "timePerRoundMs",
          "gridSize",
          "filledCellsMin",
          "filledCellsMax",
          "rotations",
        ],
      };
    case "stroop-flex":
      return {
        requiredKeys: [
          "rounds",
          "timePerRoundMs",
          "congruentPercent",
          "colorKeys",
          "locale",
        ],
      };
    default:
      return { requiredKeys: [] as string[] };
  }
}

function validateConfig(slug: string, config: unknown) {
  // parse*() functions normalize, but we use them as a sanity check that keys are plausible.
  switch (slug) {
    case "algo-bot":
      return parseAlgoConfig(config);
    case "sensor-sync":
      return parseSensorSyncConfig(config);
    case "code-stack":
      return parseCodeStackConfig(config);
    case "spatial-rotation":
      return parseSpatialConfig(config);
    case "stroop-flex":
      return parseStroopConfig(config, "en");
    default:
      return config;
  }
}

export type CreateAiLevelInput = {
  gameSlug: string;
  teacherPrompt: string;
};

export type CreateAiLevelResult = {
  levelId: string;
  sort_order: number;
  title: string;
  description: string | null;
};

export async function createAiLevel(
  input: CreateAiLevelInput
): Promise<GameActionResult<CreateAiLevelResult>> {
  const auth = await requireTeacher();
  if (!auth.success) return { success: false, error: auth.error };

  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    return {
      success: false,
      error:
        "Missing MISTRAL_API_KEY. Add it to your environment (e.g. .env.local) and restart the dev server.",
    };
  }

  const { supabase, locale } = auth;
  const gameSlug = input.gameSlug;
  const teacherPrompt = input.teacherPrompt.trim();
  if (!teacherPrompt) return { success: false, error: "Please describe the level in a few words." };

  const { data: game, error: gameErr } = await supabase
    .from("games")
    .select("id, slug, title, description, config")
    .eq("slug", gameSlug)
    .eq("is_active", true)
    .maybeSingle();

  if (gameErr) return { success: false, error: gameErr.message };
  if (!game) return { success: false, error: "Game not found." };

  const levelRows = await getLevelContext(game.id, 6);
  const examples = levelRows
    .slice(0, 4)
    .reverse()
    .map((l) => {
      const copy = localizeLevelCopy(l, locale);
      return {
        sort_order: l.sort_order,
        title: copy.title,
        description: copy.description,
        base_xp: l.base_xp,
        min_player_level: l.min_player_level,
        config: l.config,
      };
    });

  const { data: maxRow } = await supabase
    .from("game_levels")
    .select("sort_order")
    .eq("game_id", game.id)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const nextSort = (maxRow?.sort_order ?? 0) + 1;
  const schemaHint = gameSchemaHint(gameSlug);

  const system = [
    "You generate NEW mind-game levels as strict JSON only.",
    "Use the teacher description and the example levels as style + schema context.",
    "Output must be a single JSON object with keys:",
    '  "title": string,',
    '  "description": string,',
    '  "base_xp": number (20..200),',
    '  "min_player_level": number (1..99),',
    '  "config": object,',
    "",
    "The config MUST keep the same shape as the examples for this game slug.",
    "The config MUST include i18n for title/description inside config.i18n with locales en/fr/ar:",
    '  config.i18n = { en: {title, description}, fr: {title, description}, ar: {title, description} }',
    "Keep text short and classroom-friendly.",
    "",
    `Game slug: ${gameSlug}`,
    `Required config keys for this slug: ${schemaHint.requiredKeys.join(", ") || "(see examples)"}`,
  ].join("\n");

  const userMsg = JSON.stringify(
    {
      teacherPrompt,
      nextSortOrder: nextSort,
      examples,
    },
    null,
    2
  );

  let content: string;
  try {
    content = await mistralChatComplete({
      apiKey,
      model: "mistral-small-latest",
      messages: [
        { role: "system", content: system },
        { role: "user", content: userMsg },
      ],
      temperature: 0.35,
      maxTokens: 1600,
    });
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Mistral request failed.",
    };
  }

  let parsed: any;
  try {
    parsed = JSON.parse(content);
  } catch {
    return {
      success: false,
      error: "AI returned non-JSON. Try again with a slightly longer description.",
    };
  }

  const title = String(parsed.title ?? "").trim();
  const description = String(parsed.description ?? "").trim();
  const base_xp = Number(parsed.base_xp ?? 60);
  const min_player_level = Number(parsed.min_player_level ?? 1);
  const config = parsed.config;

  if (!title) return { success: false, error: "AI output missing title." };
  if (!config || typeof config !== "object") return { success: false, error: "AI output missing config." };

  try {
    validateConfig(gameSlug, config);
  } catch (e) {
    return {
      success: false,
      error:
        "Generated level config did not match the game schema. Try adding 1–2 extra constraints (grid size, difficulty, etc.).",
    };
  }

  const { data: inserted, error: insErr } = await supabase
    .from("game_levels")
    .insert({
      game_id: game.id,
      sort_order: nextSort,
      title,
      description: description || null,
      config,
      base_xp: Math.min(200, Math.max(20, base_xp || 60)),
      min_player_level: Math.min(99, Math.max(1, min_player_level || 1)),
      is_active: true,
    })
    .select("id, sort_order, title, description")
    .single();

  if (insErr) return { success: false, error: insErr.message };

  revalidatePath(`/dashboard/games/${gameSlug}`);
  revalidatePath(`/dashboard/games/${gameSlug}/play`);
  revalidatePath("/dashboard/games");
  invalidateGameCatalog(gameSlug);

  return {
    success: true,
    data: {
      levelId: inserted.id,
      sort_order: inserted.sort_order,
      title: inserted.title,
      description: inserted.description,
    },
  };
}

