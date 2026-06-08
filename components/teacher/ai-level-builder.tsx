"use client";

import { useMemo, useState, useTransition } from "react";
import { createAiLevel, type AiGameOption } from "@/app/actions/ai-levels";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Wand2 } from "lucide-react";
import { themeFromIconKey } from "@/lib/games/game-theme";

type AiLevelBuilderProps = {
  games: AiGameOption[];
};

export function AiLevelBuilder({ games }: AiLevelBuilderProps) {
  const [gameSlug, setGameSlug] = useState<string>(games[0]?.slug ?? "stroop-flex");
  const [prompt, setPrompt] = useState("");
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<{ title: string; sort_order: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selected = useMemo(() => games.find((g) => g.slug === gameSlug) ?? games[0], [games, gameSlug]);
  const theme = themeFromIconKey(selected?.icon_key);
  const Icon = theme.Icon;

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5 text-primary" />
            AI Level Builder
          </CardTitle>
          <CardDescription>
            Describe the level in a few words. We’ll generate title, description, and config using existing levels as context.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Game</p>
            <div className="flex flex-wrap gap-2">
              {games.map((g) => {
                const t = themeFromIconKey(g.icon_key);
                const GIcon = t.Icon;
                const active = g.slug === gameSlug;
                return (
                  <button
                    key={g.slug}
                    type="button"
                    onClick={() => setGameSlug(g.slug)}
                    className={[
                      "flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors",
                      active ? "border-primary/50 bg-accent" : "hover:bg-accent/40",
                    ].join(" ")}
                  >
                    <span className={["flex h-8 w-8 items-center justify-center rounded-md", t.iconBox].join(" ")}>
                      <GIcon className="h-4 w-4" />
                    </span>
                    <span className="font-medium">{g.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">Level description (teacher)</p>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Example: “7×7 maze with two corridors; force IF/ELSE decision; goal in bottom-right.”"
              className="min-h-[120px]"
              disabled={pending}
            />
            <p className="text-[11px] text-muted-foreground">
              Tip: include 1–2 constraints (size, difficulty, key mechanic).
            </p>
          </div>

          <div className="flex gap-2">
            <Button
              className="flex-1 gap-2"
              disabled={pending || !prompt.trim()}
              onClick={() => {
                setError(null);
                setResult(null);
                startTransition(async () => {
                  const res = await createAiLevel({ gameSlug, teacherPrompt: prompt });
                  if (!res.success) {
                    setError(res.error);
                    return;
                  }
                  setResult({ title: res.data.title, sort_order: res.data.sort_order });
                });
              }}
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />}
              Generate level
            </Button>
            <Button
              variant="outline"
              disabled={pending}
              onClick={() => {
                setPrompt("");
                setError(null);
                setResult(null);
              }}
            >
              Clear
            </Button>
          </div>

          {error && (
            <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          {result && (
            <div className="rounded-md border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm">
              <p className="font-medium text-emerald-900 dark:text-emerald-100">Level created</p>
              <p className="mt-1 text-muted-foreground">
                <Badge variant="secondary">#{result.sort_order}</Badge> {result.title}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="lg:col-span-3">
        <CardHeader className="flex flex-row items-start justify-between gap-3">
          <div>
            <CardTitle className="flex items-center gap-2">
              <span className={["flex h-10 w-10 items-center justify-center rounded-lg", theme.iconBox].join(" ")}>
                <Icon className="h-5 w-5" />
              </span>
              {selected?.title ?? "Game"}
            </CardTitle>
            <CardDescription className="mt-1">{selected?.description ?? " "}</CardDescription>
          </div>
          <Badge variant="outline">Teacher tool</Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm text-muted-foreground">
          <p className="text-foreground font-medium">What gets generated</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Title + short description</li>
            <li>Config JSON matching the game schema</li>
            <li>`config.i18n` with EN/FR/AR title & description (used by the UI)</li>
          </ul>
          <p className="text-foreground font-medium mt-4">Notes</p>
          <ul className="list-disc pl-5 space-y-1">
            <li>We use the last few existing levels as examples to keep style consistent.</li>
            <li>If the config fails validation, add more constraints and try again.</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

