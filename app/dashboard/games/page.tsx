import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getPlayerStats, listSoloGames } from "@/app/actions/games";
import { PlayerXpBar } from "@/components/games/player-xp-bar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Gamepad2 } from "lucide-react";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { themeFromIconKey } from "@/lib/games/game-theme";
import { cn } from "@/lib/utils";

export default async function GamesHubPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "student") {
    redirect("/dashboard");
  }

  const [statsResult, gamesResult] = await Promise.all([
    getPlayerStats(),
    listSoloGames(),
  ]);

  const stats = statsResult.success ? statsResult.data : null;
  const games = gamesResult.success ? gamesResult.data : [];
  const { messages: t, isRtl } = await getServerLocale();

  return (
    <div className="mx-auto max-w-6xl space-y-8" dir={isRtl ? "rtl" : undefined}>
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Gamepad2 className="h-7 w-7 text-primary" />
          {t.games.title}
        </h1>
        <p className="mt-1 text-muted-foreground">{t.games.subtitle}</p>
      </div>

      {stats && <PlayerXpBar stats={stats} />}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">{t.games.availableGames}</h2>
        {!gamesResult.success && (
          <p className="text-sm text-destructive">{gamesResult.error}</p>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((game) => {
            const theme = themeFromIconKey(game.icon_key);
            const Icon = theme.Icon;
            return (
              <Link key={game.id} href={`/dashboard/games/${game.slug}`}>
                <Card className="group flex h-full flex-col transition-all hover:border-primary/40 hover:shadow-md">
                  <CardHeader className="flex flex-1 flex-col gap-3 pb-2">
                    <div
                      className={cn(
                        "flex h-12 w-12 shrink-0 items-center justify-center rounded-xl",
                        theme.iconBox
                      )}
                    >
                      <Icon className="h-6 w-6" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <CardTitle className="text-base group-hover:text-primary">
                          {game.title}
                        </CardTitle>
                        <Badge variant="secondary" className="text-[10px]">
                          {t.games.solo}
                        </Badge>
                      </div>
                      <CardDescription className="mt-1.5 line-clamp-3 text-xs">
                        {game.description}
                      </CardDescription>
                    </div>
                    <ArrowRight
                      className={cn(
                        "h-4 w-4 text-muted-foreground transition-transform group-hover:text-primary",
                        isRtl ? "rotate-180 group-hover:-translate-x-0.5" : "group-hover:translate-x-0.5"
                      )}
                    />
                  </CardHeader>
                  <CardContent className="pt-0">
                    <p className="text-[11px] text-muted-foreground">{t.games.progressHint}</p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
        {games.length === 0 && gamesResult.success && (
          <p className="text-sm text-muted-foreground">{t.games.noGames}</p>
        )}
      </div>
    </div>
  );
}
