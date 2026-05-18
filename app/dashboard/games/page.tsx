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
import { Brain, Gamepad2, Grid3x3, ArrowRight } from "lucide-react";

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

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <Gamepad2 className="h-7 w-7 text-primary" />
          Mind Games
        </h1>
        <p className="mt-1 text-muted-foreground">
          Solo training games — play at your own pace, earn XP, and level up.
          Live quiz battles are separate and coming soon.
        </p>
      </div>

      {stats && <PlayerXpBar stats={stats} />}

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Available games</h2>
        {!gamesResult.success && (
          <p className="text-sm text-destructive">{gamesResult.error}</p>
        )}
        <div className="grid gap-4">
          {games.map((game) => (
            <Link key={game.id} href={`/dashboard/games/${game.slug}`}>
              <Card className="group transition-all hover:border-primary/40 hover:shadow-md">
                <CardHeader className="flex flex-row items-start gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                    {game.icon_key === "stroop" ? (
                      <Brain className="h-7 w-7" />
                    ) : game.icon_key === "spatial" ? (
                      <Grid3x3 className="h-7 w-7" />
                    ) : (
                      <Gamepad2 className="h-7 w-7" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="group-hover:text-primary">
                        {game.title}
                      </CardTitle>
                      <Badge variant="secondary">Solo</Badge>
                    </div>
                    <CardDescription className="mt-1 line-clamp-2">
                      {game.description}
                    </CardDescription>
                  </div>
                  <ArrowRight className="h-5 w-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground">
                    Progress saved to your account · Earn XP per level
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
        {games.length === 0 && gamesResult.success && (
          <p className="text-sm text-muted-foreground">
            No games loaded. Run migrations 010–011 in Supabase.
          </p>
        )}
      </div>
    </div>
  );
}
