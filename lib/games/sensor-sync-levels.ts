/**
 * Curated Sensor Sync level configs + reference sensor programs.
 * Each level is play-tested via runSensorSync before shipping.
 */

import {
  parseSensorSyncConfig,
  runSensorSync,
  type SensorNode,
  type SensorSyncLevelConfig,
} from "@/lib/games/sensor-sync";

export type SensorSyncLevelFixture = {
  sortOrder: number;
  title: string;
  description: string;
  baseXp: number;
  minPlayerLevel: number;
  config: SensorSyncLevelConfig;
  /** Proven sensor program that reaches the target bay. */
  referenceSensors: SensorNode[];
};

function refSensor(
  x: number,
  y: number,
  kind: "if_color" | "if_distance",
  outputDir: 0 | 1 | 2 | 3,
  opts: { matchColor?: string; matchDistanceMax?: number }
): SensorNode {
  return {
    id: `ref-${x}-${y}-${kind}`,
    x,
    y,
    kind,
    outputDir,
    matchColor: opts.matchColor,
    matchDistanceMax: opts.matchDistanceMax,
  };
}

/** Level configs keyed by sort_order — single source of truth for migrations. */
export const SENSOR_SYNC_LEVEL_FIXTURES: SensorSyncLevelFixture[] = [
  {
    sortOrder: 1,
    title: "First Delivery",
    description: "Use one distance sensor, then turn into the blue bay.",
    baseXp: 50,
    minPlayerLevel: 1,
    config: parseSensorSyncConfig({
      gridWidth: 5,
      gridHeight: 5,
      start: [0, 2],
      startDir: 1,
      targetBayColor: "blue",
      cargoBays: [
        { pos: [4, 1], color: "red" },
        { pos: [4, 3], color: "blue" },
      ],
      obstacles: [],
      cellColors: {},
      cellDistances: {
        "0,2": 4,
        "1,2": 3,
        "2,2": 2,
        "3,2": 2,
        "4,2": 1,
        "4,3": 1,
      },
      maxSensors: 5,
      optimalSensors: 2,
      optimalSteps: 7,
      maxSteps: 20,
    }),
    referenceSensors: [
      refSensor(0, 2, "if_distance", 1, { matchDistanceMax: 5 }),
      refSensor(4, 2, "if_distance", 2, { matchDistanceMax: 2 }),
    ],
  },
  {
    sortOrder: 2,
    title: "Color Fork",
    description:
      "Drive east along the top corridor, then south down column 4 into the green bay.",
    baseXp: 60,
    minPlayerLevel: 1,
    config: parseSensorSyncConfig({
      gridWidth: 5,
      gridHeight: 5,
      start: [0, 1],
      startDir: 1,
      targetBayColor: "green",
      cargoBays: [
        { pos: [4, 0], color: "yellow" },
        { pos: [4, 4], color: "green" },
      ],
      obstacles: [[2, 2]],
      cellColors: {
        "1,1": "yellow",
        "2,1": "yellow",
        "3,1": "yellow",
        "4,1": "yellow",
      },
      cellDistances: {
        "0,1": 4,
        "1,1": 3,
        "2,1": 3,
        "3,1": 2,
        "4,1": 1,
        "4,2": 2,
        "4,3": 1,
      },
      maxSensors: 6,
      optimalSensors: 3,
      optimalSteps: 8,
      maxSteps: 22,
    }),
    referenceSensors: [
      refSensor(0, 1, "if_distance", 1, { matchDistanceMax: 5 }),
      refSensor(4, 1, "if_color", 2, { matchColor: "yellow" }),
      refSensor(4, 3, "if_distance", 2, { matchDistanceMax: 2 }),
    ],
  },
  {
    sortOrder: 3,
    title: "Distance Gate",
    description: "Detour north around the blocker, then east to the red bay.",
    baseXp: 75,
    minPlayerLevel: 2,
    config: parseSensorSyncConfig({
      gridWidth: 6,
      gridHeight: 5,
      start: [0, 2],
      startDir: 1,
      targetBayColor: "red",
      cargoBays: [
        { pos: [5, 2], color: "red" },
        { pos: [5, 0], color: "blue" },
      ],
      obstacles: [[3, 2]],
      cellColors: {},
      cellDistances: {
        "0,2": 5,
        "1,2": 4,
        "2,2": 3,
        "2,1": 2,
        "3,1": 2,
        "4,1": 3,
        "5,1": 4,
        "5,2": 1,
      },
      maxSensors: 6,
      optimalSensors: 4,
      optimalSteps: 10,
      maxSteps: 24,
    }),
    referenceSensors: [
      refSensor(0, 2, "if_distance", 1, { matchDistanceMax: 5 }),
      refSensor(2, 2, "if_distance", 0, { matchDistanceMax: 3 }),
      refSensor(2, 1, "if_distance", 1, { matchDistanceMax: 2 }),
      refSensor(5, 1, "if_distance", 2, { matchDistanceMax: 5 }),
    ],
  },
  {
    sortOrder: 4,
    title: "Dual Sensors",
    description: "Go north before the wall, cross the upper lane, then drop to the blue bay.",
    baseXp: 90,
    minPlayerLevel: 2,
    config: parseSensorSyncConfig({
      gridWidth: 6,
      gridHeight: 6,
      start: [0, 3],
      startDir: 1,
      targetBayColor: "blue",
      cargoBays: [
        { pos: [0, 0], color: "red" },
        { pos: [5, 5], color: "blue" },
      ],
      obstacles: [
        [3, 3],
        [4, 3],
      ],
      cellColors: { "2,3": "blue" },
      cellDistances: {
        "0,3": 5,
        "1,3": 4,
        "2,3": 3,
        "2,2": 2,
        "2,1": 1,
        "3,1": 2,
        "4,1": 3,
        "4,2": 2,
        "4,3": 2,
        "4,4": 1,
        "4,5": 1,
        "5,1": 5,
        "5,5": 0,
      },
      maxSensors: 8,
      optimalSensors: 5,
      optimalSteps: 13,
      maxSteps: 28,
    }),
    referenceSensors: [
      refSensor(0, 3, "if_distance", 1, { matchDistanceMax: 5 }),
      refSensor(2, 3, "if_color", 0, { matchColor: "blue" }),
      refSensor(2, 1, "if_distance", 1, { matchDistanceMax: 2 }),
      refSensor(4, 1, "if_distance", 1, { matchDistanceMax: 4 }),
      refSensor(5, 1, "if_distance", 2, { matchDistanceMax: 5 }),
    ],
  },
  {
    sortOrder: 5,
    title: "Reactive Loop",
    description: "Cross the top row, then descend into the yellow cargo slot.",
    baseXp: 105,
    minPlayerLevel: 3,
    config: parseSensorSyncConfig({
      gridWidth: 7,
      gridHeight: 6,
      start: [0, 0],
      startDir: 1,
      targetBayColor: "yellow",
      cargoBays: [
        { pos: [6, 2], color: "yellow" },
        { pos: [6, 5], color: "green" },
      ],
      obstacles: [
        [3, 1],
        [3, 4],
      ],
      cellColors: {},
      cellDistances: {
        "0,0": 6,
        "1,0": 5,
        "2,0": 4,
        "4,0": 3,
        "5,0": 2,
        "6,0": 1,
        "6,1": 2,
        "6,2": 1,
      },
      maxSensors: 9,
      optimalSensors: 2,
      optimalSteps: 10,
      maxSteps: 32,
    }),
    referenceSensors: [
      refSensor(0, 0, "if_distance", 1, { matchDistanceMax: 6 }),
      refSensor(6, 0, "if_distance", 2, { matchDistanceMax: 2 }),
    ],
  },
  {
    sortOrder: 6,
    title: "Bay Maze",
    description: "Route above the center wall, then south into the green bay on the right.",
    baseXp: 120,
    minPlayerLevel: 4,
    config: parseSensorSyncConfig({
      gridWidth: 7,
      gridHeight: 7,
      start: [0, 3],
      startDir: 1,
      targetBayColor: "green",
      cargoBays: [
        { pos: [6, 0], color: "red" },
        { pos: [6, 3], color: "blue" },
        { pos: [6, 5], color: "green" },
      ],
      obstacles: [
        [3, 3],
        [4, 3],
      ],
      cellColors: { "2,3": "blue" },
      cellDistances: {
        "0,3": 6,
        "1,3": 5,
        "2,3": 4,
        "2,2": 3,
        "2,1": 2,
        "3,1": 2,
        "4,1": 3,
        "5,1": 4,
        "5,4": 3,
        "5,5": 2,
        "6,5": 1,
      },
      maxSensors: 10,
      optimalSensors: 5,
      optimalSteps: 15,
      maxSteps: 35,
    }),
    referenceSensors: [
      refSensor(0, 3, "if_distance", 1, { matchDistanceMax: 6 }),
      refSensor(2, 3, "if_color", 0, { matchColor: "blue" }),
      refSensor(2, 1, "if_distance", 1, { matchDistanceMax: 2 }),
      refSensor(5, 1, "if_distance", 2, { matchDistanceMax: 5 }),
      refSensor(5, 5, "if_distance", 1, { matchDistanceMax: 2 }),
    ],
  },
  {
    sortOrder: 7,
    title: "Precision Sync",
    description: "Slip north before the mid-grid blocks, then arc to the blue bay.",
    baseXp: 145,
    minPlayerLevel: 5,
    config: parseSensorSyncConfig({
      gridWidth: 8,
      gridHeight: 6,
      start: [0, 2],
      startDir: 1,
      targetBayColor: "blue",
      cargoBays: [
        { pos: [7, 0], color: "red" },
        { pos: [7, 5], color: "blue" },
      ],
      obstacles: [
        [2, 2],
        [5, 2],
        [5, 3],
      ],
      cellColors: {},
      cellDistances: {
        "0,2": 7,
        "1,2": 6,
        "1,1": 5,
        "2,1": 4,
        "3,1": 3,
        "4,1": 3,
        "5,1": 4,
        "6,1": 5,
        "7,1": 6,
        "7,2": 5,
        "7,5": 1,
      },
      maxSensors: 10,
      optimalSensors: 4,
      optimalSteps: 15,
      maxSteps: 38,
    }),
    referenceSensors: [
      refSensor(0, 2, "if_distance", 1, { matchDistanceMax: 7 }),
      refSensor(1, 2, "if_distance", 0, { matchDistanceMax: 6 }),
      refSensor(1, 1, "if_distance", 1, { matchDistanceMax: 5 }),
      refSensor(7, 1, "if_distance", 2, { matchDistanceMax: 6 }),
    ],
  },
  {
    sortOrder: 8,
    title: "Master Routing",
    description: "Full reactive route: top lane, pillar detour, final drop to red.",
    baseXp: 180,
    minPlayerLevel: 6,
    config: parseSensorSyncConfig({
      gridWidth: 8,
      gridHeight: 7,
      start: [0, 0],
      startDir: 1,
      targetBayColor: "red",
      cargoBays: [
        { pos: [7, 2], color: "red" },
        { pos: [7, 6], color: "yellow" },
      ],
      obstacles: [
        [2, 1],
        [4, 3],
        [5, 4],
      ],
      cellColors: {},
      cellDistances: {
        "0,0": 7,
        "1,0": 6,
        "3,0": 5,
        "4,0": 4,
        "5,0": 3,
        "6,0": 2,
        "7,0": 1,
        "7,1": 2,
        "7,2": 1,
      },
      maxSensors: 12,
      optimalSensors: 2,
      optimalSteps: 10,
      maxSteps: 42,
    }),
    referenceSensors: [
      refSensor(0, 0, "if_distance", 1, { matchDistanceMax: 7 }),
      refSensor(7, 0, "if_distance", 2, { matchDistanceMax: 2 }),
    ],
  },
];

export function validateSensorSyncFixture(
  fixture: SensorSyncLevelFixture
): { ok: boolean; error?: string } {
  const run = runSensorSync(fixture.config, fixture.referenceSensors);
  if (run.success) return { ok: true };
  return {
    ok: false,
    error: `Level ${fixture.sortOrder} "${fixture.title}": ${run.hitObstacle ? "hit obstacle" : run.reachedWrongBay ? "wrong bay" : "no reach"} at [${run.finalPos}] steps=${run.stepsExecuted}`,
  };
}

export function validateAllSensorSyncFixtures(): void {
  for (const fixture of SENSOR_SYNC_LEVEL_FIXTURES) {
    const result = validateSensorSyncFixture(fixture);
    if (!result.ok) {
      throw new Error(result.error);
    }
  }
}
