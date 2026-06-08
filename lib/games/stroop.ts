/** Stroop Flex — client-side round generation (validated server-side on submit). */

import {
  DEFAULT_LOCALE,
  type AppLocale,
  normalizeLocale,
} from "@/lib/i18n/locale";

export type StroopColorDef = {
  label: string;
  hex: string;
  word: string;
};

export const STROOP_COLOR_KEYS = [
  "red",
  "blue",
  "green",
  "yellow",
  "purple",
  "orange",
] as const;

export type StroopColorKey = (typeof STROOP_COLOR_KEYS)[number];

const COLOR_HEX: Record<StroopColorKey, string> = {
  red: "#dc2626",
  blue: "#2563eb",
  green: "#16a34a",
  yellow: "#ca8a04",
  purple: "#9333ea",
  orange: "#ea580c",
};

const COLOR_I18N: Record<
  AppLocale,
  Record<StroopColorKey, { label: string; word: string }>
> = {
  en: {
    red: { label: "Red", word: "RED" },
    blue: { label: "Blue", word: "BLUE" },
    green: { label: "Green", word: "GREEN" },
    yellow: { label: "Yellow", word: "YELLOW" },
    purple: { label: "Purple", word: "PURPLE" },
    orange: { label: "Orange", word: "ORANGE" },
  },
  fr: {
    red: { label: "Rouge", word: "ROUGE" },
    blue: { label: "Bleu", word: "BLEU" },
    green: { label: "Vert", word: "VERT" },
    yellow: { label: "Jaune", word: "JAUNE" },
    purple: { label: "Violet", word: "VIOLET" },
    orange: { label: "Orange", word: "ORANGE" },
  },
  ar: {
    red: { label: "أحمر", word: "أحمر" },
    blue: { label: "أزرق", word: "أزرق" },
    green: { label: "أخضر", word: "أخضر" },
    yellow: { label: "أصفر", word: "أصفر" },
    purple: { label: "بنفسجي", word: "بنفسجي" },
    orange: { label: "برتقالي", word: "برتقالي" },
  },
};

/** @deprecated Use getStroopColorDefs(locale) */
export const STROOP_COLOR_DEFS = getStroopColorDefs(DEFAULT_LOCALE);

export type StroopColorDefsMap = Record<StroopColorKey, StroopColorDef>;

export function getStroopColorDefs(locale: AppLocale): StroopColorDefsMap {
  const loc = COLOR_I18N[locale] ?? COLOR_I18N[DEFAULT_LOCALE];
  const defs = {} as StroopColorDefsMap;
  for (const key of STROOP_COLOR_KEYS) {
    defs[key] = {
      ...loc[key],
      hex: COLOR_HEX[key],
    };
  }
  return defs;
}

export function isStroopColorKey(k: string): k is StroopColorKey {
  return (STROOP_COLOR_KEYS as readonly string[]).includes(k);
}

export type StroopLevelConfig = {
  rounds: number;
  timePerRoundMs: number;
  congruentPercent: number;
  colorKeys: StroopColorKey[];
  locale?: AppLocale;
};

export type StroopRound = {
  index: number;
  wordKey: StroopColorKey;
  inkKey: StroopColorKey;
  isCongruent: boolean;
  choices: StroopColorKey[];
};

export function parseStroopConfig(
  raw: unknown,
  locale?: AppLocale
): StroopLevelConfig {
  const o = raw as Record<string, unknown>;
  const loc = normalizeLocale(
    (typeof o.locale === "string" ? o.locale : undefined) ?? locale
  );
  const defs = getStroopColorDefs(loc);
  const colorKeys = Array.isArray(o.colorKeys)
    ? (o.colorKeys as string[]).filter((k): k is StroopColorKey => k in defs)
    : (["red", "blue", "green", "yellow"] as StroopColorKey[]);

  return {
    rounds: Math.min(30, Math.max(3, Number(o.rounds) || 10)),
    timePerRoundMs: Math.min(8000, Math.max(1200, Number(o.timePerRoundMs) || 3000)),
    congruentPercent: Math.min(100, Math.max(0, Number(o.congruentPercent) ?? 50)),
    colorKeys: colorKeys.length >= 3 ? colorKeys : ["red", "blue", "green", "yellow"],
    locale: loc,
  };
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function generateStroopRounds(config: StroopLevelConfig): StroopRound[] {
  const { rounds, congruentPercent, colorKeys } = config;
  const congruentCount = Math.round((rounds * congruentPercent) / 100);
  const flags = shuffle([
    ...Array(congruentCount).fill(true),
    ...Array(rounds - congruentCount).fill(false),
  ]);

  return flags.map((isCongruent, index) => {
    const wordKey = colorKeys[Math.floor(Math.random() * colorKeys.length)];
    let inkKey = wordKey;
    if (!isCongruent) {
      const others = colorKeys.filter((k) => k !== wordKey);
      inkKey = others[Math.floor(Math.random() * others.length)];
    }
    const choices = shuffle([...colorKeys]).slice(0, Math.min(4, colorKeys.length));
    if (!choices.includes(inkKey)) {
      choices[0] = inkKey;
    }
    return {
      index,
      wordKey,
      inkKey,
      isCongruent,
      choices: shuffle(choices),
    };
  });
}

export function scoreStroopSession(
  roundsCorrect: number,
  roundsPlayed: number,
  config: StroopLevelConfig,
  baseXp: number
): { score: number; maxScore: number; accuracyPct: number; xpEarned: number } {
  const maxScore = config.rounds * 100;
  const accuracyPct =
    roundsPlayed > 0 ? Math.round((roundsCorrect / roundsPlayed) * 100) : 0;
  const score = Math.round((roundsCorrect / config.rounds) * maxScore);
  const performance = roundsCorrect / Math.max(1, config.rounds);
  const xpEarned = Math.round(baseXp * (0.4 + 0.6 * performance));
  return { score, maxScore, accuracyPct, xpEarned };
}
