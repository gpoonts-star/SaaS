/** Sensor Sync: place IF Color / IF Distance nodes to route a delivery robot. */

export type Direction = 0 | 1 | 2 | 3; // N E S W

export type SensorKind = "if_color" | "if_distance";

export type SensorNode = {
  id: string;
  x: number;
  y: number;
  kind: SensorKind;
  /** For if_color — must match cell color at (x,y). */
  matchColor?: string;
  /** For if_distance — fires when cell distance reading <= this value. */
  matchDistanceMax?: number;
  /** Direction applied when this sensor fires (reactive turn). */
  outputDir: Direction;
};

export type CargoBay = {
  pos: [number, number];
  color: string;
};

export type SensorSyncLevelConfig = {
  gridWidth: number;
  gridHeight: number;
  start: [number, number];
  startDir: Direction;
  targetBayColor: string;
  cargoBays: CargoBay[];
  obstacles: [number, number][];
  /** Sparse map "x,y" -> color name */
  cellColors: Record<string, string>;
  /** Sparse map "x,y" -> distance reading (for IF Distance) */
  cellDistances: Record<string, number>;
  maxSensors: number;
  optimalSensors: number;
  optimalSteps: number;
  maxSteps: number;
};

export type SensorEvalResult = {
  id: string;
  triggered: boolean;
  correct: boolean;
};

export type SensorSyncRunResult = {
  success: boolean;
  reachedCorrectBay: boolean;
  reachedWrongBay: boolean;
  stepsExecuted: number;
  hitObstacle: boolean;
  finalPos: [number, number];
  sensorResults: SensorEvalResult[];
  misconfigPct: number;
  routingEfficiencyPct: number;
};

const DIR_DELTA: Record<Direction, [number, number]> = {
  0: [0, -1],
  1: [1, 0],
  2: [0, 1],
  3: [-1, 0],
};

export const SENSOR_COLORS = ["red", "blue", "green", "yellow"] as const;

export function parseSensorSyncConfig(raw: unknown): SensorSyncLevelConfig {
  const c = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const obstacles = Array.isArray(c.obstacles)
    ? (c.obstacles as [number, number][])
    : [];
  const cargoBays = Array.isArray(c.cargoBays)
    ? (c.cargoBays as CargoBay[])
    : [{ pos: [4, 2] as [number, number], color: "blue" }];
  return {
    gridWidth: Number(c.gridWidth) || 5,
    gridHeight: Number(c.gridHeight) || 5,
    start: (c.start as [number, number]) ?? [0, 2],
    startDir: (Number(c.startDir) % 4) as Direction,
    targetBayColor: String(c.targetBayColor ?? cargoBays[0]?.color ?? "blue"),
    cargoBays,
    obstacles,
    cellColors: (c.cellColors as Record<string, string>) ?? {},
    cellDistances: (c.cellDistances as Record<string, number>) ?? {},
    maxSensors: Number(c.maxSensors) || 8,
    optimalSensors: Number(c.optimalSensors) || 3,
    optimalSteps: Number(c.optimalSteps) || 10,
    maxSteps: Number(c.maxSteps) || 30,
  };
}

function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

function obstacleSet(config: SensorSyncLevelConfig): Set<string> {
  return new Set(config.obstacles.map(([x, y]) => cellKey(x, y)));
}

function inBounds(config: SensorSyncLevelConfig, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < config.gridWidth && y < config.gridHeight;
}

function bayAt(
  config: SensorSyncLevelConfig,
  x: number,
  y: number
): CargoBay | null {
  return config.cargoBays.find((b) => b.pos[0] === x && b.pos[1] === y) ?? null;
}

export function sensorMatchesCell(
  config: SensorSyncLevelConfig,
  sensor: SensorNode,
  x: number,
  y: number
): boolean {
  const key = cellKey(x, y);
  if (sensor.kind === "if_color") {
    const cellColor = config.cellColors[key];
    return (
      !!sensor.matchColor &&
      !!cellColor &&
      cellColor.toLowerCase() === sensor.matchColor.toLowerCase()
    );
  }
  const dist = config.cellDistances[key];
  const max = sensor.matchDistanceMax ?? 99;
  return dist != null && dist <= max;
}

export function countSensors(sensors: SensorNode[]): number {
  return sensors.length;
}

export function createSensor(
  x: number,
  y: number,
  overrides?: Partial<SensorNode>
): SensorNode {
  return {
    id: `sensor-${Math.random().toString(36).slice(2, 9)}`,
    x,
    y,
    kind: "if_color",
    matchColor: "blue",
    outputDir: 1,
    ...overrides,
  };
}

export function runSensorSync(
  config: SensorSyncLevelConfig,
  sensors: SensorNode[]
): SensorSyncRunResult {
  const obs = obstacleSet(config);
  let x = config.start[0];
  let y = config.start[1];
  let dir: Direction = config.startDir;
  let steps = 0;
  let reachedCorrectBay = false;
  let reachedWrongBay = false;
  let hitObstacle = false;

  const sensorState = new Map<string, { triggered: boolean; correct: boolean }>();
  for (const s of sensors) {
    sensorState.set(s.id, { triggered: false, correct: false });
  }

  const sensorsByCell = new Map<string, SensorNode[]>();
  for (const s of sensors) {
    const k = cellKey(s.x, s.y);
    const list = sensorsByCell.get(k) ?? [];
    list.push(s);
    sensorsByCell.set(k, list);
  }

  while (steps < config.maxSteps) {
    const bay = bayAt(config, x, y);
    if (bay) {
      if (bay.color.toLowerCase() === config.targetBayColor.toLowerCase()) {
        reachedCorrectBay = true;
      } else {
        reachedWrongBay = true;
      }
      break;
    }

    const atKey = cellKey(x, y);
    const cellSensors = sensorsByCell.get(atKey) ?? [];
    let fired = false;
    for (const sensor of cellSensors) {
      if (sensorMatchesCell(config, sensor, x, y)) {
        const state = sensorState.get(sensor.id)!;
        state.triggered = true;
        const idealDir = idealDirectionAtCell(config, x, y, dir);
        state.correct = sensor.outputDir === idealDir;
        dir = sensor.outputDir;
        fired = true;
        break;
      }
    }

    if (!fired) {
      for (const sensor of cellSensors) {
        const state = sensorState.get(sensor.id)!;
        if (!state.triggered) {
          state.correct = false;
        }
      }
    }

    const [dx, dy] = DIR_DELTA[dir];
    const nx = x + dx;
    const ny = y + dy;
    if (!inBounds(config, nx, ny) || obs.has(cellKey(nx, ny))) {
      hitObstacle = true;
      break;
    }
    x = nx;
    y = ny;
    steps += 1;
  }

  const sensorResults: SensorEvalResult[] = sensors.map((s) => {
    const st = sensorState.get(s.id)!;
    const placementOk = sensorPlacementValid(config, s);
    return {
      id: s.id,
      triggered: st.triggered,
      correct: st.triggered ? st.correct && placementOk : placementOk,
    };
  });

  const misconfigured = sensorResults.filter((r) => !r.correct).length;
  const misconfigPct =
    sensors.length > 0 ? Math.round((misconfigured / sensors.length) * 100) : 0;

  const routingEfficiencyPct =
    steps > 0
      ? Math.min(100, Math.round((config.optimalSteps / steps) * 100))
      : 0;

  const success = reachedCorrectBay && !hitObstacle && !reachedWrongBay;

  return {
    success,
    reachedCorrectBay,
    reachedWrongBay,
    stepsExecuted: steps,
    hitObstacle,
    finalPos: [x, y],
    sensorResults,
    misconfigPct,
    routingEfficiencyPct,
  };
}

/** Heuristic: prefer direction that reduces Manhattan distance to nearest target bay. */
function idealDirectionAtCell(
  config: SensorSyncLevelConfig,
  x: number,
  y: number,
  currentDir: Direction
): Direction {
  const target = config.cargoBays.find(
    (b) => b.color.toLowerCase() === config.targetBayColor.toLowerCase()
  );
  if (!target) return currentDir;
  const [tx, ty] = target.pos;
  const dx = tx - x;
  const dy = ty - y;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx > 0 ? 1 : dx < 0 ? 3 : currentDir;
  }
  return dy > 0 ? 2 : dy < 0 ? 0 : currentDir;
}

function sensorPlacementValid(config: SensorSyncLevelConfig, sensor: SensorNode): boolean {
  if (!inBounds(config, sensor.x, sensor.y)) return false;
  if (obstacleSet(config).has(cellKey(sensor.x, sensor.y))) return false;
  if (sensor.kind === "if_color") {
    const c = config.cellColors[cellKey(sensor.x, sensor.y)];
    return !!c && !!sensor.matchColor && c.toLowerCase() === sensor.matchColor.toLowerCase();
  }
  const d = config.cellDistances[cellKey(sensor.x, sensor.y)];
  return d != null && (sensor.matchDistanceMax ?? 99) >= d;
}

export function scoreSensorSyncSession(
  config: SensorSyncLevelConfig,
  sensors: SensorNode[],
  simRunAttempts: number,
  durationMs: number,
  baseXp: number
): {
  score: number;
  maxScore: number;
  accuracyPct: number;
  xpEarned: number;
  passed: boolean;
  sensorsPlaced: number;
  optimalSensors: number;
  misconfigPct: number;
  routingEfficiencyPct: number;
  stepsExecuted: number;
} {
  const run = runSensorSync(config, sensors);
  const sensorsPlaced = sensors.length;
  const optimalSensors = config.optimalSensors;
  const maxScore = 100;

  let accuracyPct = 0;
  if (run.success) {
    const routeScore = run.routingEfficiencyPct;
    const logicScore = Math.max(0, 100 - run.misconfigPct);
    const sensorBonus =
      sensorsPlaced <= optimalSensors
        ? 10
        : Math.max(0, 10 - (sensorsPlaced - optimalSensors) * 2);
    const attemptPenalty = Math.min(15, Math.max(0, simRunAttempts - 1) * 3);
    accuracyPct = Math.max(
      60,
      Math.min(100, Math.round(routeScore * 0.45 + logicScore * 0.45 + sensorBonus - attemptPenalty))
    );
  } else if (run.reachedCorrectBay) {
    accuracyPct = 55;
  } else if (run.reachedWrongBay) {
    accuracyPct = 35;
  } else {
    const target = config.cargoBays.find(
      (b) => b.color.toLowerCase() === config.targetBayColor.toLowerCase()
    );
    if (target) {
      const dist =
        Math.abs(run.finalPos[0] - target.pos[0]) +
        Math.abs(run.finalPos[1] - target.pos[1]);
      const maxDist = config.gridWidth + config.gridHeight;
      accuracyPct = Math.max(0, Math.round((1 - dist / maxDist) * 40));
    }
  }

  const passed = run.success && accuracyPct >= 60;
  const score = passed ? accuracyPct : Math.round(accuracyPct * 0.8);

  let xpEarned = 0;
  if (passed) {
    xpEarned = Math.round(baseXp * (accuracyPct / 100));
    if (run.misconfigPct === 0) xpEarned += Math.round(baseXp * 0.12);
    if (simRunAttempts === 1) xpEarned += Math.round(baseXp * 0.08);
  } else {
    xpEarned = Math.round(baseXp * 0.12 * (accuracyPct / 100));
  }

  return {
    score,
    maxScore,
    accuracyPct,
    xpEarned,
    passed,
    sensorsPlaced,
    optimalSensors,
    misconfigPct: run.misconfigPct,
    routingEfficiencyPct: run.routingEfficiencyPct,
    stepsExecuted: run.stepsExecuted,
  };
}

export const SENSOR_PALETTE: {
  kind: SensorKind;
  label: string;
  description: string;
}[] = [
  {
    kind: "if_color",
    label: "IF Color",
    description: "When the intersection color matches, turn/route",
  },
  {
    kind: "if_distance",
    label: "IF Distance",
    description: "When distance reading is within range, turn/route",
  },
];
