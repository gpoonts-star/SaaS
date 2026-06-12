"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { listClasses } from "@/app/actions/classes";
import {
  createLiveQuizSession,
  listLiveQuizSessions,
  listQuizTopics,
  type LiveQuizSessionListItem,
  type QuizTopicListItem,
} from "@/app/actions/live-quiz";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { LiveQuizHubSkeleton } from "@/components/ui/page-loading";
import { TeacherQuizBuilder } from "@/components/live-quiz/teacher-quiz-builder";
import { cn } from "@/lib/utils";
import type { PlatformMessages } from "@/lib/i18n/platform-messages";
import type { LiveQuizSessionStatus } from "@/lib/quiz/types";
import { Bot, Calculator, Crown, Loader2, PenLine, Plus, Radio } from "lucide-react";

function statusLabel(
  t: PlatformMessages["liveQuiz"],
  status: LiveQuizSessionStatus
) {
  if (status === "lobby") return t.statusLobby;
  if (status === "live") return t.statusLive;
  return t.statusEnded;
}

function categoryMeta(t: PlatformMessages["liveQuiz"], cat: string) {
  const map: Record<string, { label: string; icon: typeof Bot; color: string }> = {
    robotics: { label: t.categoryRobotics, icon: Bot, color: "text-sky-600" },
    math: { label: t.categoryMath, icon: Calculator, color: "text-violet-600" },
    chess: { label: t.categoryChess, icon: Crown, color: "text-amber-700" },
    custom: { label: t.categoryCustom, icon: PenLine, color: "text-emerald-600" },
  };
  return map[cat] ?? map.custom;
}

export function TeacherLiveQuizHub() {
  const router = useRouter();
  const t = usePlatformMessages().liveQuiz;
  const [topics, setTopics] = useState<QuizTopicListItem[]>([]);
  const [sessions, setSessions] = useState<LiveQuizSessionListItem[]>([]);
  const [classes, setClasses] = useState<{ id: string; name: string }[]>([]);
  const [classId, setClassId] = useState("");
  const [topicId, setTopicId] = useState("");
  const [allowOffline, setAllowOffline] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, startTransition] = useTransition();

  useEffect(() => {
    void (async () => {
      try {
        const [topicsRes, sessionsRes, classesRes] = await Promise.all([
          listQuizTopics(),
          listLiveQuizSessions(),
          listClasses(),
        ]);
        if (topicsRes.success) {
          setTopics(topicsRes.data);
          if (topicsRes.data.length > 0) setTopicId((prev) => prev || topicsRes.data[0].id);
        } else {
          setError(topicsRes.error);
        }
        if (sessionsRes.success) setSessions(sessionsRes.data);
        if (classesRes.success) {
          setClasses(classesRes.data.map((x) => ({ id: x.id, name: x.name })));
          if (classesRes.data[0]) setClassId((prev) => prev || classesRes.data[0].id);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const myTopics = topics.filter((t) => t.isMine);

  function handleTopicSaved(topicId: string) {
    void listQuizTopics().then((res) => {
      if (res.success) {
        setTopics(res.data);
        setTopicId(topicId);
      }
    });
  }

  function handleTopicDeleted(deletedId: string) {
    setTopics((prev) => {
      const remaining = prev.filter((x) => x.id !== deletedId);
      setTopicId((current) =>
        current === deletedId ? remaining[0]?.id ?? "" : current
      );
      return remaining;
    });
  }

  const topicsByCategory = topics.reduce<Record<string, QuizTopicListItem[]>>(
    (acc, topic) => {
      (acc[topic.category] ??= []).push(topic);
      return acc;
    },
    {}
  );

  function handleCreate() {
    if (!classId || !topicId) {
      setError(t.selectClassTopic);
      return;
    }
    setError(null);
    startTransition(async () => {
      const res = await createLiveQuizSession({
        classId,
        topicId,
        allowOffline,
      });
      if (!res.success) {
        setError(res.error);
        return;
      }
      router.push(`/dashboard/live-quiz/${res.data.sessionId}`);
    });
  }

  if (loading) {
    return <LiveQuizHubSkeleton />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Radio className="h-7 w-7 text-primary" />
          {t.teacherTitle}
        </h1>
        <p className="mt-1 text-muted-foreground">{t.teacherDesc}</p>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <TeacherQuizBuilder
        myTopics={myTopics}
        onSaved={handleTopicSaved}
        onDeleted={handleTopicDeleted}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            {t.createTitle}
          </CardTitle>
          <CardDescription>{t.createDesc}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="quiz-class">{t.classLabel}</Label>
              <select
                id="quiz-class"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {classes.length === 0 && <option value="">{t.noClasses}</option>}
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={allowOffline}
                  onChange={(e) => setAllowOffline(e.target.checked)}
                  className="h-4 w-4 rounded border-input accent-primary"
                />
                {t.allowOffline}
              </label>
            </div>
          </div>

          {topics.length === 0 && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
              {t.noTopicsHint}
            </p>
          )}

          {Object.entries(topicsByCategory).map(([cat, items]) => {
            const meta = categoryMeta(t, cat);
            const Icon = meta.icon;
            return (
              <div key={cat} className="space-y-3">
                <h3 className={cn("flex items-center gap-2 font-semibold", meta.color)}>
                  <Icon className="h-4 w-4" />
                  {meta.label}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => setTopicId(topic.id)}
                      className={cn(
                        "rounded-xl border-2 p-4 text-left transition-all",
                        topicId === topic.id
                          ? "border-primary bg-primary/5 shadow-sm"
                          : "border-border hover:border-primary/40"
                      )}
                    >
                      <p className="font-medium">{topic.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                        {topic.description}
                      </p>
                      <p className="mt-2 text-xs text-primary">
                        {t.questionsEach
                          .replace("{count}", String(topic.questionCount))
                          .replace("{seconds}", String(topic.questionDurationSec))}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

          <Button
            size="lg"
            className="w-full gap-2 sm:w-auto"
            disabled={pending || !classId || !topicId}
            onClick={handleCreate}
          >
            {pending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Radio className="h-4 w-4" />
            )}
            {t.createAndOpen}
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">{t.yourSessions}</h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t.noSessions}</p>
        ) : (
          <div className="grid gap-3">
            {sessions.map((s) => (
              <Link key={s.id} href={`/dashboard/live-quiz/${s.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <div>
                      <CardTitle className="text-base">{s.topicTitle}</CardTitle>
                      <CardDescription>
                        {s.className} · {s.joinCode}
                      </CardDescription>
                    </div>
                    <Badge
                      className={cn(
                        s.status === "live" && "bg-primary",
                        s.status === "lobby" && "bg-amber-500",
                        s.status === "ended" && "bg-muted-foreground"
                      )}
                    >
                      {statusLabel(t, s.status)}
                    </Badge>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    {t.sessionJoined.replace("{count}", String(s.participantCount))} ·{" "}
                    {t.sessionQuestions.replace("{count}", String(s.questionCount))}
                    {s.allowOffline && ` · ${t.offlineOk}`}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
