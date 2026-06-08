"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/locale";
import type { Profile } from "@/lib/types";

export type LocaleActionResult =
  | { success: true; locale: AppLocale; profile: Profile }
  | { success: false; error: string };

export async function setPreferredLocale(
  locale: string
): Promise<LocaleActionResult> {
  const next = normalizeLocale(locale);
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  const current = await getProfile(user).catch(() => null);
  if (!current) {
    return { success: false, error: "Profile not found." };
  }

  const { data, error } = await supabase
    .from("profiles")
    .update({ preferred_locale: next })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Could not update language." };
  }

  revalidatePath("/dashboard", "layout");

  return {
    success: true,
    locale: next,
    profile: { ...(data as Profile), preferred_locale: next },
  };
}
