"use server";

import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import {
  buildAppAssistantSystemPrompt,
  buildPageContext,
} from "@/lib/ai/app-assistant-context";
import { mistralChatComplete, type MistralChatMessage } from "@/lib/ai/mistral";
import {
  type MindGameSlug,
} from "@/lib/games/coach-knowledge";
import { normalizeLocale } from "@/lib/i18n/locale";
import type { UserRole } from "@/lib/types";

export type GameCoachActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type CoachChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const GAME_TITLES: Record<MindGameSlug, string> = {
  "stroop-flex": "Stroop Flex",
  "spatial-rotation": "Spatial Rotation Grid",
  "algo-bot": "Algo-Bot",
  "sensor-sync": "Sensor Sync",
  "code-stack": "Code Stack",
};

async function requireAuthenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { success: false as const, error: "Not authenticated." };

  const profile = await getProfile(user).catch(() => null);
  if (!profile) return { success: false as const, error: "Profile not found." };

  return {
    success: true as const,
    locale: normalizeLocale(profile.preferred_locale),
    role: profile.role as UserRole,
  };
}

export async function askGameCoach(input: {
  messages: CoachChatMessage[];
  currentGameSlug: MindGameSlug | null;
  pathname?: string;
}): Promise<GameCoachActionResult<{ reply: string }>> {
  const auth = await requireAuthenticatedUser();
  if (!auth.success) return { success: false, error: auth.error };

  const apiKey = process.env.MISTRAL_API_KEY;
  if (!apiKey) {
    return { success: false, error: "Assistant is not configured (MISTRAL_API_KEY)." };
  }

  const trimmed = input.messages.filter((m) => m.content.trim());
  if (trimmed.length === 0) {
    return { success: false, error: "Please type a question." };
  }

  const lastUser = [...trimmed].reverse().find((m) => m.role === "user");
  if (!lastUser) {
    return { success: false, error: "Please type a question." };
  }

  const history = trimmed.slice(-12);
  const gameTitle = input.currentGameSlug
    ? GAME_TITLES[input.currentGameSlug]
    : null;

  const system = buildAppAssistantSystemPrompt({
    locale: auth.locale,
    role: auth.role,
    pageContext: buildPageContext(input.pathname ?? ""),
    currentGameSlug: input.currentGameSlug,
    gameTitle,
  });

  const mistralMessages: MistralChatMessage[] = [
    { role: "system", content: system },
    ...history.map((m) => ({
      role: m.role,
      content: m.content.slice(0, 4000),
    })),
  ];

  try {
    const reply = await mistralChatComplete({
      apiKey,
      model: "mistral-small-latest",
      messages: mistralMessages,
      temperature: 0.55,
      maxTokens: 700,
      jsonMode: false,
    });
    return { success: true, data: { reply: reply.trim() } };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Could not reach the assistant.",
    };
  }
}
