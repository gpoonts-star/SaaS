"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/locale";
import type { Profile } from "@/lib/types";

const LOCALE_COOKIE = "preferred_locale";

export type LocaleActionResult =
  | { success: true; locale: AppLocale; profile?: Profile; guest?: boolean }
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
    const cookieStore = await cookies();
    cookieStore.set(LOCALE_COOKIE, next, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });
    revalidatePath("/auth");
    return { success: true, locale: next, guest: true };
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
