import Link from "next/link";
import { getPlayerStats } from "@/app/actions/games";
import { PlayerXpBar } from "@/components/games/player-xp-bar";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { themeFromIconKey } from "@/lib/games/game-theme";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gamepad2, Star, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

const GAME_CARDS = [
  { href: "/dashboard/games/stroop-flex", iconKey: "stroop" as const, titleKey: "stroopTitle" as const, descKey: "stroopDesc" as const, metaKey: "stroopMeta" as const },
  { href: "/dashboard/games", iconKey: "default" as const, titleKey: "allGamesTitle" as const, descKey: "allGamesDesc" as const, metaKey: "earnXp" as const, outline: true },
  { href: "/dashboard/games/algo-bot", iconKey: "algo" as const, titleKey: "roboticsTitle" as const, descKey: "roboticsDesc" as const, metaKey: "stroopMeta" as const },
  { href: "/dashboard/games/sensor-sync", iconKey: "sensor" as const, titleKey: "sensorSyncTitle" as const, descKey: "sensorSyncDesc" as const, metaKey: "stroopMeta" as const },
  { href: "/dashboard/games/code-stack", iconKey: "stack" as const, titleKey: "codeStackTitle" as const, descKey: "codeStackDesc" as const, metaKey: "stroopMeta" as const },
  { href: "/dashboard/games/spatial-rotation", iconKey: "spatial" as const, titleKey: "spatialTitle" as const, descKey: "spatialDesc" as const, metaKey: "stroopMeta" as const },
] as const;

export async function StudentView() {
  const [statsResult, { messages: t, isRtl }] = await Promise.all([
    getPlayerStats(),
    getServerLocale(),
  ]);
  const h = t.studentHub;
  const g = t.games;
  const stats = statsResult.success ? statsResult.data : null;

  return (
    <div className="space-y-8" dir={isRtl ? "rtl" : undefined}>
      {stats ? (
        <PlayerXpBar stats={stats} />
      ) : (
        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <Badge variant="outline" className="mb-2 w-fit border-primary/40 text-primary">
              {h.badge}
            </Badge>
            <CardTitle className="text-2xl">{h.greeting}</CardTitle>
            <CardDescription>{h.greetingDesc}</CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GAME_CARDS.map((card) => {
          const theme = themeFromIconKey(card.iconKey);
          const isOutline = "outline" in card && card.outline;
          const Icon = isOutline ? Gamepad2 : theme.Icon;
          const title =
            card.titleKey === "spatialTitle"
              ? g.spatialRotation
              : h[card.titleKey];
          const desc =
            card.descKey === "spatialDesc" ? g.spatialDesc : h[card.descKey];
          const meta = card.metaKey === "earnXp" ? h.earnXp : h.stroopMeta;

          return (
            <Link key={card.href} href={card.href}>
              <Card className="h-full cursor-pointer transition-shadow hover:border-primary/30 hover:shadow-md">
                <CardHeader>
                  <div
                    className={cn(
                      "mb-2 flex h-11 w-11 items-center justify-center rounded-lg",
                      isOutline
                        ? "border-2 border-primary bg-primary/5"
                        : theme.iconBox
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-5 w-5",
                        isOutline && "text-primary"
                      )}
                    />
                  </div>
                  <CardTitle>{title}</CardTitle>
                  <CardDescription>{desc}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div
                    className={cn(
                      "flex items-center gap-2 text-sm",
                      isOutline ? "text-muted-foreground" : "text-primary"
                    )}
                  >
                    {isOutline ? (
                      <Zap className="h-4 w-4 text-primary" />
                    ) : (
                      <Star className="h-4 w-4" />
                    )}
                    <span>{meta}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
