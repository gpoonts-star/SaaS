/** Spatial Rotation Grid — pattern as bitmask, mental rotation rounds. */

export type RotationDeg = 90 | 180 | 270;

export type SpatialLevelConfig = {
  rounds: number;
  timePerRoundMs: number;
  gridSize: 3 | 4;
  filledCellsMin: number;
  filledCellsMax: number;
  rotations: RotationDeg[];
};

export type SpatialRound = {
  index: number;
  referenceMask: number;
  gridSize: number;
  targetRotation: RotationDeg;
  options: { mask: number; label: string }[];
  correctIndex: number;
};

export function parseSpatialConfig(raw: unknown): SpatialLevelConfig {
  const o = raw as Record<string, unknown>;
  const gridSize = Number(o.gridSize) === 4 ? 4 : 3;
  const rotations = (Array.isArray(o.rotations) ? o.rotations : [90, 180, 270])
    .map((r) => Number(r))
    .filter((r): r is RotationDeg => r === 90 || r === 180 || r === 270);

  return {
    rounds: Math.min(24, Math.max(4, Number(o.rounds) || 10)),
    timePerRoundMs: Math.min(8000, Math.max(1500, Number(o.timePerRoundMs) || 3500)),
    gridSize,
    filledCellsMin: Math.max(3, Number(o.filledCellsMin) || 4),
    filledCellsMax: Math.min(
      gridSize * gridSize - 1,
      Math.max(Number(o.filledCellsMin) || 4, Number(o.filledCellsMax) || 7)
    ),
    rotations: rotations.length > 0 ? rotations : [90, 180, 270],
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

export function maskToCells(mask: number, size: number): boolean[] {
  const n = size * size;
  return Array.from({ length: n }, (_, i) => Boolean(mask & (1 << i)));
}

export function cellsToMask(cells: boolean[]): number {
  let mask = 0;
  for (let i = 0; i < cells.length; i++) {
    if (cells[i]) mask |= 1 << i;
  }
  return mask;
}

export function rotateMask(
  mask: number,
  size: number,
  degrees: RotationDeg
): number {
  const cells = maskToCells(mask, size);
  const out = new Array(size * size).fill(false);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!cells[r * size + c]) continue;
      let nr = r;
      let nc = c;
      if (degrees === 90) {
        nr = c;
        nc = size - 1 - r;
      } else if (degrees === 180) {
        nr = size - 1 - r;
        nc = size - 1 - c;
      } else {
        nr = size - 1 - c;
        nc = r;
      }
      out[nr * size + nc] = true;
    }
  }
  return cellsToMask(out);
}

function randomPattern(size: number, minFilled: number, maxFilled: number): number {
  const n = size * size;
  const count =
    minFilled + Math.floor(Math.random() * (maxFilled - minFilled + 1));
  const indices = shuffle(Array.from({ length: n }, (_, i) => i)).slice(0, count);
  const cells = new Array(n).fill(false);
  indices.forEach((i) => {
    cells[i] = true;
  });
  return cellsToMask(cells);
}

function mutateMask(mask: number, size: number): number {
  const cells = maskToCells(mask, size);
  const n = size * size;
  const filled = cells.map((v, i) => (v ? i : -1)).filter((i) => i >= 0);
  const empty = cells.map((v, i) => (!v ? i : -1)).filter((i) => i >= 0);
  if (filled.length > 0 && empty.length > 0 && Math.random() > 0.3) {
    const from = filled[Math.floor(Math.random() * filled.length)];
    const to = empty[Math.floor(Math.random() * empty.length)];
    cells[from] = false;
    cells[to] = true;
  } else if (filled.length > 1) {
    const i = Math.floor(Math.random() * filled.length);
    cells[filled[i]] = false;
  }
  return cellsToMask(cells);
}

export function generateSpatialRounds(config: SpatialLevelConfig): SpatialRound[] {
  const rounds: SpatialRound[] = [];
  for (let index = 0; index < config.rounds; index++) {
    const referenceMask = randomPattern(
      config.gridSize,
      config.filledCellsMin,
      config.filledCellsMax
    );
    const targetRotation =
      config.rotations[Math.floor(Math.random() * config.rotations.length)];

    const correctMask = rotateMask(referenceMask, config.gridSize, targetRotation);

    const wrongRot = shuffle(
      config.rotations.filter((r) => r !== targetRotation)
    )[0] ?? 90;
    const distractors = [
      rotateMask(referenceMask, config.gridSize, wrongRot),
      mutateMask(correctMask, config.gridSize),
      mutateMask(referenceMask, config.gridSize),
    ];

    const options = shuffle([
      { mask: correctMask, label: `${targetRotation}°` },
      ...distractors.slice(0, 3).map((mask, i) => ({
        mask,
        label: ["Alt", "Mirror", "Shift"][i] ?? "?",
      })),
    ]);

    const correctIndex = options.findIndex((o) => o.mask === correctMask);

    rounds.push({
      index,
      referenceMask,
      gridSize: config.gridSize,
      targetRotation,
      options,
      correctIndex: correctIndex >= 0 ? correctIndex : 0,
    });
  }
  return rounds;
}

export function scoreSpatialSession(
  roundsCorrect: number,
  roundsPlayed: number,
  config: SpatialLevelConfig,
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
