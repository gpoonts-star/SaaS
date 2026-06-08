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
import { cn } from "@/lib/utils";
import { Bot, Calculator, Crown, Loader2, Plus, Radio } from "lucide-react";

const CATEGORY_META: Record<
  string,
  { label: string; icon: typeof Bot; color: string }
> = {
  robotics: { label: "Robotics", icon: Bot, color: "text-sky-600" },
  math: { label: "Math", icon: Calculator, color: "text-violet-600" },
  chess: { label: "Chess", icon: Crown, color: "text-amber-700" },
};

export function TeacherLiveQuizHub() {
  const router = useRouter();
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
        const [t, s, c] = await Promise.all([
          listQuizTopics(),
          listLiveQuizSessions(),
          listClasses(),
        ]);
        if (t.success) {
          setTopics(t.data);
          if (t.data.length > 0) setTopicId((prev) => prev || t.data[0].id);
        } else {
          setError(t.error);
        }
        if (s.success) setSessions(s.data);
        if (c.success) {
          setClasses(c.data.map((x) => ({ id: x.id, name: x.name })));
          if (c.data[0]) setClassId((prev) => prev || c.data[0].id);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const topicsByCategory = topics.reduce<Record<string, QuizTopicListItem[]>>(
    (acc, t) => {
      (acc[t.category] ??= []).push(t);
      return acc;
    },
    {}
  );

  function handleCreate() {
    if (!classId || !topicId) {
      setError("Select a class and a quiz topic.");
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
          Live Quiz Room
        </h1>
        <p className="mt-1 text-muted-foreground">
          Pick a topic, create a session for your class, and run a synchronized quiz
          with all joined students.
        </p>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-primary" />
            Create live quiz
          </CardTitle>
          <CardDescription>
            Students enrolled in the selected class will see this quiz on their
            dashboard.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="quiz-class">Class</Label>
              <select
                id="quiz-class"
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
              >
                {classes.length === 0 && (
                  <option value="">No classes assigned</option>
                )}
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
                Allow offline practice after live session ends
              </label>
            </div>
          </div>

          {topics.length === 0 && (
            <p className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-900 dark:text-amber-200">
              No quiz topics loaded. Run migration{" "}
              <code className="rounded bg-muted px-1">016_seed_quiz_topics.sql</code> in
              Supabase, then refresh this page.
            </p>
          )}

          {Object.entries(topicsByCategory).map(([cat, items]) => {
            const meta = CATEGORY_META[cat] ?? CATEGORY_META.robotics;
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
                        {topic.questionCount} questions · {topic.questionDurationSec}s
                        each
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
            Create & open room
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Your sessions</h2>
        {sessions.length === 0 ? (
          <p className="text-sm text-muted-foreground">No live quizzes yet.</p>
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
                      {s.status}
                    </Badge>
                  </CardHeader>
                  <CardContent className="text-xs text-muted-foreground">
                    {s.participantCount} joined · {s.questionCount} questions
                    {s.allowOffline && " · offline OK"}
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
