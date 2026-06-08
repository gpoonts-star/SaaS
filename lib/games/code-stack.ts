/** Code Stack: warehouse sort arm — push/pop/enqueue/dequeue to match target output. */

export type CodeStackOp = "push" | "pop" | "enqueue" | "dequeue";

export type StructureMode = "stack" | "queue" | "both";

export type CodeStackProgramStep = {
  id: string;
  op: CodeStackOp;
};

export type CodeStackLevelConfig = {
  incomingStream: string[];
  targetOutput: string[];
  mode: StructureMode;
  maxOps: number;
  optimalOps: number;
  maxStructureSize: number;
};

export type CodeStackRunResult = {
  success: boolean;
  output: string[];
  exceptions: number;
  opsExecuted: number;
  incomingUsed: number;
  memoryEfficiencyPct: number;
  syntaxExceptionPct: number;
  exceptionMessages: string[];
};

export const OP_META: Record<
  CodeStackOp,
  { label: string; code: string; hint: string; structure: "stack" | "queue" }
> = {
  push: {
    label: "Push",
    code: "stack.push(item)",
    hint: "Take the next package from the conveyor and place it on top of the stack.",
    structure: "stack",
  },
  pop: {
    label: "Pop",
    code: "item = stack.pop()",
    hint: "Remove the top package from the stack and send it to the output belt.",
    structure: "stack",
  },
  enqueue: {
    label: "Enqueue",
    code: "queue.enqueue(item)",
    hint: "Take the next package and add it to the back of the queue.",
    structure: "queue",
  },
  dequeue: {
    label: "Dequeue",
    code: "item = queue.dequeue()",
    hint: "Remove the front package from the queue and send it to the output belt.",
    structure: "queue",
  },
};

export function parseCodeStackConfig(raw: unknown): CodeStackLevelConfig {
  const c = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const incomingStream = Array.isArray(c.incomingStream)
    ? (c.incomingStream as string[]).map(String)
    : ["A", "B", "C"];
  const targetOutput = Array.isArray(c.targetOutput)
    ? (c.targetOutput as string[]).map(String)
    : ["C", "B", "A"];
  const mode = (c.mode === "queue" || c.mode === "both" ? c.mode : "stack") as StructureMode;
  return {
    incomingStream,
    targetOutput,
    mode,
    maxOps: Number(c.maxOps) || 12,
    optimalOps: Number(c.optimalOps) || 6,
    maxStructureSize: Number(c.maxStructureSize) || 8,
  };
}

export function allowedOpsForMode(mode: StructureMode): CodeStackOp[] {
  if (mode === "stack") return ["push", "pop"];
  if (mode === "queue") return ["enqueue", "dequeue"];
  return ["push", "pop", "enqueue", "dequeue"];
}

export function countProgramSteps(steps: CodeStackProgramStep[]): number {
  return steps.length;
}

export function createProgramStep(op: CodeStackOp): CodeStackProgramStep {
  return { id: `op-${op}-${Math.random().toString(36).slice(2, 9)}`, op };
}

export function runCodeStack(
  config: CodeStackLevelConfig,
  program: CodeStackProgramStep[]
): CodeStackRunResult {
  const allowed = new Set(allowedOpsForMode(config.mode));
  const stack: string[] = [];
  const queue: string[] = [];
  const output: string[] = [];
  let incomingIdx = 0;
  let exceptions = 0;
  const exceptionMessages: string[] = [];
  let opsExecuted = 0;

  const addException = (msg: string) => {
    exceptions += 1;
    exceptionMessages.push(msg);
  };

  for (const step of program) {
    if (!allowed.has(step.op)) {
      addException(`Syntax error: ${step.op} is not allowed in ${config.mode} mode.`);
      opsExecuted += 1;
      continue;
    }

    opsExecuted += 1;

    if (step.op === "push") {
      if (incomingIdx >= config.incomingStream.length) {
        addException("Syntax error: push() on empty incoming stream.");
      } else if (stack.length >= config.maxStructureSize) {
        addException("Memory error: stack overflow.");
      } else {
        stack.push(config.incomingStream[incomingIdx++]);
      }
    } else if (step.op === "pop") {
      if (stack.length === 0) {
        addException("Syntax error: pop() on empty stack.");
      } else {
        output.push(stack.pop()!);
      }
    } else if (step.op === "enqueue") {
      if (incomingIdx >= config.incomingStream.length) {
        addException("Syntax error: enqueue() on empty incoming stream.");
      } else if (queue.length >= config.maxStructureSize) {
        addException("Memory error: queue overflow.");
      } else {
        queue.push(config.incomingStream[incomingIdx++]);
      }
    } else if (step.op === "dequeue") {
      if (queue.length === 0) {
        addException("Syntax error: dequeue() on empty queue.");
      } else {
        output.push(queue.shift()!);
      }
    }
  }

  const target = config.targetOutput;
  const success =
    output.length === target.length &&
    output.every((v, i) => v === target[i]) &&
    exceptions === 0;

  const memoryEfficiencyPct =
    opsExecuted > 0
      ? Math.min(100, Math.round((config.optimalOps / opsExecuted) * 100))
      : 0;

  const syntaxExceptionPct =
    opsExecuted > 0 ? Math.round((exceptions / opsExecuted) * 100) : 0;

  return {
    success,
    output,
    exceptions,
    opsExecuted,
    incomingUsed: incomingIdx,
    memoryEfficiencyPct,
    syntaxExceptionPct,
    exceptionMessages,
  };
}

export function scoreCodeStackSession(
  config: CodeStackLevelConfig,
  program: CodeStackProgramStep[],
  runAttempts: number,
  durationMs: number,
  baseXp: number
): {
  score: number;
  maxScore: number;
  accuracyPct: number;
  xpEarned: number;
  passed: boolean;
  opsUsed: number;
  optimalOps: number;
  memoryEfficiencyPct: number;
  syntaxExceptionPct: number;
  exceptionsCount: number;
} {
  const run = runCodeStack(config, program);
  const opsUsed = program.length;
  const optimalOps = config.optimalOps;
  const maxScore = 100;

  let accuracyPct = 0;
  if (run.success) {
    const mem = run.memoryEfficiencyPct;
    const syntaxPenalty = Math.min(25, run.syntaxExceptionPct);
    const attemptPenalty = Math.min(15, Math.max(0, runAttempts - 1) * 3);
    const sizeBonus = opsUsed <= optimalOps ? 8 : 0;
    accuracyPct = Math.max(
      60,
      Math.min(100, Math.round(mem * 0.5 + (100 - syntaxPenalty) * 0.4 + sizeBonus - attemptPenalty))
    );
  } else if (
    run.output.length === config.targetOutput.length &&
    run.exceptions === 0
  ) {
    const matches = run.output.filter((v, i) => v === config.targetOutput[i]).length;
    accuracyPct = Math.round((matches / config.targetOutput.length) * 55);
  } else if (run.output.length > 0) {
    const matches = run.output.filter((v, i) => config.targetOutput[i] === v).length;
    accuracyPct = Math.round((matches / config.targetOutput.length) * 35);
  }

  const passed = run.success && accuracyPct >= 60;
  const score = passed ? accuracyPct : Math.round(accuracyPct * 0.85);

  let xpEarned = 0;
  if (passed) {
    xpEarned = Math.round(baseXp * (accuracyPct / 100));
    if (run.syntaxExceptionPct === 0) xpEarned += Math.round(baseXp * 0.1);
    if (runAttempts === 1) xpEarned += Math.round(baseXp * 0.08);
  } else {
    xpEarned = Math.round(baseXp * 0.12 * (accuracyPct / 100));
  }

  return {
    score,
    maxScore,
    accuracyPct,
    xpEarned,
    passed,
    opsUsed,
    optimalOps,
    memoryEfficiencyPct: run.memoryEfficiencyPct,
    syntaxExceptionPct: run.syntaxExceptionPct,
    exceptionsCount: run.exceptions,
  };
}
