import Link from "next/link";
import { getPlayerStats } from "@/app/actions/games";
import { PlayerXpBar } from "@/components/games/player-xp-bar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, Brain, Gamepad2, Star, Trophy, Zap } from "lucide-react";

export async function StudentView() {
  const statsResult = await getPlayerStats();
  const stats = statsResult.success ? statsResult.data : null;

  return (
    <div className="space-y-8">
      {stats ? (
        <PlayerXpBar stats={stats} />
      ) : (
        <Card className="border-primary/20">
          <CardHeader className="pb-2">
            <Badge variant="outline" className="mb-2 w-fit border-primary/40 text-primary">
              Student
            </Badge>
            <CardTitle className="text-2xl">Hey, Champion!</CardTitle>
            <CardDescription>
              Play Mind Games to earn XP and level up.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/dashboard/games/stroop-flex">
          <Card className="h-full cursor-pointer transition-shadow hover:border-primary/30 hover:shadow-md">
            <CardHeader>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Brain className="h-5 w-5" />
              </div>
              <CardTitle>Stroop Flex</CardTitle>
              <CardDescription>
                Tap the ink color, not the word — train focus and speed
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-primary">
                <Star className="h-4 w-4" />
                <span>10 levels · Solo play</span>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Link href="/dashboard/games">
          <Card className="h-full cursor-pointer transition-shadow hover:border-primary/30 hover:shadow-md">
            <CardHeader>
              <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg border-2 border-primary bg-primary/5">
                <Gamepad2 className="h-5 w-5 text-primary" />
              </div>
              <CardTitle>All Mind Games</CardTitle>
              <CardDescription>
                Browse solo games and track your XP progress
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Zap className="h-4 w-4 text-primary" />
                <span>Earn XP every session</span>
              </div>
            </CardContent>
          </Card>
        </Link>

        <Card className="opacity-80 md:col-span-2">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg border-2 border-muted">
              <Bot className="h-5 w-5 text-muted-foreground" />
            </div>
            <CardTitle className="text-muted-foreground">Robotics Lab</CardTitle>
            <CardDescription>Coming soon</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Trophy className="h-4 w-4" />
              <span>Not available yet</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
