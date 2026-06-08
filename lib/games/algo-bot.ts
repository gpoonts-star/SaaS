/** Algo-Bot: grid puzzle + block program interpreter */

export type Direction = 0 | 1 | 2 | 3; // N E S W

export type AlgoBlockKind =
  | "forward"
  | "turn_left"
  | "turn_right"
  | "repeat"
  | "if_else";

export type AlgoProgramBlock = {
  id: string;
  kind: AlgoBlockKind;
  times?: number;
  condition?: "front_clear" | "front_blocked";
  body?: AlgoProgramBlock[];
  thenBranch?: AlgoProgramBlock[];
  elseBranch?: AlgoProgramBlock[];
};

export type AlgoLevelConfig = {
  gridWidth: number;
  gridHeight: number;
  start: [number, number];
  startDir: Direction;
  goal: [number, number];
  obstacles: [number, number][];
  maxBlocks: number;
  optimalBlocks: number;
  maxSteps: number;
};

export type AlgoRunResult = {
  success: boolean;
  stepsExecuted: number;
  blocksExpanded: number;
  reachedGoal: boolean;
  hitObstacle: boolean;
  finalPos: [number, number];
};

const DIR_DELTA: Record<Direction, [number, number]> = {
  0: [0, -1],
  1: [1, 0],
  2: [0, 1],
  3: [-1, 0],
};

export function parseAlgoConfig(raw: unknown): AlgoLevelConfig {
  const c = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const obstacles = Array.isArray(c.obstacles)
    ? (c.obstacles as [number, number][])
    : [];
  const start = (c.start as [number, number]) ?? [0, 0];
  const goal = (c.goal as [number, number]) ?? [4, 4];
  return {
    gridWidth: Number(c.gridWidth) || 5,
    gridHeight: Number(c.gridHeight) || 5,
    start,
    startDir: (Number(c.startDir) % 4) as Direction,
    goal,
    obstacles,
    maxBlocks: Number(c.maxBlocks) || 16,
    optimalBlocks: Number(c.optimalBlocks) || 6,
    maxSteps: Number(c.maxSteps) || 40,
  };
}

function obstacleSet(config: AlgoLevelConfig): Set<string> {
  const s = new Set<string>();
  for (const [x, y] of config.obstacles) {
    s.add(`${x},${y}`);
  }
  return s;
}

function inBounds(config: AlgoLevelConfig, x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < config.gridWidth && y < config.gridHeight;
}

function frontCell(
  config: AlgoLevelConfig,
  obs: Set<string>,
  x: number,
  y: number,
  dir: Direction
): [number, number] | null {
  const [dx, dy] = DIR_DELTA[dir];
  const nx = x + dx;
  const ny = y + dy;
  if (!inBounds(config, nx, ny)) return null;
  return [nx, ny];
}

function isBlocked(
  config: AlgoLevelConfig,
  obs: Set<string>,
  x: number,
  y: number
): boolean {
  return obs.has(`${x},${y}`);
}

function expandProgram(blocks: AlgoProgramBlock[]): AlgoProgramBlock[] {
  const out: AlgoProgramBlock[] = [];
  for (const b of blocks) {
    if (b.kind === "repeat" && b.body?.length) {
      const times = Math.min(8, Math.max(2, b.times ?? 2));
      for (let t = 0; t < times; t++) {
        out.push(...expandProgram(b.body));
      }
    } else if (b.kind !== "repeat") {
      out.push(b);
    }
  }
  return out;
}

export function countBlocks(blocks: AlgoProgramBlock[]): number {
  let n = 0;
  for (const b of blocks) {
    if (b.kind === "repeat") {
      n += 1;
      if (b.body) n += countBlocks(b.body);
    } else if (b.kind === "if_else") {
      n += 1;
      if (b.thenBranch) n += countBlocks(b.thenBranch);
      if (b.elseBranch) n += countBlocks(b.elseBranch);
    } else {
      n += 1;
    }
  }
  return n;
}

export function runProgram(
  config: AlgoLevelConfig,
  program: AlgoProgramBlock[]
): AlgoRunResult {
  const obs = obstacleSet(config);
  let x = config.start[0];
  let y = config.start[1];
  let dir: Direction = config.startDir;
  let steps = 0;
  const expanded = expandProgram(program);
  let blocksExpanded = expanded.length;

  function executeList(list: AlgoProgramBlock[]): boolean {
    for (const block of list) {
      if (steps >= config.maxSteps) return false;

      if (block.kind === "repeat" && block.body?.length) {
        const times = Math.min(8, Math.max(2, block.times ?? 2));
        blocksExpanded += countBlocks(block.body) * times;
        for (let t = 0; t < times; t++) {
          if (!executeList(block.body)) return false;
        }
        continue;
      }

      if (block.kind === "if_else") {
        const front = frontCell(config, obs, x, y, dir);
        const clear =
          front != null && !isBlocked(config, obs, front[0], front[1]);
        const cond = block.condition ?? "front_clear";
        const branch =
          (cond === "front_clear" && clear) ||
          (cond === "front_blocked" && !clear)
            ? block.thenBranch ?? []
            : block.elseBranch ?? [];
        blocksExpanded += countBlocks(branch);
        if (!executeList(branch)) return false;
        continue;
      }

      if (block.kind === "turn_left") {
        dir = ((dir + 3) % 4) as Direction;
        steps += 1;
        continue;
      }
      if (block.kind === "turn_right") {
        dir = ((dir + 1) % 4) as Direction;
        steps += 1;
        continue;
      }
      if (block.kind === "forward") {
        const [dx, dy] = DIR_DELTA[dir];
        const nx = x + dx;
        const ny = y + dy;
        if (!inBounds(config, nx, ny) || isBlocked(config, obs, nx, ny)) {
          return false;
        }
        x = nx;
        y = ny;
        steps += 1;
        continue;
      }
    }
    return true;
  }

  const completed = executeList(program);
  const reachedGoal = x === config.goal[0] && y === config.goal[1];
  const hitObstacle = !completed;

  return {
    success: reachedGoal && completed,
    stepsExecuted: steps,
    blocksExpanded,
    reachedGoal,
    hitObstacle,
    finalPos: [x, y],
  };
}

export function scoreAlgoSession(
  config: AlgoLevelConfig,
  program: AlgoProgramBlock[],
  runAttempts: number,
  durationMs: number,
  baseXp: number
): {
  score: number;
  maxScore: number;
  accuracyPct: number;
  xpEarned: number;
  passed: boolean;
  blocksUsed: number;
  optimalBlocks: number;
  stepsExecuted: number;
  blocksExpanded: number;
  efficiencyPct: number;
} {
  const run = runProgram(config, program);
  const blocksUsed = countBlocks(program);
  const optimalBlocks = config.optimalBlocks;
  const maxScore = 100;

  let accuracyPct = 0;
  if (run.success) {
    const efficiency = Math.min(
      100,
      Math.round((optimalBlocks / Math.max(blocksUsed, 1)) * 100)
    );
    const attemptPenalty = Math.min(20, Math.max(0, runAttempts - 1) * 3);
    accuracyPct = Math.max(60, Math.min(100, efficiency - attemptPenalty));
  } else if (run.reachedGoal) {
    accuracyPct = 55;
  } else {
    const [gx, gy] = config.goal;
    const dist =
      Math.abs(run.finalPos[0] - gx) + Math.abs(run.finalPos[1] - gy);
    const maxDist = config.gridWidth + config.gridHeight;
    accuracyPct = Math.max(0, Math.round((1 - dist / maxDist) * 50));
  }

  const passed = run.success && accuracyPct >= 60;
  const score = passed ? accuracyPct : Math.round(accuracyPct * 0.8);
  const efficiencyPct = Math.min(
    100,
    Math.round((optimalBlocks / Math.max(run.blocksExpanded, 1)) * 100)
  );

  let xpEarned = 0;
  if (passed) {
    xpEarned = Math.round(baseXp * (accuracyPct / 100));
    if (blocksUsed <= optimalBlocks) xpEarned += Math.round(baseXp * 0.15);
    if (runAttempts === 1) xpEarned += Math.round(baseXp * 0.1);
  } else {
    xpEarned = Math.round(baseXp * 0.15 * (accuracyPct / 100));
  }

  return {
    score,
    maxScore,
    accuracyPct,
    xpEarned,
    passed,
    blocksUsed,
    optimalBlocks,
    stepsExecuted: run.stepsExecuted,
    blocksExpanded: run.blocksExpanded,
    efficiencyPct,
  };
}

export const BLOCK_PALETTE: {
  kind: AlgoBlockKind;
  label: string;
  description: string;
  defaultTimes?: number;
  defaultCondition?: "front_clear" | "front_blocked";
}[] = [
  { kind: "forward", label: "Move", description: "Move forward one cell" },
  { kind: "turn_left", label: "Turn L", description: "Turn left 90°" },
  { kind: "turn_right", label: "Turn R", description: "Turn right 90°" },
  {
    kind: "repeat",
    label: "Loop",
    description: "Repeat inner blocks",
    defaultTimes: 2,
  },
  {
    kind: "if_else",
    label: "IF / ELSE",
    description: "Branch on obstacle ahead",
    defaultCondition: "front_clear",
  },
];

/** Reorder a block within the list that contains it (same nesting level only). */
export function moveBlockInProgram(
  program: AlgoProgramBlock[],
  blockId: string,
  direction: "up" | "down"
): AlgoProgramBlock[] {
  function moveInList(list: AlgoProgramBlock[]): [AlgoProgramBlock[], boolean] {
    const idx = list.findIndex((b) => b.id === blockId);
    if (idx >= 0) {
      const swapWith = direction === "up" ? idx - 1 : idx + 1;
      if (swapWith < 0 || swapWith >= list.length) return [list, true];
      const next = [...list];
      [next[idx], next[swapWith]] = [next[swapWith], next[idx]];
      return [next, true];
    }
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.kind === "repeat" && b.body?.length) {
        const [newBody, found] = moveInList(b.body);
        if (found) {
          return [list.map((x, j) => (j === i ? { ...b, body: newBody } : x)), true];
        }
      }
      if (b.kind === "if_else") {
        if (b.thenBranch?.length) {
          const [newThen, found] = moveInList(b.thenBranch);
          if (found) {
            return [
              list.map((x, j) => (j === i ? { ...b, thenBranch: newThen } : x)),
              true,
            ];
          }
        }
        if (b.elseBranch?.length) {
          const [newElse, found] = moveInList(b.elseBranch);
          if (found) {
            return [
              list.map((x, j) => (j === i ? { ...b, elseBranch: newElse } : x)),
              true,
            ];
          }
        }
      }
    }
    return [list, false];
  }
  return moveInList(program)[0];
}

/** Drag-drop reorder within the list that contains both ids. */
export function reorderBlocksInProgram(
  program: AlgoProgramBlock[],
  activeId: string,
  overId: string
): AlgoProgramBlock[] {
  function reorderInList(list: AlgoProgramBlock[]): [AlgoProgramBlock[], boolean] {
    const from = list.findIndex((b) => b.id === activeId);
    const to = list.findIndex((b) => b.id === overId);
    if (from >= 0 && to >= 0 && from !== to) {
      const next = [...list];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return [next, true];
    }
    for (let i = 0; i < list.length; i++) {
      const b = list[i];
      if (b.kind === "repeat" && b.body?.length) {
        const [newBody, found] = reorderInList(b.body);
        if (found) {
          return [list.map((x, j) => (j === i ? { ...b, body: newBody } : x)), true];
        }
      }
      if (b.kind === "if_else") {
        if (b.thenBranch?.length) {
          const [newThen, found] = reorderInList(b.thenBranch);
          if (found) {
            return [
              list.map((x, j) => (j === i ? { ...b, thenBranch: newThen } : x)),
              true,
            ];
          }
        }
        if (b.elseBranch?.length) {
          const [newElse, found] = reorderInList(b.elseBranch);
          if (found) {
            return [
              list.map((x, j) => (j === i ? { ...b, elseBranch: newElse } : x)),
              true,
            ];
          }
        }
      }
    }
    return [list, false];
  }
  return reorderInList(program)[0];
}

export function updateBlockInProgram(
  program: AlgoProgramBlock[],
  blockId: string,
  updater: (block: AlgoProgramBlock) => AlgoProgramBlock
): AlgoProgramBlock[] {
  return program.map((b) => {
    if (b.id === blockId) return updater(b);
    if (b.kind === "repeat" && b.body) {
      const body = updateBlockInProgram(b.body, blockId, updater);
      if (body !== b.body) return { ...b, body };
    }
    if (b.kind === "if_else") {
      let changed = false;
      let thenBranch = b.thenBranch;
      let elseBranch = b.elseBranch;
      if (thenBranch) {
        const next = updateBlockInProgram(thenBranch, blockId, updater);
        if (next !== thenBranch) {
          thenBranch = next;
          changed = true;
        }
      }
      if (elseBranch) {
        const next = updateBlockInProgram(elseBranch, blockId, updater);
        if (next !== elseBranch) {
          elseBranch = next;
          changed = true;
        }
      }
      if (changed) return { ...b, thenBranch, elseBranch };
    }
    return b;
  });
}

export function removeBlockFromProgram(
  program: AlgoProgramBlock[],
  blockId: string
): AlgoProgramBlock[] {
  const filtered = program.filter((b) => b.id !== blockId);
  if (filtered.length !== program.length) return filtered;

  return program.map((b) => {
    if (b.kind === "repeat" && b.body) {
      const body = removeBlockFromProgram(b.body, blockId);
      if (body.length !== b.body.length) return { ...b, body };
    }
    if (b.kind === "if_else") {
      let thenBranch = b.thenBranch;
      let elseBranch = b.elseBranch;
      let changed = false;
      if (thenBranch) {
        const next = removeBlockFromProgram(thenBranch, blockId);
        if (next.length !== thenBranch.length) {
          thenBranch = next;
          changed = true;
        }
      }
      if (elseBranch) {
        const next = removeBlockFromProgram(elseBranch, blockId);
        if (next.length !== elseBranch.length) {
          elseBranch = next;
          changed = true;
        }
      }
      if (changed) return { ...b, thenBranch, elseBranch };
    }
    return b;
  });
}

export function createBlock(
  kind: AlgoBlockKind,
  overrides?: Partial<AlgoProgramBlock>
): AlgoProgramBlock {
  return {
    id: `${kind}-${Math.random().toString(36).slice(2, 9)}`,
    kind,
    times: kind === "repeat" ? 2 : undefined,
    condition: kind === "if_else" ? "front_clear" : undefined,
    body: kind === "repeat" ? [] : undefined,
    thenBranch: kind === "if_else" ? [] : undefined,
    elseBranch: kind === "if_else" ? [] : undefined,
    ...overrides,
  };
}
