"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { completeSpatialSession } from "@/app/actions/games";
import type { SpatialLevelView } from "@/app/actions/games";
import { SpatialGrid } from "@/components/games/spatial-grid";
import {
  generateSpatialRounds,
  type RotationDeg,
  type SpatialRound,
} from "@/lib/games/spatial-rotation";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  CheckCircle2,
  Grid3x3,
  Loader2,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { themeFromIconKey } from "@/lib/games/game-theme";
import { formatGameUi, type GameUiMessages } from "@/lib/i18n/game-ui-messages";
import { cn } from "@/lib/utils";

type GamePhase = "ready" | "countdown" | "playing" | "feedback" | "results";

type SpatialRotationPlayerProps = {
  sessionId: string;
  level: SpatialLevelView;
  ui: GameUiMessages;
  isRtl?: boolean;
};

type RotationStats = Record<"90" | "180" | "270", { correct: number; total: number }>;

export function SpatialRotationPlayer({
  sessionId,
  level,
  ui,
  isRtl,
}: SpatialRotationPlayerProps) {
  const theme = themeFromIconKey("spatial");
  const GameIcon = theme.Icon;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [countdown, setCountdown] = useState(3);
  const [roundIndex, setRoundIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "wrong" | null>(null);
  const [timeLeft, setTimeLeft] = useState(1);
  const [results, setResults] = useState<{
    score: number;
    maxScore: number;
    accuracyPct: number;
    xpEarned: number;
    totalXp: number;
    level: number;
    leveledUp: boolean;
  } | null>(null);

  const rotStats = useRef<RotationStats>({
    "90": { correct: 0, total: 0 },
    "180": { correct: 0, total: 0 },
    "270": { correct: 0, total: 0 },
  });
  const timeoutCount = useRef(0);
  const responseMs = useRef<number[]>([]);
  const roundStartedAt = useRef(0);

  const rounds = useMemo(
    () => generateSpatialRounds(level.config),
    [level.config]
  );
  const currentRound: SpatialRound | undefined = rounds[roundIndex];
  const startedAt = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const finishGame = useCallback(
    (finalCorrect: number, played: number) => {
      clearTimer();
      const durationMs = Date.now() - startedAt.current;
      const rs = rotStats.current;
      const avgResponseMs =
        responseMs.current.length > 0
          ? Math.round(
              responseMs.current.reduce((a, b) => a + b, 0) / responseMs.current.length
            )
          : undefined;

      startTransition(async () => {
        const res = await completeSpatialSession({
          sessionId,
          roundsCorrect: finalCorrect,
          roundsPlayed: played,
          durationMs,
          gridSize: level.config.gridSize,
          rot90Correct: rs["90"].correct,
          rot90Total: rs["90"].total,
          rot180Correct: rs["180"].correct,
          rot180Total: rs["180"].total,
          rot270Correct: rs["270"].correct,
          rot270Total: rs["270"].total,
          timeoutCount: timeoutCount.current,
          avgResponseMs,
        });
        if (!res.success) {
          setPhase("results");
          return;
        }
        setResults(res.data);
        setPhase("results");
        router.refresh();
      });
    },
    [sessionId, level.config.gridSize, clearTimer, router]
  );

  const advanceRound = useCallback(
    (wasCorrect: boolean, rotation?: RotationDeg) => {
      if (rotation) {
        const key = String(rotation) as "90" | "180" | "270";
        rotStats.current[key].total += 1;
        if (wasCorrect) rotStats.current[key].correct += 1;
      }

      const nextCorrect = correctCount + (wasCorrect ? 1 : 0);
      const nextIndex = roundIndex + 1;
      setCorrectCount(nextCorrect);

      if (nextIndex >= rounds.length) {
        finishGame(nextCorrect, rounds.length);
        return;
      }
      setRoundIndex(nextIndex);
      setFeedback(null);
      setPhase("playing");
      setTimeLeft(1);
    },
    [correctCount, roundIndex, rounds.length, finishGame]
  );

  const handleAnswer = useCallback(
    (choiceIndex: number) => {
      if (phase !== "playing" || !currentRound) return;
      clearTimer();
      responseMs.current.push(Date.now() - roundStartedAt.current);
      const isCorrect = choiceIndex === currentRound.correctIndex;
      setFeedback(isCorrect ? "correct" : "wrong");
      setPhase("feedback");
      window.setTimeout(
        () => advanceRound(isCorrect, currentRound.targetRotation),
        500
      );
    },
    [phase, currentRound, clearTimer, advanceRound]
  );

  useEffect(() => {
    if (phase !== "playing" || !currentRound) return;
    roundStartedAt.current = Date.now();

    const duration = level.config.timePerRoundMs;
    const tick = 50;
    let elapsed = 0;
    setTimeLeft(1);

    timerRef.current = setInterval(() => {
      elapsed += tick;
      setTimeLeft(Math.max(0, 1 - elapsed / duration));
      if (elapsed >= duration) {
        clearTimer();
        timeoutCount.current += 1;
        setFeedback("wrong");
        setPhase("feedback");
        window.setTimeout(
          () => advanceRound(false, currentRound.targetRotation),
          500
        );
      }
    }, tick);

    return clearTimer;
  }, [
    phase,
    roundIndex,
    currentRound,
    level.config.timePerRoundMs,
    clearTimer,
    advanceRound,
  ]);

  useEffect(() => {
    if (phase !== "countdown") return;
    if (countdown <= 0) {
      startedAt.current = Date.now();
      setPhase("playing");
      return;
    }
    const t = window.setTimeout(() => setCountdown((c) => c - 1), 700);
    return () => clearTimeout(t);
  }, [phase, countdown]);

  function startCountdown() {
    setCountdown(3);
    setRoundIndex(0);
    setCorrectCount(0);
    rotStats.current = {
      "90": { correct: 0, total: 0 },
      "180": { correct: 0, total: 0 },
      "270": { correct: 0, total: 0 },
    };
    timeoutCount.current = 0;
    responseMs.current = [];
    setPhase("countdown");
  }

  if (phase === "results") {
    const passed = (results?.accuracyPct ?? 0) >= 60;
    return (
      <div className="mx-auto max-w-lg space-y-6 text-center">
        <div
          className={cn(
            "mx-auto flex h-20 w-20 items-center justify-center rounded-full",
            passed ? "bg-primary/15" : "bg-muted"
          )}
        >
          {passed ? (
            <CheckCircle2 className="h-10 w-10 text-primary" />
          ) : (
            <XCircle className="h-10 w-10 text-muted-foreground" />
          )}
        </div>
        <h2 className="text-2xl font-bold">
          {passed ? ui.spatial.complete : ui.spatial.keepTrying}
        </h2>
        {results && (
          <div className="rounded-xl border bg-card p-6">
            <p className="flex items-center justify-center gap-2 text-lg font-semibold text-primary">
              <Zap className="h-5 w-5" />+{results.xpEarned} XP
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {results.accuracyPct}% accuracy · {results.score}/{results.maxScore}{" "}
              points
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Total {results.totalXp.toLocaleString()} XP · Level {results.level}
            </p>
            {results.leveledUp && (
              <Badge className="mt-3 bg-primary text-primary-foreground">
                Level up!
              </Badge>
            )}
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button variant="outline" asChild>
            <Link href="/dashboard/games/spatial-rotation">{ui.spatial.levelMap}</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/games">{ui.spatial.allGames}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6" dir={isRtl ? "rtl" : undefined}>
      <div className="flex items-center justify-between">
        <Button variant="ghost" size="sm" className="gap-2" asChild>
          <Link href="/dashboard/games/spatial-rotation">
            <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
            {ui.spatial.exit}
          </Link>
        </Button>
        <Badge variant="outline">
          {Math.min(roundIndex + 1, rounds.length)}/{rounds.length}
        </Badge>
      </div>

      <div className="text-center">
        <p className="text-sm font-medium text-primary">{level.title}</p>
        <h1 className="mt-1 flex items-center justify-center gap-2 text-xl font-bold">
          <GameIcon className="h-5 w-5 text-indigo-600" />
          {ui.spatial.title}
        </h1>
      </div>

      {phase === "ready" && (
        <div className="rounded-2xl border bg-card p-8 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-indigo-600" />
          <p className="mt-4 text-muted-foreground">{ui.spatial.pickMatch}</p>
          <Button className="mt-6" size="lg" onClick={startCountdown}>
            {ui.spatial.startLevel}
          </Button>
        </div>
      )}

      {phase === "countdown" && (
        <div className="flex min-h-[320px] items-center justify-center rounded-2xl border bg-card">
          <span className="animate-pulse text-7xl font-bold text-primary">
            {countdown || ui.spatial.go}
          </span>
        </div>
      )}

      {(phase === "playing" || phase === "feedback") && currentRound && (
        <div className="space-y-6">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-75",
                timeLeft < 0.35 ? "bg-destructive" : "bg-primary"
              )}
              style={{ width: `${timeLeft * 100}%` }}
            />
          </div>

          <div className="rounded-2xl border bg-card p-6">
            <p className="text-center text-sm text-muted-foreground">
              {formatGameUi(ui.spatial.referenceHint, {
                deg: currentRound.targetRotation,
              })}
            </p>
            <div className="mt-4 flex justify-center">
              <SpatialGrid
                mask={currentRound.referenceMask}
                size={currentRound.gridSize}
                className="rounded-lg border bg-muted/30 p-3"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {currentRound.options.map((opt, i) => (
              <button
                key={i}
                type="button"
                disabled={phase !== "playing" || pending}
                onClick={() => handleAnswer(i)}
                className={cn(
                  "flex flex-col items-center gap-2 rounded-xl border-2 bg-card p-4 transition-all",
                  "hover:border-indigo-500/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  feedback &&
                    i === currentRound.correctIndex &&
                    "border-indigo-600 ring-2 ring-indigo-500/30",
                  feedback &&
                    i !== currentRound.correctIndex &&
                    phase === "feedback" &&
                    "opacity-50"
                )}
              >
                <SpatialGrid mask={opt.mask} size={currentRound.gridSize} />
              </button>
            ))}
          </div>

          {feedback && (
            <p
              className={cn(
                "text-center text-sm font-medium",
                feedback === "correct" ? "text-primary" : "text-destructive"
              )}
            >
              {feedback === "correct"
                ? ui.spatial.correct
                : formatGameUi(ui.spatial.wrongRotation, {
                    deg: currentRound.targetRotation,
                  })}
            </p>
          )}
        </div>
      )}

      {pending && (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {ui.spatial.saving}
        </p>
      )}
    </div>
  );
}
