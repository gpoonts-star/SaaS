"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { normalizeLocale, SUPPORTED_LOCALES, type AppLocale } from "@/lib/i18n/locale";
import type { Profile } from "@/lib/types";

export type ProfileActionResult =
  | { success: true; profile: Profile }
  | { success: false; error: string };

export type MyProfileUpdate = {
  full_name: string;
  avatar_url?: string | null;
  preferred_locale?: AppLocale;
};

/** Any role: update own display name and avatar (RLS + DB trigger lock role/tenant/email). */
export async function updateMyProfile(
  input: MyProfileUpdate
): Promise<ProfileActionResult> {
  if (!input.full_name?.trim()) {
    return { success: false, error: "Full name is required." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  const current = await getProfile(user).catch(() => null);
  if (!current) {
    return {
      success: false,
      error: "No profile found. Your account must be created by your school.",
    };
  }

  const locale = input.preferred_locale
    ? normalizeLocale(input.preferred_locale)
    : normalizeLocale(current.preferred_locale);

  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: input.full_name.trim(),
      avatar_url: input.avatar_url ?? current.avatar_url,
      preferred_locale: locale,
    })
    .eq("id", user.id)
    .select("*")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Failed to update profile." };
  }

  await supabase.auth.updateUser({
    data: { full_name: input.full_name.trim() },
  });

  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard", "layout");

  return { success: true, profile: data as Profile };
}

export async function loadCurrentProfile(): Promise<ProfileActionResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { success: false, error: "Not authenticated." };
  }

  try {
    const profile = await getProfile(user);
    return { success: true, profile };
  } catch (e) {
    const message =
      e instanceof Error
        ? e.message
        : "No profile found. Contact your school administrator.";
    return { success: false, error: message };
  }
}
