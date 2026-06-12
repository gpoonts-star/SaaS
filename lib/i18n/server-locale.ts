import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/locale";
import {
  getPlatformMessages,
  type PlatformMessages,
} from "@/lib/i18n/platform-messages";

const LOCALE_COOKIE = "preferred_locale";

export type ServerLocaleBundle = {
  locale: AppLocale;
  messages: PlatformMessages;
  isRtl: boolean;
};

export async function getServerLocale(): Promise<ServerLocaleBundle> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    const locale = normalizeLocale(cookieLocale);
    return { locale, messages: getPlatformMessages(locale), isRtl: locale === "ar" };
  }

  const profile = await getProfile(user).catch(() => null);
  const locale = normalizeLocale(profile?.preferred_locale);
  return {
    locale,
    messages: getPlatformMessages(locale),
    isRtl: locale === "ar",
  };
}
