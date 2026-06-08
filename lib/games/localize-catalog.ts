import {
  readConfigI18n,
  pickLocalizedDescription,
  pickLocalizedString,
  type AppLocale,
} from "@/lib/i18n/locale";

type GameRow = {
  title: string;
  description: string | null;
  config: unknown;
};

type LevelRow = {
  title: string;
  description: string | null;
  config: unknown;
};

export function localizeGameCopy(row: GameRow, locale: AppLocale) {
  const i18n = readConfigI18n(row.config);
  return {
    title: pickLocalizedString(i18n, locale, row.title),
    description: pickLocalizedDescription(i18n, locale, row.description),
  };
}

export function localizeLevelCopy(row: LevelRow, locale: AppLocale) {
  const i18n = readConfigI18n(row.config);
  return {
    title: pickLocalizedString(i18n, locale, row.title),
    description: pickLocalizedDescription(i18n, locale, row.description),
  };
}
