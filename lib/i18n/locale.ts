/** Supported UI / game locales (BCP 47 language subtags). */

export const SUPPORTED_LOCALES = ["en", "fr", "ar"] as const;

export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: AppLocale = "en";

export const LOCALE_LABELS: Record<AppLocale, string> = {
  en: "English",
  fr: "Français",
  ar: "العربية",
};

export function normalizeLocale(raw: string | null | undefined): AppLocale {
  if (!raw) return DEFAULT_LOCALE;
  const base = raw.split("-")[0].toLowerCase();
  if (base === "es") return DEFAULT_LOCALE;
  if ((SUPPORTED_LOCALES as readonly string[]).includes(base)) {
    return base as AppLocale;
  }
  return DEFAULT_LOCALE;
}

export type LocalizedCopy = {
  title?: string;
  description?: string;
};

export function pickLocalizedString(
  i18n: Partial<Record<AppLocale, LocalizedCopy>> | null | undefined,
  locale: AppLocale,
  fallback: string
): string {
  return i18n?.[locale]?.title ?? i18n?.[DEFAULT_LOCALE]?.title ?? fallback;
}

export function pickLocalizedDescription(
  i18n: Partial<Record<AppLocale, LocalizedCopy>> | null | undefined,
  locale: AppLocale,
  fallback: string | null
): string | null {
  const v =
    i18n?.[locale]?.description ??
    i18n?.[DEFAULT_LOCALE]?.description ??
    fallback;
  return v ?? null;
}

export function readConfigI18n(
  config: unknown
): Partial<Record<AppLocale, LocalizedCopy>> | undefined {
  if (!config || typeof config !== "object") return undefined;
  const i18n = (config as Record<string, unknown>).i18n;
  if (!i18n || typeof i18n !== "object") return undefined;
  return i18n as Partial<Record<AppLocale, LocalizedCopy>>;
}
