import {
  createProgramStep,
  parseCodeStackConfig,
  runCodeStack,
  type CodeStackLevelConfig,
  type CodeStackProgramStep,
} from "@/lib/games/code-stack";

export type CodeStackLevelFixture = {
  sortOrder: number;
  title: string;
  description: string;
  baseXp: number;
  minPlayerLevel: number;
  config: CodeStackLevelConfig;
  referenceProgram: CodeStackProgramStep[];
};

function steps(...ops: CodeStackProgramStep["op"][]): CodeStackProgramStep[] {
  return ops.map((op) => createProgramStep(op));
}

export const CODE_STACK_LEVEL_FIXTURES: CodeStackLevelFixture[] = [
  {
    sortOrder: 1,
    title: "Stack Basics",
    description: "Push all packages, then pop them out in reverse order (LIFO).",
    baseXp: 50,
    minPlayerLevel: 1,
    config: parseCodeStackConfig({
      incomingStream: ["A", "B", "C"],
      targetOutput: ["C", "B", "A"],
      mode: "stack",
      maxOps: 8,
      optimalOps: 6,
      maxStructureSize: 6,
    }),
    referenceProgram: steps("push", "push", "push", "pop", "pop", "pop"),
  },
  {
    sortOrder: 2,
    title: "Stack Shuffle",
    description: "Interleave pushes and pops to reorder the stream.",
    baseXp: 60,
    minPlayerLevel: 1,
    config: parseCodeStackConfig({
      incomingStream: ["1", "2", "3", "4"],
      targetOutput: ["2", "1", "4", "3"],
      mode: "stack",
      maxOps: 10,
      optimalOps: 8,
      maxStructureSize: 6,
    }),
    referenceProgram: steps(
      "push",
      "push",
      "pop",
      "pop",
      "push",
      "push",
      "pop",
      "pop"
    ),
  },
  {
    sortOrder: 3,
    title: "Queue Line",
    description: "Enqueue packages, then dequeue in first-in-first-out order.",
    baseXp: 75,
    minPlayerLevel: 2,
    config: parseCodeStackConfig({
      incomingStream: ["A", "B", "C", "D"],
      targetOutput: ["A", "B", "C", "D"],
      mode: "queue",
      maxOps: 10,
      optimalOps: 8,
      maxStructureSize: 6,
    }),
    referenceProgram: steps(
      "enqueue",
      "enqueue",
      "enqueue",
      "enqueue",
      "dequeue",
      "dequeue",
      "dequeue",
      "dequeue"
    ),
  },
  {
    sortOrder: 4,
    title: "Queue Window",
    description: "Release items from the queue while more packages still arrive.",
    baseXp: 90,
    minPlayerLevel: 2,
    config: parseCodeStackConfig({
      incomingStream: ["R", "G", "B", "Y"],
      targetOutput: ["R", "G", "B", "Y"],
      mode: "queue",
      maxOps: 12,
      optimalOps: 8,
      maxStructureSize: 6,
    }),
    referenceProgram: steps(
      "enqueue",
      "enqueue",
      "dequeue",
      "dequeue",
      "enqueue",
      "enqueue",
      "dequeue",
      "dequeue"
    ),
  },
  {
    sortOrder: 5,
    title: "Two Lanes",
    description: "Use the stack and queue together — pick the right structure per step.",
    baseXp: 105,
    minPlayerLevel: 3,
    config: parseCodeStackConfig({
      incomingStream: ["A", "B", "C"],
      targetOutput: ["A", "C", "B"],
      mode: "both",
      maxOps: 12,
      optimalOps: 7,
      maxStructureSize: 6,
    }),
    referenceProgram: steps(
      "enqueue",
      "push",
      "push",
      "dequeue",
      "pop",
      "pop"
    ),
  },
  {
    sortOrder: 6,
    title: "Warehouse Merge",
    description: "Route mixed IDs through stack + queue to hit the target manifest.",
    baseXp: 120,
    minPlayerLevel: 4,
    config: parseCodeStackConfig({
      incomingStream: ["X", "Y", "Z", "W"],
      targetOutput: ["Y", "X", "W", "Z"],
      mode: "both",
      maxOps: 14,
      optimalOps: 10,
      maxStructureSize: 6,
    }),
    referenceProgram: steps(
      "push",
      "push",
      "pop",
      "pop",
      "push",
      "push",
      "pop",
      "pop"
    ),
  },
  {
    sortOrder: 7,
    title: "Syntax Check",
    description: "Minimize exceptions — every pop/dequeue needs data ready.",
    baseXp: 145,
    minPlayerLevel: 5,
    config: parseCodeStackConfig({
      incomingStream: ["P", "Q", "R", "S", "T"],
      targetOutput: ["Q", "P", "T", "S", "R"],
      mode: "stack",
      maxOps: 14,
      optimalOps: 10,
      maxStructureSize: 6,
    }),
    referenceProgram: steps(
      "push",
      "push",
      "pop",
      "pop",
      "push",
      "push",
      "push",
      "pop",
      "pop",
      "pop"
    ),
  },
  {
    sortOrder: 8,
    title: "Master Sorter",
    description: "Longest stream — optimize memory ops and avoid syntax errors.",
    baseXp: 180,
    minPlayerLevel: 6,
    config: parseCodeStackConfig({
      incomingStream: ["1", "2", "3", "4", "5", "6"],
      targetOutput: ["2", "1", "4", "3", "6", "5"],
      mode: "both",
      maxOps: 18,
      optimalOps: 12,
      maxStructureSize: 8,
    }),
    referenceProgram: steps(
      "push",
      "push",
      "pop",
      "pop",
      "push",
      "push",
      "pop",
      "pop",
      "push",
      "push",
      "pop",
      "pop"
    ),
  },
];

export function validateCodeStackFixture(fixture: CodeStackLevelFixture): {
  ok: boolean;
  error?: string;
} {
  const run = runCodeStack(fixture.config, fixture.referenceProgram);
  if (run.success) return { ok: true };
  return {
    ok: false,
    error: `Level ${fixture.sortOrder}: ${run.exceptionMessages.join("; ") || "output mismatch"} got [${run.output.join(",")}]`,
  };
}

export function validateAllCodeStackFixtures(): void {
  for (const f of CODE_STACK_LEVEL_FIXTURES) {
    const r = validateCodeStackFixture(f);
    if (!r.ok) throw new Error(r.error);
  }
}
