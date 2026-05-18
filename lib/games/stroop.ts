/** Stroop Flex — client-side round generation (validated server-side on submit). */

export const STROOP_COLOR_DEFS = {
  red: { label: "Red", hex: "#dc2626", word: "RED" },
  blue: { label: "Blue", hex: "#2563eb", word: "BLUE" },
  green: { label: "Green", hex: "#16a34a", word: "GREEN" },
  yellow: { label: "Yellow", hex: "#ca8a04", word: "YELLOW" },
  purple: { label: "Purple", hex: "#9333ea", word: "PURPLE" },
  orange: { label: "Orange", hex: "#ea580c", word: "ORANGE" },
} as const;

export type StroopColorKey = keyof typeof STROOP_COLOR_DEFS;

export type StroopLevelConfig = {
  rounds: number;
  timePerRoundMs: number;
  congruentPercent: number;
  colorKeys: StroopColorKey[];
};

export type StroopRound = {
  index: number;
  wordKey: StroopColorKey;
  inkKey: StroopColorKey;
  isCongruent: boolean;
  choices: StroopColorKey[];
};

export function parseStroopConfig(raw: unknown): StroopLevelConfig {
  const o = raw as Record<string, unknown>;
  const colorKeys = Array.isArray(o.colorKeys)
    ? (o.colorKeys as string[]).filter(
        (k): k is StroopColorKey => k in STROOP_COLOR_DEFS
      )
    : (["red", "blue", "green", "yellow"] as StroopColorKey[]);

  return {
    rounds: Math.min(30, Math.max(3, Number(o.rounds) || 10)),
    timePerRoundMs: Math.min(8000, Math.max(1200, Number(o.timePerRoundMs) || 3000)),
    congruentPercent: Math.min(100, Math.max(0, Number(o.congruentPercent) ?? 50)),
    colorKeys: colorKeys.length >= 3 ? colorKeys : ["red", "blue", "green", "yellow"],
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
