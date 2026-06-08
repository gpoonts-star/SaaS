"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { completeStroopSession } from "@/app/actions/games";
import type { StroopLevelView } from "@/app/actions/games";
import { generateStroopRounds, type StroopColorKey, type StroopRound } from "@/lib/games/stroop";
import { formatStroop } from "@/lib/i18n/stroop-messages";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Brain,
  CheckCircle2,
  Loader2,
  Sparkles,
  XCircle,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

type GamePhase = "ready" | "countdown" | "playing" | "feedback" | "results";

type StroopFlexPlayerProps = {
  sessionId: string;
  level: StroopLevelView;
};

export function StroopFlexPlayer({ sessionId, level }: StroopFlexPlayerProps) {
  const router = useRouter();
  const m = level.messages;
  const colors = level.colorDefs;
  const isRtl = level.locale === "ar";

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

  const congruentStats = useRef({ correct: 0, total: 0 });
  const incongruentStats = useRef({ correct: 0, total: 0 });
  const timeoutCount = useRef(0);
  const responseMs = useRef<number[]>([]);
  const roundStartedAt = useRef(0);

  const rounds = useMemo(
    () => generateStroopRounds(level.config),
    [level.config]
  );
  const currentRound: StroopRound | undefined = rounds[roundIndex];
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
      const avgResponseMs =
        responseMs.current.length > 0
          ? Math.round(
              responseMs.current.reduce((a, b) => a + b, 0) / responseMs.current.length
            )
          : undefined;

      startTransition(async () => {
        const res = await completeStroopSession({
          sessionId,
          roundsCorrect: finalCorrect,
          roundsPlayed: played,
          durationMs,
          congruentCorrect: congruentStats.current.correct,
          congruentTotal: congruentStats.current.total,
          incongruentCorrect: incongruentStats.current.correct,
          incongruentTotal: incongruentStats.current.total,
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
    [sessionId, clearTimer, router]
  );

  const advanceRound = useCallback(
    (wasCorrect: boolean, round?: StroopRound) => {
      if (round) {
        const bucket = round.isCongruent ? congruentStats : incongruentStats;
        bucket.current.total += 1;
        if (wasCorrect) bucket.current.correct += 1;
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
    (choice: StroopColorKey) => {
      if (phase !== "playing" || !currentRound) return;
      clearTimer();
      responseMs.current.push(Date.now() - roundStartedAt.current);
      const isCorrect = choice === currentRound.inkKey;
      setFeedback(isCorrect ? "correct" : "wrong");
      setPhase("feedback");
      window.setTimeout(() => advanceRound(isCorrect, currentRound), 450);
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
      const remaining = Math.max(0, 1 - elapsed / duration);
      setTimeLeft(remaining);
      if (elapsed >= duration) {
        clearTimer();
        timeoutCount.current += 1;
        setFeedback("wrong");
        setPhase("feedback");
        window.setTimeout(() => advanceRound(false, currentRound), 450);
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
    congruentStats.current = { correct: 0, total: 0 };
    incongruentStats.current = { correct: 0, total: 0 };
    timeoutCount.current = 0;
    responseMs.current = [];
    setPhase("countdown");
  }

  if (phase === "results") {
    const passed = (results?.accuracyPct ?? 0) >= 60;
    return (
      <div
        className="mx-auto max-w-lg space-y-6 text-center"
        dir={isRtl ? "rtl" : undefined}
      >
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
        <div>
          <h2 className="text-2xl font-bold">
            {passed ? m.levelComplete : m.keepPracticing}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {results
              ? `${results.accuracyPct}% · ${formatStroop(m.accuracyPoints, {
                  score: results.score,
                  max: results.maxScore,
                })}`
              : m.couldNotSave}
          </p>
        </div>
        {results && (
          <div className="rounded-xl border bg-card p-6">
            <p className="flex items-center justify-center gap-2 text-lg font-semibold text-primary">
              <Zap className="h-5 w-5" />+{results.xpEarned} XP
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {formatStroop(m.totalXpLevel, {
                xp: results.totalXp.toLocaleString(),
                level: results.level,
              })}
            </p>
            {results.leveledUp && (
              <Badge className="mt-3 bg-primary text-primary-foreground">{m.levelUp}</Badge>
            )}
          </div>
        )}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Button asChild variant="outline">
            <Link href="/dashboard/games/stroop-flex">{m.levelMap}</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/games">{m.allGames}</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div
      className="mx-auto max-w-xl space-y-6"
      dir={isRtl ? "rtl" : undefined}
    >
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" className="gap-2" asChild>
          <Link href="/dashboard/games/stroop-flex">
            <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
            {m.exit}
          </Link>
        </Button>
        <Badge variant="outline">
          {m.round} {Math.min(roundIndex + 1, rounds.length)}/{rounds.length}
        </Badge>
      </div>

      <div className="text-center">
        <p className="text-sm font-medium text-primary">{level.title}</p>
        <h1 className="mt-1 flex items-center justify-center gap-2 text-xl font-bold">
          <Brain className="h-5 w-5 text-primary" />
          {m.gameTitle}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">{m.tapInkNotWord}</p>
      </div>

      {phase === "ready" && (
        <div className="rounded-2xl border bg-card p-8 text-center shadow-sm">
          <Sparkles className="mx-auto h-10 w-10 text-primary" />
          <p className="mt-4 text-muted-foreground">
            {formatStroop(m.roundsEach, {
              rounds: level.config.rounds,
              seconds: (level.config.timePerRoundMs / 1000).toFixed(1),
            })}
          </p>
          <Button className="mt-6 w-full sm:w-auto" size="lg" onClick={startCountdown}>
            {m.startLevel}
          </Button>
        </div>
      )}

      {phase === "countdown" && (
        <div className="flex min-h-[280px] items-center justify-center rounded-2xl border bg-card">
          <span className="animate-pulse text-7xl font-bold tabular-nums text-primary">
            {countdown || m.go}
          </span>
        </div>
      )}

      {(phase === "playing" || phase === "feedback") && currentRound && (
        <div className="space-y-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-[width] duration-75",
                timeLeft < 0.35 ? "bg-destructive" : "bg-primary"
              )}
              style={{ width: `${timeLeft * 100}%` }}
            />
          </div>

          <div
            className={cn(
              "relative flex min-h-[200px] flex-col items-center justify-center rounded-2xl border-2 bg-card p-8 shadow-inner transition-colors",
              feedback === "correct" && "border-primary bg-primary/5",
              feedback === "wrong" && "border-destructive/50 bg-destructive/5"
            )}
          >
            <p
              className="select-none text-5xl font-black tracking-widest sm:text-6xl"
              style={{ color: colors[currentRound.inkKey].hex }}
            >
              {colors[currentRound.wordKey].word}
            </p>
            {feedback && (
              <p
                className={cn(
                  "mt-4 text-sm font-semibold",
                  feedback === "correct" ? "text-primary" : "text-destructive"
                )}
              >
                {feedback === "correct"
                  ? m.nice
                  : `${m.inkWas} ${colors[currentRound.inkKey].label}`}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {currentRound.choices.map((key) => {
              const def = colors[key];
              return (
                <button
                  key={key}
                  type="button"
                  disabled={phase !== "playing" || pending}
                  onClick={() => handleAnswer(key)}
                  className={cn(
                    "rounded-xl border-2 py-4 text-sm font-bold uppercase tracking-wide text-white shadow-md transition-transform active:scale-95 disabled:opacity-60",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                  )}
                  style={{ backgroundColor: def.hex, borderColor: def.hex }}
                >
                  {def.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {pending && (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          {m.saving}
        </p>
      )}
    </div>
  );
}
