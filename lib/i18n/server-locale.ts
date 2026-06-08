import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/locale";
import {
  getPlatformMessages,
  type PlatformMessages,
} from "@/lib/i18n/platform-messages";

export type ServerLocaleBundle = {
  locale: AppLocale;
  messages: PlatformMessages;
  isRtl: boolean;
};

export async function getServerLocale(): Promise<ServerLocaleBundle> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const locale: AppLocale = "en";
    return { locale, messages: getPlatformMessages(locale), isRtl: false };
  }

  const profile = await getProfile(user).catch(() => null);
  const locale = normalizeLocale(profile?.preferred_locale);
  return {
    locale,
    messages: getPlatformMessages(locale),
    isRtl: locale === "ar",
  };
}
