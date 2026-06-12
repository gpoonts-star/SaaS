"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  joinLiveQuizByCode,
  listLiveQuizSessions,
  type LiveQuizSessionListItem,
} from "@/app/actions/live-quiz";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { InlineLoading } from "@/components/ui/page-loading";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { PlatformMessages } from "@/lib/i18n/platform-messages";
import type { LiveQuizSessionStatus } from "@/lib/quiz/types";
import { Radio, ChevronRight, HelpCircle, Users, KeyRound, Loader2 } from "lucide-react";

function formatCount(template: string, count: number) {
  return template.replace("{count}", String(count));
}

function statusLabel(
  t: PlatformMessages["liveQuiz"],
  status: LiveQuizSessionStatus
) {
  if (status === "lobby") return t.statusLobby;
  if (status === "live") return t.statusLive;
  return t.statusEnded;
}

export function StudentLiveQuizHub() {
  const router = useRouter();
  const t = usePlatformMessages().liveQuiz;
  const [sessions, setSessions] = useState<LiveQuizSessionListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    void listLiveQuizSessions()
      .then((res) => {
        if (res.success) setSessions(res.data);
        else setError(res.error);
      })
      .finally(() => setLoading(false));
  }, []);

  const active = sessions.filter((s) => s.status === "lobby" || s.status === "live");
  const past = sessions.filter((s) => s.status === "ended" && s.allowOffline);

  function handleJoinByCode() {
    setJoinError(null);
    startTransition(async () => {
      const res = await joinLiveQuizByCode(joinCode);
      if (!res.success) {
        setJoinError(res.error);
        return;
      }
      router.push(`/dashboard/live-quiz/${res.data.sessionId}`);
    });
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-8">
        <div className="space-y-2 border-b border-border/40 pb-5">
          <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight">
            {t.studentTitle}
          </h1>
          <InlineLoading label={t.loadingSessions} />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-24 w-full rounded-2xl" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="space-y-2 border-b border-border/40 pb-5">
        <h1 className="flex items-center gap-2.5 text-2xl font-extrabold tracking-tight">
          <Radio className="h-7 w-7 text-primary animate-pulse" />
          {t.studentTitle}
        </h1>
        <p className="text-sm text-muted-foreground leading-relaxed">{t.studentDesc}</p>
      </div>

      <Card className="border-primary/20 bg-primary/5 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base font-bold">
            <KeyRound className="h-5 w-5 text-primary" />
            {t.joinByCodeTitle}
          </CardTitle>
          <CardDescription className="text-sm leading-relaxed">{t.joinByCodeDesc}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row">
          <Input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder={t.joinCodePlaceholder}
            maxLength={6}
            className="font-mono uppercase tracking-widest sm:max-w-[200px]"
            aria-label={t.joinByCodeTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter" && joinCode.trim().length === 6) handleJoinByCode();
            }}
          />
          <Button
            className="gap-2 font-semibold sm:w-auto"
            disabled={pending || joinCode.trim().length !== 6}
            onClick={handleJoinByCode}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Radio className="h-4 w-4" />
            )}
            {pending ? t.joining : t.joinByCodeButton}
          </Button>
        </CardContent>
        {joinError && (
          <CardContent className="pt-0">
            <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {joinError}
            </p>
          </CardContent>
        )}
      </Card>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <section className="space-y-4">
        <h2 className="text-lg font-bold tracking-tight text-foreground/90 flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-primary"></span>
          </span>
          <span>{t.activeRooms}</span>
        </h2>
        {active.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border/80 bg-muted/20 p-8 text-center">
            <p className="text-sm text-muted-foreground font-medium">{t.noActiveRooms}</p>
          </div>
        ) : (
          <div className="grid gap-3.5">
            {active.map((s) => (
              <SessionCard key={s.id} session={s} t={t} />
            ))}
          </div>
        )}
      </section>

      {past.length > 0 && (
        <section className="space-y-4 pt-2">
          <h2 className="text-lg font-bold tracking-tight text-foreground/90 flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-muted-foreground/60" />
            <span>{t.practiceOffline}</span>
          </h2>
          <div className="grid gap-3.5">
            {past.map((s) => (
              <SessionCard key={s.id} session={s} t={t} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function SessionCard({
  session,
  t,
}: {
  session: LiveQuizSessionListItem;
  t: PlatformMessages["liveQuiz"];
}) {
  const isLive = session.status === "live";
  const isLobby = session.status === "lobby";

  return (
    <Link href={`/dashboard/live-quiz/${session.id}`} className="group block">
      <Card className="relative overflow-hidden transition-all duration-300 hover:scale-[1.01] hover:-translate-y-[1px] hover:border-primary/30 hover:shadow-md hover:shadow-primary/5 bg-background/50">
        <CardHeader className="flex flex-row items-start justify-between gap-4 pb-3">
          <div className="space-y-1">
            <CardTitle className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
              {session.topicTitle}
            </CardTitle>
            <CardDescription className="text-xs font-semibold text-muted-foreground/80 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <span>{session.className}</span>
              <span className="text-border">•</span>
              <span className="font-mono bg-muted px-1.5 py-0.5 rounded text-[10px]">
                {t.codeLabel}: {session.joinCode}
              </span>
            </CardDescription>
          </div>

          <div className="flex items-center gap-1.5 rounded-xl border border-border bg-background px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider">
            {isLive ? (
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
              </span>
            ) : (
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full",
                  isLobby && "bg-amber-500 animate-pulse",
                  session.status === "ended" && "bg-muted-foreground"
                )}
              />
            )}
            <span
              className={cn(
                isLive && "text-primary",
                isLobby && "text-amber-600 dark:text-amber-400",
                session.status === "ended" && "text-muted-foreground"
              )}
            >
              {statusLabel(t, session.status)}
            </span>
          </div>
        </CardHeader>
        <CardContent className="flex items-center justify-between text-xs text-muted-foreground/90 pt-1">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5 opacity-70" />
              <span>{formatCount(t.joinedCount, session.participantCount)}</span>
            </span>
            <span className="flex items-center gap-1">
              <HelpCircle className="h-3.5 w-3.5 opacity-70" />
              <span>{formatCount(t.questionsCount, session.questionCount)}</span>
            </span>
            {session.allowOffline && session.status === "ended" && (
              <Badge variant="outline" className="text-[10px] font-semibold border-primary/20 bg-primary/5 text-primary">
                {t.offlinePracticeBadge}
              </Badge>
            )}
          </div>
          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
        </CardContent>
      </Card>
    </Link>
  );
}
