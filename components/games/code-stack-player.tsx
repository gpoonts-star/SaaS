"use client";

import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { completeCodeStackSession } from "@/app/actions/games";
import type { CodeStackLevelView } from "@/app/actions/games";
import { CodeStackProgramEditor } from "@/components/games/code-stack-program-editor";
import { CodeStackVisual } from "@/components/games/code-stack-visual";
import {
  countProgramSteps,
  runCodeStack,
  type CodeStackProgramStep,
} from "@/lib/games/code-stack";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { themeFromIconKey } from "@/lib/games/game-theme";
import {
  formatGameUi,
  type GameUiMessages,
} from "@/lib/i18n/game-ui-messages";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  XCircle,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type CodeStackPlayerProps = {
  sessionId: string;
  level: CodeStackLevelView;
  ui: GameUiMessages;
  isRtl?: boolean;
};

type Phase = "build" | "running" | "results";

type SimState = {
  incomingIndex: number;
  stack: string[];
  queue: string[];
  output: string[];
};

function initialSim(config: CodeStackLevelView["config"]): SimState {
  return { incomingIndex: 0, stack: [], queue: [], output: [] };
}

export function CodeStackPlayer({ sessionId, level, ui, isRtl }: CodeStackPlayerProps) {
  const theme = themeFromIconKey("stack");
  const GameIcon = theme.Icon;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [phase, setPhase] = useState<Phase>("build");
  const [program, setProgram] = useState<CodeStackProgramStep[]>([]);
  const [sim, setSim] = useState<SimState>(() => initialSim(level.config));
  const [stepIndex, setStepIndex] = useState(0);
  const [highlightOp, setHighlightOp] = useState<CodeStackProgramStep["op"] | null>(null);
  const [runAttempts, setRunAttempts] = useState(0);
  const [lastRunOk, setLastRunOk] = useState<boolean | null>(null);
  const [lastExceptions, setLastExceptions] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{
    score: number;
    accuracyPct: number;
    xpEarned: number;
    totalXp: number;
    level: number;
    leveledUp: boolean;
    memoryEfficiencyPct: number;
    syntaxExceptionPct: number;
    opsUsed: number;
  } | null>(null);
  const startedAt = useRef(Date.now());

  const opCount = useMemo(() => countProgramSteps(program), [program]);

  const targetPreview = level.config.targetOutput.join(" → ");

  const resetSim = useCallback(() => {
    setSim(initialSim(level.config));
    setStepIndex(0);
    setHighlightOp(null);
    setLastExceptions([]);
  }, [level.config]);

  const runSimulation = useCallback(async () => {
    setRunAttempts((n) => n + 1);
    setPhase("running");
    setError(null);
    resetSim();

    const preview = runCodeStack(level.config, program);
    setLastExceptions(preview.exceptionMessages);

    let incomingIdx = 0;
    const stack: string[] = [];
    const queue: string[] = [];
    const output: string[] = [];
    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

    for (let i = 0; i < program.length; i++) {
      const step = program[i];
      setStepIndex(i);
      setHighlightOp(step.op);
      await delay(450);

      const cfg = level.config;
      if (step.op === "push") {
        if (incomingIdx < cfg.incomingStream.length && stack.length < cfg.maxStructureSize) {
          stack.push(cfg.incomingStream[incomingIdx++]);
        }
      } else if (step.op === "pop" && stack.length > 0) {
        output.push(stack.pop()!);
      } else if (step.op === "enqueue") {
        if (incomingIdx < cfg.incomingStream.length && queue.length < cfg.maxStructureSize) {
          queue.push(cfg.incomingStream[incomingIdx++]);
        }
      } else if (step.op === "dequeue" && queue.length > 0) {
        output.push(queue.shift()!);
      }

      setSim({
        incomingIndex: incomingIdx,
        stack: [...stack],
        queue: [...queue],
        output: [...output],
      });
      await delay(280);
    }

    setHighlightOp(null);
    await delay(400);

    const final = runCodeStack(level.config, program);
    setLastRunOk(final.success);
    setLastExceptions(final.exceptionMessages);
    setPhase("build");

    if (!final.success) {
      setError(
        final.exceptionMessages[0] ??
          `Output [${final.output.join(", ")}] does not match target [${level.config.targetOutput.join(", ")}].`
      );
    }
  }, [level.config, program, resetSim]);

  const submitSolution = () => {
    setError(null);
    startTransition(async () => {
      const res = await completeCodeStackSession({
        sessionId,
        program,
        runAttempts: Math.max(1, runAttempts),
        durationMs: Date.now() - startedAt.current,
      });
      if (!res.success) {
        setError(res.error);
        return;
      }
      setResults({
        score: res.data.score,
        accuracyPct: res.data.accuracyPct,
        xpEarned: res.data.xpEarned,
        totalXp: res.data.totalXp,
        level: res.data.level,
        leveledUp: res.data.leveledUp,
        memoryEfficiencyPct: res.data.memoryEfficiencyPct,
        syntaxExceptionPct: res.data.syntaxExceptionPct,
        opsUsed: res.data.opsUsed,
      });
      setPhase("results");
    });
  };

  if (phase === "results" && results) {
    const passed = results.accuracyPct >= 60;
    return (
      <div className="mx-auto max-w-2xl space-y-6 text-center">
        {passed ? (
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
        ) : (
          <XCircle className="mx-auto h-16 w-16 text-destructive" />
        )}
        <h2 className="text-2xl font-bold">
          {passed ? ui.codeStack.complete : ui.codeStack.keepTrying}
        </h2>
        <p className="text-muted-foreground">
          {results.score}/100 · {results.memoryEfficiencyPct}% memory efficiency ·{" "}
          {results.syntaxExceptionPct}% syntax exceptions
        </p>
        <p className="text-sm text-primary">+{results.xpEarned} XP</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/dashboard/games/code-stack">{ui.codeStack.levelMap}</Link>
          </Button>
          <Button variant="outline" onClick={() => router.refresh()}>
            Play again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6" dir={isRtl ? "rtl" : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button variant="ghost" size="sm" className="gap-2" asChild>
          <Link href="/dashboard/games/code-stack">
            <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
            {ui.codeStack.title}
          </Link>
        </Button>
        <div className="flex flex-wrap gap-2">
          <Badge variant="outline">
            {opCount}/{level.config.maxOps}
          </Badge>
          <Badge variant="secondary">
            {formatGameUi(ui.codeStack.opsOptimal, { n: level.config.optimalOps })}
          </Badge>
        </div>
      </div>

      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <GameIcon className="h-5 w-5 text-violet-600" />
          {level.title}
        </h1>
        <p className="text-sm text-muted-foreground">{level.description}</p>
        <p className="mt-2 inline-block rounded bg-violet-500/10 px-2 py-1 font-mono text-xs text-violet-800 dark:text-violet-200">
          {ui.codeStack.target}: {targetPreview}
        </p>
      </div>

      {error && (
        <div className="flex gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {lastExceptions.length > 0 && phase === "build" && lastRunOk === false && (
        <div className="rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-900 dark:text-amber-100">
          <p className="font-medium">{ui.codeStack.syntaxLog}</p>
          <ul className="mt-1 list-disc pl-4 text-xs">
            {lastExceptions.slice(0, 4).map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-5 xl:items-start">
        <Card className="xl:col-span-3">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ui.codeStack.warehouse}</CardTitle>
            <CardDescription>{ui.codeStack.warehouseDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <CodeStackVisual
              config={level.config}
              incomingIndex={sim.incomingIndex}
              stack={sim.stack}
              queue={sim.queue}
              output={sim.output}
              highlightOp={highlightOp}
            />
            {lastRunOk === true && (
              <p className="mt-4 text-sm font-medium text-emerald-600">
                {ui.codeStack.matched}
              </p>
            )}
            {phase === "running" && program.length > 0 && (
              <p className="mt-3 text-xs text-muted-foreground">
                {formatGameUi(ui.codeStack.runningStep, {
                  current: Math.min(stepIndex + 1, program.length),
                  total: program.length,
                })}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className="xl:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ui.codeStack.program}</CardTitle>
            <CardDescription>{ui.codeStack.programDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <CodeStackProgramEditor
              config={level.config}
              program={program}
              ui={ui.codeStack}
              common={ui.common}
              onChange={(p) => {
                setProgram(p);
                setLastRunOk(null);
              }}
              disabled={phase === "running"}
            />
            <div className="flex flex-wrap gap-2 border-t border-border/60 pt-4">
              <Button
                className="gap-2 flex-1"
                disabled={program.length === 0 || phase === "running" || pending}
                onClick={() => void runSimulation()}
              >
                {phase === "running" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
                {ui.codeStack.runSequence}
              </Button>
              <Button
                variant="outline"
                size="icon"
                disabled={phase === "running"}
                onClick={() => {
                  setProgram([]);
                  resetSim();
                  setLastRunOk(null);
                  setError(null);
                }}
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
              <Button
                className="gap-2 flex-1"
                disabled={!lastRunOk || pending || phase === "running"}
                onClick={submitSolution}
              >
                {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : ui.common.submit}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
