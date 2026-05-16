import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Bot, Flame, Gamepad2, Star, Trophy, Zap } from "lucide-react";

export function StudentView() {
  const xpProgress = 72;
  const level = 14;

  return (
    <div className="space-y-8">
      <Card className="border-primary/20">
        <CardHeader className="pb-2">
          <Badge variant="outline" className="mb-2 w-fit border-primary/40 text-primary">
            Level {level} Explorer
          </Badge>
          <CardTitle className="text-2xl">Hey, Champion!</CardTitle>
          <CardDescription>
            Keep your streak alive and level up today.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-wrap gap-4">
            <div className="flex min-w-[120px] flex-1 items-center gap-3 rounded-lg border bg-muted/40 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <Zap className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">2,450</p>
                <p className="text-xs text-muted-foreground">Total XP</p>
              </div>
            </div>
            <div className="flex min-w-[120px] flex-1 items-center gap-3 rounded-lg border bg-muted/40 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary/10">
                <Flame className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-bold">12</p>
                <p className="text-xs text-muted-foreground">Day Streak</p>
              </div>
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between text-sm">
              <span className="text-muted-foreground">Progress to Level {level + 1}</span>
              <span className="font-medium text-primary">{xpProgress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${xpProgress}%` }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="cursor-pointer transition-shadow hover:shadow-md hover:border-primary/30">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Gamepad2 className="h-5 w-5" />
            </div>
            <CardTitle>Language Games</CardTitle>
            <CardDescription>
              Vocabulary battles, pronunciation challenges & more
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-primary">
              <Star className="h-4 w-4" />
              <span>+150 XP per session</span>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer transition-shadow hover:shadow-md hover:border-primary/30">
          <CardHeader>
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg border-2 border-primary bg-primary/5">
              <Bot className="h-5 w-5 text-primary" />
            </div>
            <CardTitle>Robotics Lab</CardTitle>
            <CardDescription>
              Build, code, and simulate robots in virtual workshops
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Trophy className="h-4 w-4 text-primary" />
              <span>3 badges unlocked</span>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Achievements</CardTitle>
          <CardDescription>Your latest milestones</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          {["Streak Master", "Word Wizard", "Code Pilot"].map((badge) => (
            <Badge key={badge} variant="secondary" className="px-4 py-2 text-sm">
              {badge}
            </Badge>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
