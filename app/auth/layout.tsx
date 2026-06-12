import { cookies } from "next/headers";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { normalizeLocale, type AppLocale } from "@/lib/i18n/locale";
import { getPlatformMessages } from "@/lib/i18n/platform-messages";

const LOCALE_COOKIE = "preferred_locale";

export default async function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const raw = cookieStore.get(LOCALE_COOKIE)?.value;
  const locale: AppLocale = raw ? normalizeLocale(raw) : "en";
  const messages = getPlatformMessages(locale);
  const isRtl = locale === "ar";

  return (
    <LocaleProvider locale={locale} messages={messages}>
      <div dir={isRtl ? "rtl" : "ltr"} lang={locale}>
        {children}
      </div>
    </LocaleProvider>
  );
}
