import { createClient } from "@/lib/supabase/server";
import { normalizeLocale } from "@/lib/i18n/locale";
import type { Profile } from "@/lib/types";
import type { User } from "@supabase/supabase-js";

/**
 * Loads profile from public.profiles. Does not auto-create rows (students are provisioned).
 */
export async function getProfile(user: User): Promise<Profile> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error(
      "No profile found for this account. Students must be enrolled by a school administrator before signing in."
    );
  }

  return {
    ...(data as Profile),
    preferred_locale: normalizeLocale(
      (data as Profile & { preferred_locale?: string }).preferred_locale
    ),
  };
}
