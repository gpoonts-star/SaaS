"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import Link from "next/link";
import {
  advanceLiveQuizQuestion,
  endLiveQuiz,
  getLiveQuizRoomState,
  joinLiveQuizSession,
  startLiveQuiz,
  submitLiveQuizAnswer,
  submitOfflineQuizAnswer,
  type LiveQuizRoomState,
} from "@/app/actions/live-quiz";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { PageLoading } from "@/components/ui/page-loading";
import { QuizQuestionCard } from "@/components/live-quiz/quiz-question-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ArrowLeft,
  Loader2,
  Play,
  Radio,
  SkipForward,
  Square,
  Users,
  Sparkles,
  Clipboard,
  Check,
} from "lucide-react";
import type { PlatformMessages } from "@/lib/i18n/platform-messages";
import type { LiveQuizSessionStatus } from "@/lib/quiz/types";

function statusLabel(
  t: PlatformMessages["liveQuiz"],
  status: LiveQuizSessionStatus
) {
  if (status === "lobby") return t.statusLobby;
  if (status === "live") return t.statusLive;
  return t.statusEnded;
}

type LiveQuizRoomProps = {
  sessionId: string;
};

export function LiveQuizRoom({ sessionId }: LiveQuizRoomProps) {
  const t = usePlatformMessages().liveQuiz;
  const [room, setRoom] = useState<LiveQuizRoomState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [offlineIndex, setOfflineIndex] = useState(0);
  const [copied, setCopied] = useState(false);

  const refresh = useCallback(async () => {
    const res = await getLiveQuizRoomState(sessionId);
    if (!res.success) {
      setError(res.error);
      return;
    }
    setRoom(res.data);
    setError(null);
    const offlineLen = res.data.myParticipant?.offlineAnswers.length ?? 0;
    setOfflineIndex(offlineLen);
  }, [sessionId]);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 2500);
    return () => clearInterval(id);
  }, [refresh]);

  const session = room?.session;
  const topic = room?.topic;
  const liveIdx = session?.currentQuestionIndex ?? -1;
  const isOfflinePlay =
    session?.status === "ended" && session.allowOffline && session.isStudent;
  const displayIdx = isOfflinePlay ? offlineIndex : liveIdx;
  const currentQuestion =
    topic && displayIdx >= 0 && displayIdx < topic.questions.length
      ? topic.questions[displayIdx]
      : null;

  const myLiveAnswer =
    room?.myParticipant?.answers.find((a) => a.questionIndex === liveIdx) ?? null;
  const myOfflineAnswer =
    room?.myParticipant?.offlineAnswers.find((a) => a.questionIndex === offlineIndex) ??
    null;

  useEffect(() => {
    if (!session?.questionStartedAt || session.status !== "live") {
      setSecondsLeft(null);
      return;
    }
    const duration = topic?.questionDurationSec ?? 30;
    const started = new Date(session.questionStartedAt).getTime();
    const tick = () => {
      const elapsed = Math.floor((Date.now() - started) / 1000);
      setSecondsLeft(Math.max(0, duration - elapsed));
    };
    tick();
    const id = setInterval(tick, 500);
    return () => clearInterval(id);
  }, [session?.questionStartedAt, session?.status, liveIdx, topic?.questionDurationSec]);

  useEffect(() => {
    if (isOfflinePlay && myOfflineAnswer) {
      setSelectedIndex(myOfflineAnswer.selectedIndex);
      setShowResult(true);
    } else if (!isOfflinePlay && myLiveAnswer) {
      setSelectedIndex(myLiveAnswer.selectedIndex);
      setShowResult(true);
    } else {
      setSelectedIndex(null);
      setShowResult(false);
      setFeedback(null);
    }
  }, [liveIdx, offlineIndex, isOfflinePlay, myLiveAnswer, myOfflineAnswer]);

  // Loading guard
  if (!room || !session || !topic) {
    if (error) {
      return (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      );
    }
    return <PageLoading label={t.initializingRoom} />;
  }

  // Helper actions (guaranteed narrowed types here)
  const answeredCount = room.participants.filter((p) => p.hasAnsweredCurrent).length;
  const canSubmitLive =
    session.isStudent &&
    session.status === "live" &&
    room.myParticipant &&
    !myLiveAnswer &&
    currentQuestion &&
    (secondsLeft == null || secondsLeft > 0);

  const canSubmitOffline =
    isOfflinePlay &&
    room.myParticipant &&
    !myOfflineAnswer &&
    currentQuestion &&
    !room.myParticipant.finishedOfflineAt;

  // Resolve student name safely from participants list
  const myParticipantDetails = room.myParticipant 
    ? room.participants.find((p) => p.id === room.myParticipant?.id) 
    : null;
  const studentName = myParticipantDetails?.fullName ?? t.defaultStudentName;

  // Calculate live response percentage
  const answeredPct = room.participants.length > 0 
    ? Math.round((answeredCount / room.participants.length) * 100) 
    : 0;

  function handleJoin() {
    startTransition(async () => {
      const res = await joinLiveQuizSession(sessionId);
      if (!res.success) setError(res.error);
      else await refresh();
    });
  }

  function handleCopy() {
    if (!session) return;
    navigator.clipboard.writeText(session.joinCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSubmit() {
    if (selectedIndex == null || !currentQuestion) return;
    startTransition(async () => {
      const res = isOfflinePlay
        ? await submitOfflineQuizAnswer({
            sessionId,
            questionIndex: offlineIndex,
            selectedIndex,
          })
        : await submitLiveQuizAnswer({
            sessionId,
            questionIndex: liveIdx,
            selectedIndex,
            responseMs: 0,
          });
      if (!res.success) {
        setError(res.error);
        return;
      }
      setShowResult(true);
      setFeedback(res.data.correct ? t.correct : t.incorrect);
      await refresh();
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Top Header & Navigation Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/40 pb-4">
        <Button variant="ghost" size="sm" className="gap-2 font-medium hover:bg-accent/40" asChild>
          <Link href="/dashboard/live-quiz">
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            {t.backToHub}
          </Link>
        </Button>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopy}
            title={t.copyCodeTitle}
            className="group flex items-center gap-1.5 rounded-xl border border-border bg-muted/30 px-3 py-1.5 text-xs font-semibold font-mono tracking-wider text-foreground hover:bg-muted/70 hover:border-primary/30 transition-all duration-200"
          >
            <span className="text-[10px] uppercase font-bold text-muted-foreground mr-0.5">
              {t.codeLabel}
            </span>
            <span>{session.joinCode}</span>
            {copied ? (
              <Check className="h-3 w-3 text-emerald-500 ml-1" />
            ) : (
              <Clipboard className="h-3 w-3 opacity-40 group-hover:opacity-100 transition-opacity ml-1" />
            )}
          </button>

          {/* Status Badge */}
          <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3 py-1.5 text-xs font-medium">
            {session.status === "live" ? (
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
            ) : (
              <span
                className={cn(
                  "h-2 w-2 rounded-full",
                  session.status === "lobby" && "bg-amber-500 animate-pulse",
                  session.status === "ended" && "bg-muted-foreground"
                )}
              />
            )}
            <span
              className={cn(
                "text-[10px] font-bold uppercase tracking-wider",
                session.status === "live" && "text-primary",
                session.status === "lobby" && "text-amber-600 dark:text-amber-400",
                session.status === "ended" && "text-muted-foreground"
              )}
            >
              {statusLabel(t, session.status)}
            </span>
          </div>
        </div>
      </div>

      {/* Title & Topic Details */}
      <div className="space-y-1">
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight">
          <Radio className={cn("h-6 w-6", session.status === "live" ? "text-primary animate-pulse" : "text-muted-foreground")} />
          {topic.title}
        </h1>
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-muted-foreground">
          <span>{session.className}</span>
          <span className="text-border">•</span>
          <span className="capitalize">{topic.category}</span>
          {session.allowOffline && (
            <>
              <span className="text-border">•</span>
              <span className="text-primary/80 font-medium">{t.offlineEnabled}</span>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-2xl border border-destructive/20 bg-destructive/5 px-4 py-3 text-sm text-destructive font-medium">
          {error}
        </div>
      )}

      {/* Participants Drawer (Premium Chips Grid) */}
      <Card className="border-border/50 bg-background/50 shadow-sm relative overflow-hidden">
        {/* Dynamic answered count indicator */}
        {session.status === "live" && (
          <div className="absolute top-0 left-0 right-0 h-1 bg-muted">
            <div 
              className="h-full bg-emerald-500 transition-all duration-500 ease-out" 
              style={{ width: `${answeredPct}%` }}
            />
          </div>
        )}
        
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between text-sm font-semibold text-foreground/90">
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>
                {t.participants.replace("{count}", String(room.participants.length))}
              </span>
            </span>
            {session.status === "live" && (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {t.answeredOf
                  .replace("{answered}", String(answeredCount))
                  .replace("{total}", String(room.participants.length))
                  .replace("{pct}", String(answeredPct))}
              </span>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {room.participants.length === 0 ? (
            <p className="text-xs text-muted-foreground py-1">{t.noParticipants}</p>
          ) : (
            <div className="flex flex-wrap gap-2.5">
              {room.participants.map((p) => {
                const hasAnswered = p.hasAnsweredCurrent;
                return (
                  <div
                    key={p.id}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all duration-300",
                      hasAnswered && session.status === "live"
                        ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400"
                        : "border-border/60 bg-muted/40 text-muted-foreground"
                    )}
                  >
                    <span
                      className={cn(
                        "h-1.5 w-1.5 rounded-full",
                        hasAnswered && session.status === "live"
                          ? "bg-emerald-500 animate-pulse"
                          : "bg-muted-foreground/60"
                      )}
                    />
                    <span>{p.fullName}</span>
                    <span className="opacity-60 font-mono">({p.score})</span>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Join Button for Student */}
      {session.isStudent &&
        !room.myParticipant &&
        (session.status !== "ended" || session.allowOffline) && (
        <Button
          size="lg"
          className="w-full font-bold hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 py-6 text-base shadow-md shadow-primary/10"
          disabled={pending}
          onClick={handleJoin}
        >
          {t.joinRoom}
        </Button>
      )}

      {/* Lobby - Host/Teacher Screen */}
      {session.isHost && session.status === "lobby" && (
        <Card className="relative overflow-hidden border-primary/20 bg-primary/5 shadow-md shadow-primary/5">
          <div className="absolute -right-20 -top-20 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
          <CardHeader>
            <CardTitle className="text-lg font-bold tracking-tight">{t.waitingLobby}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground leading-relaxed">
              {t.waitingLobbyDesc.replace("{className}", session.className)}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-2">
            <Button
              size="lg"
              className="gap-2 font-bold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 shadow-sm"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  const res = await startLiveQuiz(sessionId);
                  if (!res.success) setError(res.error);
                  else await refresh();
                })
              }
            >
              <Play className="h-4.5 w-4.5 fill-current" />
              {t.startForEveryone}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Active Room - Host/Teacher Screen */}
      {session.isHost && session.status === "live" && currentQuestion && (
        <Card className="border-border/50 shadow-md">
          <CardHeader className="pb-4">
            <CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base font-bold text-foreground">
              <span>{t.hostController}</span>
              <div className="flex gap-2">
                <Badge variant="secondary" className="text-xs font-semibold px-2.5 py-1">
                  {t.questionOf
                    .replace("{current}", String(liveIdx + 1))
                    .replace("{total}", String(topic.questions.length))}
                </Badge>
                {secondsLeft != null && (
                  <Badge className="text-xs font-semibold px-2.5 py-1" variant={secondsLeft <= 5 ? "destructive" : "default"}>
                    {t.secondsLeft.replace("{seconds}", String(secondsLeft))}
                  </Badge>
                )}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <QuizQuestionCard
              question={currentQuestion}
              questionNumber={liveIdx + 1}
              totalQuestions={topic.questions.length}
              selectedIndex={null}
              disabled
              onSelect={() => {}}
            />

            <div className="flex flex-wrap gap-3 pt-3 border-t border-border/40">
              <Button
                disabled={pending}
                className="gap-2 font-bold hover:scale-[1.02] active:scale-[0.98] transition-all duration-200"
                onClick={() =>
                  startTransition(async () => {
                    const res = await advanceLiveQuizQuestion(sessionId);
                    if (!res.success) setError(res.error);
                    else await refresh();
                  })
                }
              >
                <SkipForward className="h-4 w-4" />
                {t.nextQuestion}
              </Button>
              <Button
                variant="outline"
                disabled={pending}
                className="gap-2 font-bold hover:bg-destructive/5 hover:text-destructive hover:border-destructive/30 transition-all duration-200"
                onClick={() =>
                  startTransition(async () => {
                    const res = await endLiveQuiz(sessionId);
                    if (!res.success) setError(res.error);
                    else await refresh();
                  })
                }
              >
                <Square className="h-4 w-4" />
                {t.endNow}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Lobby - Student Screen (Waiting Room Redesign) */}
      {session.isStudent && session.status === "lobby" && room.myParticipant && (
        <Card className="relative overflow-hidden border-border/50 bg-background/50 shadow-md">
          <CardContent className="py-14 text-center space-y-6">
            <div className="relative flex items-center justify-center mx-auto h-16 w-16">
              <span className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-primary/10 opacity-75"></span>
              <div className="relative z-10 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/5 text-primary">
                <Sparkles className="h-8 w-8 animate-pulse text-primary" />
              </div>
            </div>
            <div className="max-w-md mx-auto space-y-2">
              <p className="text-xl font-bold tracking-tight">{t.inRoomTitle}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {t.inRoomDesc.replace("{name}", studentName)}
              </p>
            </div>
            <div className="inline-flex items-center gap-2 rounded-full bg-muted/60 px-4 py-1.5 text-xs text-muted-foreground font-semibold">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
              <span>{t.waitingTeacher}</span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Question - Student Screen */}
      {session.isStudent &&
        (canSubmitLive || canSubmitOffline || showResult) &&
        currentQuestion && (
          <Card className="relative overflow-hidden border-border/50 shadow-lg">
            {/* Color-transitioning time progress bar (ultra-premium element) */}
            {!isOfflinePlay && secondsLeft != null && (
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full transition-all duration-1000 ease-linear",
                    secondsLeft <= 5 ? "bg-destructive animate-pulse" : "bg-primary"
                  )}
                  style={{ width: `${(secondsLeft / (topic.questionDurationSec ?? 30)) * 100}%` }}
                />
              </div>
            )}

            <CardHeader className="pb-4 pt-6">
              <CardTitle className="flex items-center justify-between text-base font-bold">
                <span className="flex items-center gap-1.5">
                  <span>{isOfflinePlay ? t.offlinePracticeMode : t.liveChallenge}</span>
                  {isOfflinePlay && <Sparkles className="h-4 w-4 text-primary" />}
                </span>
                {!isOfflinePlay && secondsLeft != null && (
                  <Badge
                    className="font-bold px-2.5 py-1 text-xs"
                    variant={secondsLeft <= 5 ? "destructive" : "outline"}
                  >
                    {t.secondsLeft.replace("{seconds}", String(secondsLeft))}
                  </Badge>
                )}
              </CardTitle>
              {feedback && (
                <div
                  className={cn(
                    "mt-2 rounded-xl border px-3 py-2 text-xs font-semibold tracking-wide inline-flex items-center gap-1.5",
                    feedback === t.correct
                      ? "border-emerald-500/20 bg-emerald-500/5 text-emerald-700 dark:text-emerald-400"
                      : "border-destructive/20 bg-destructive/5 text-destructive"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      feedback === t.correct ? "bg-emerald-500" : "bg-destructive"
                    )}
                  />
                  {feedback}
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              <QuizQuestionCard
                question={currentQuestion}
                questionNumber={displayIdx + 1}
                totalQuestions={topic.questions.length}
                selectedIndex={selectedIndex}
                disabled={!canSubmitLive && !canSubmitOffline}
                showResult={showResult}
                onSelect={setSelectedIndex}
              />

              {(canSubmitLive || canSubmitOffline) && (
                <Button
                  className="w-full font-bold hover:scale-[1.01] active:scale-[0.99] transition-all duration-200 py-6 text-sm shadow-md shadow-primary/10"
                  disabled={selectedIndex == null || pending}
                  onClick={handleSubmit}
                >
                  {t.submitAnswer}
                </Button>
              )}
            </CardContent>
          </Card>
        )}

      {/* Session Ended Screen */}
      {session.status === "ended" && (
        <Card className="border-border/50 shadow-md">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-bold text-foreground">{t.sessionEnded}</CardTitle>
            <CardDescription className="text-sm text-muted-foreground leading-relaxed">
              {session.allowOffline ? t.sessionEndedOffline : t.sessionEndedClosed}
            </CardDescription>
          </CardHeader>
          {room.myParticipant && (
            <CardContent className="pt-2 border-t border-border/40 mt-3 flex items-center justify-between text-sm font-semibold">
              <span className="text-muted-foreground">{t.myFinalResults}</span>
              <div className="flex gap-3">
                <Badge variant="secondary" className="px-2.5 py-1">
                  {t.liveScore
                    .replace("{score}", String(room.myParticipant.score))
                    .replace("{total}", String(topic.questions.length))}
                </Badge>
                {room.myParticipant.offlineScore > 0 && (
                  <Badge variant="outline" className="px-2.5 py-1 text-primary border-primary/20 bg-primary/5">
                    {t.offlineScore
                      .replace("{score}", String(room.myParticipant.offlineScore))
                      .replace("{total}", String(topic.questions.length))}
                  </Badge>
                )}
              </div>
            </CardContent>
          )}
        </Card>
      )}
    </div>
  );
}
