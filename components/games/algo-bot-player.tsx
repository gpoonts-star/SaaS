"use client";

import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { completeAlgoBotSession } from "@/app/actions/games";
import type { AlgoBotLevelView } from "@/app/actions/games";
import { AlgoBotGrid } from "@/components/games/algo-bot-grid";
import {
  BLOCK_PALETTE,
  countBlocks,
  createBlock,
  runProgram,
  type AlgoProgramBlock,
} from "@/lib/games/algo-bot";
import { AlgoBotProgramEditor } from "@/components/games/algo-bot-program-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ALGO_BLOCK_STYLE, themeFromIconKey } from "@/lib/games/game-theme";
import { formatGameUi, type GameUiMessages } from "@/lib/i18n/game-ui-messages";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type AlgoBotPlayerProps = {
  sessionId: string;
  level: AlgoBotLevelView;
  ui: GameUiMessages;
  isRtl?: boolean;
};

type Phase = "build" | "running" | "results";

export function AlgoBotPlayer({ sessionId, level, ui, isRtl }: AlgoBotPlayerProps) {
  const theme = themeFromIconKey("algo");
  const GameIcon = theme.Icon;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [phase, setPhase] = useState<Phase>("build");
  const [program, setProgram] = useState<AlgoProgramBlock[]>([]);
  const [robotPos, setRobotPos] = useState<[number, number]>(level.config.start);
  const [robotDir, setRobotDir] = useState(level.config.startDir);
  const [runAttempts, setRunAttempts] = useState(0);
  const [lastRunOk, setLastRunOk] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{
    score: number;
    accuracyPct: number;
    xpEarned: number;
    totalXp: number;
    level: number;
    leveledUp: boolean;
    efficiencyPct: number;
    blocksUsed: number;
  } | null>(null);
  const startedAt = useRef(Date.now());

  const blockCount = useMemo(() => countBlocks(program), [program]);

  const addBlock = useCallback((kind: AlgoProgramBlock["kind"]) => {
    const meta = BLOCK_PALETTE.find((b) => b.kind === kind);
    if (blockCount >= level.config.maxBlocks) return;
    setProgram((p) => [
      ...p,
      createBlock(kind, {
        times: meta?.defaultTimes,
        condition: meta?.defaultCondition,
      }),
    ]);
  }, [blockCount, level.config.maxBlocks]);

  const runSimulation = useCallback(async () => {
    setRunAttempts((n) => n + 1);
    setPhase("running");
    setError(null);
    const run = runProgram(level.config, program);
    setLastRunOk(run.success);

    let x = level.config.start[0];
    let y = level.config.start[1];
    let dir = level.config.startDir;
    setRobotPos([x, y]);
    setRobotDir(dir);

    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));

    const stepThrough = async (blocks: AlgoProgramBlock[]) => {
      for (const block of blocks) {
        if (block.kind === "repeat" && block.body) {
          const times = Math.min(8, Math.max(2, block.times ?? 2));
          for (let t = 0; t < times; t++) {
            await stepThrough(block.body);
          }
          continue;
        }
        if (block.kind === "if_else") {
          const obs = new Set(level.config.obstacles.map(([a, b]) => `${a},${b}`));
          const deltas = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ][dir] as [number, number];
          const fx = x + deltas[0];
          const fy = y + deltas[1];
          const inB =
            fx >= 0 &&
            fy >= 0 &&
            fx < level.config.gridWidth &&
            fy < level.config.gridHeight;
          const clear = inB && !obs.has(`${fx},${fy}`);
          const branch =
            (block.condition === "front_clear" && clear) ||
            (block.condition === "front_blocked" && !clear)
              ? block.thenBranch ?? []
              : block.elseBranch ?? [];
          await stepThrough(branch);
          continue;
        }
        await delay(280);
        if (block.kind === "turn_left") {
          dir = ((dir + 3) % 4) as 0 | 1 | 2 | 3;
          setRobotDir(dir);
        } else if (block.kind === "turn_right") {
          dir = ((dir + 1) % 4) as 0 | 1 | 2 | 3;
          setRobotDir(dir);
        } else if (block.kind === "forward") {
          const deltas = [
            [0, -1],
            [1, 0],
            [0, 1],
            [-1, 0],
          ][dir] as [number, number];
          x += deltas[0];
          y += deltas[1];
          setRobotPos([x, y]);
        }
      }
    };

    await stepThrough(program);
    await delay(400);
    setPhase("build");
    if (!run.success) {
      setError("Program did not reach the goal. Adjust blocks and run again.");
    }
  }, [level.config, program]);

  const submitSolution = () => {
    setError(null);
    startTransition(async () => {
      const res = await completeAlgoBotSession({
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
        efficiencyPct: res.data.efficiencyPct,
        blocksUsed: res.data.blocksUsed,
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
          {passed ? ui.algoBot.complete : ui.algoBot.keepTrying}
        </h2>
        <p className="text-muted-foreground">
          {results.score}/{100} pts · {results.accuracyPct}% · {results.efficiencyPct}% code
          efficiency · {results.blocksUsed} blocks used
        </p>
        <p className="text-sm text-primary">+{results.xpEarned} XP</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/dashboard/games/algo-bot">{ui.algoBot.levelMap}</Link>
          </Button>
          <Button variant="outline" onClick={() => router.refresh()}>
            Play again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6" dir={isRtl ? "rtl" : undefined}>
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" className="gap-2" asChild>
          <Link href="/dashboard/games/algo-bot">
            <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
            {ui.algoBot.title}
          </Link>
        </Button>
        <Badge variant="outline">
          {blockCount}/{level.config.maxBlocks} ·{" "}
          {formatGameUi(ui.algoBot.blocksOptimal, { n: level.config.optimalBlocks })}
        </Badge>
      </div>

      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <GameIcon className="h-5 w-5 text-emerald-600" />
          {level.title}
        </h1>
        <p className="text-sm text-muted-foreground">{level.description}</p>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ui.algoBot.grid}</CardTitle>
            <CardDescription>{ui.algoBot.gridDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <AlgoBotGrid
              config={level.config}
              robotPos={robotPos}
              robotDir={robotDir}
            />
            {lastRunOk === true && (
              <p className="mt-3 text-sm font-medium text-emerald-600">{ui.algoBot.goalReached}</p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{ui.algoBot.blockPalette}</CardTitle>
              <CardDescription>{ui.algoBot.programDesc}</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {BLOCK_PALETTE.map((b) => {
                const style = ALGO_BLOCK_STYLE[b.kind];
                const Icon = style.Icon;
                return (
                <Button
                  key={b.kind}
                  type="button"
                  size="sm"
                  disabled={blockCount >= level.config.maxBlocks || phase === "running"}
                  onClick={() => addBlock(b.kind)}
                  title={b.description}
                  className={cn("gap-1 border text-white", style.chip)}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {ui.algoBot.blocks[b.kind] ?? b.label}
                </Button>
              );
              })}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{ui.algoBot.program}</CardTitle>
            </CardHeader>
            <CardContent>
              <AlgoBotProgramEditor
                program={program}
                onChange={setProgram}
                maxBlocks={level.config.maxBlocks}
                disabled={phase === "running"}
                ui={ui.algoBot}
                common={ui.common}
              />
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2">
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
              {ui.algoBot.runProgram}
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={phase === "running"}
              onClick={() => {
                setProgram([]);
                setRobotPos(level.config.start);
                setRobotDir(level.config.startDir);
                setLastRunOk(null);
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
        </div>
      </div>
    </div>
  );
}
