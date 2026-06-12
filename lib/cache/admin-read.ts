import { createAdminClient } from "@/lib/supabase/admin";
import type { UserRole } from "@/lib/types";

/** Service-role reads for shared catalog cache (server-only). */
export function getAdminReadClient() {
  return createAdminClient();
}

export function cacheReadsEnabled(): boolean {
  return Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export type QuizTopicRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  question_count: number;
  question_duration_sec: number;
  created_by: string | null;
};

export type GameRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  play_mode: string;
  icon_key: string | null;
  config: unknown;
  sort_order: number;
};

export type GameLevelRow = {
  id: string;
  game_id: string;
  sort_order: number;
  title: string;
  description: string | null;
  config: unknown;
  base_xp: number;
  min_player_level: number;
  is_active: boolean;
};

export type XpThresholdRow = {
  level: number;
  xp_required: number;
};

export async function readQuizTopicsFromDb(): Promise<QuizTopicRow[]> {
  const supabase = getAdminReadClient();
  const { data, error } = await supabase
    .from("quiz_topics")
    .select(
      "id, slug, title, description, category, question_count, question_duration_sec, created_by"
    )
    .eq("is_active", true)
    .order("category")
    .order("sort_order");

  if (error) throw new Error(error.message);
  return (data ?? []) as QuizTopicRow[];
}

export async function readSoloGamesFromDb(): Promise<GameRow[]> {
  const supabase = getAdminReadClient();
  const { data, error } = await supabase
    .from("games")
    .select("id, slug, title, description, play_mode, icon_key, config, sort_order")
    .eq("is_active", true)
    .eq("play_mode", "solo")
    .order("sort_order");

  if (error) throw new Error(error.message);
  return (data ?? []) as GameRow[];
}

export async function readGameBySlugFromDb(slug: string) {
  const supabase = getAdminReadClient();
  const { data, error } = await supabase
    .from("games")
    .select("id, slug, title, description, play_mode, icon_key, config, sort_order")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return data as GameRow | null;
}

export async function readGameLevelsFromDb(gameId: string): Promise<GameLevelRow[]> {
  const supabase = getAdminReadClient();
  const { data, error } = await supabase
    .from("game_levels")
    .select(
      "id, game_id, sort_order, title, description, config, base_xp, min_player_level, is_active"
    )
    .eq("game_id", gameId)
    .eq("is_active", true)
    .order("sort_order");

  if (error) throw new Error(error.message);
  return (data ?? []) as GameLevelRow[];
}

export async function readXpThresholdsFromDb(): Promise<XpThresholdRow[]> {
  const supabase = getAdminReadClient();
  const { data, error } = await supabase
    .from("xp_level_thresholds")
    .select("level, xp_required")
    .order("level");

  if (error) throw new Error(error.message);
  return (data ?? []) as XpThresholdRow[];
}

export type LiveQuizSessionRow = {
  id: string;
  class_id: string;
  topic_id: string;
  host_teacher_id: string;
  status: string;
  allow_offline: boolean;
  current_question_index: number;
  join_code: string;
  created_at: string;
};

export async function readLiveQuizSessionsForActor(
  userId: string,
  role: UserRole
): Promise<LiveQuizSessionRow[]> {
  const supabase = getAdminReadClient();

  let query = supabase
    .from("live_quiz_sessions")
    .select(
      "id, class_id, topic_id, host_teacher_id, status, allow_offline, current_question_index, join_code, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(40);

  if (role === "teacher") {
    query = query.eq("host_teacher_id", userId);
  } else if (role === "student") {
    const { data: enrollments } = await supabase
      .from("class_enrollments")
      .select("class_id")
      .eq("student_id", userId);
    const classIds = (enrollments ?? []).map((e) => e.class_id);
    if (classIds.length === 0) return [];
    query = query.in("class_id", classIds);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as LiveQuizSessionRow[];
}
