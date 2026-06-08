import { createClient } from "@/lib/supabase/server";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/locale";

export async function getUserLocale(userId: string): Promise<AppLocale> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("preferred_locale")
    .eq("id", userId)
    .maybeSingle();

  return normalizeLocale(data?.preferred_locale ?? null);
}
