import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import {
  listAnalyticsGames,
  listAnalyticsStudents,
} from "@/app/actions/game-analytics";
import { GameAnalyticsDashboard } from "@/components/analytics/game-analytics-dashboard";
import { BarChart3 } from "lucide-react";

export default async function GameAnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (
    !profile ||
    (profile.role !== "teacher" &&
      profile.role !== "tenant_admin" &&
      profile.role !== "super_admin")
  ) {
    redirect("/dashboard");
  }

  const [gamesResult, studentsResult] = await Promise.all([
    listAnalyticsGames(),
    listAnalyticsStudents(),
  ]);

  const games = gamesResult.success ? gamesResult.data : [];
  const students = studentsResult.success ? studentsResult.data : [];

  return (
    <div className="mx-auto max-w-5xl space-y-8">
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <BarChart3 className="h-7 w-7 text-primary" />
          Game improvement analytics
        </h1>
        <p className="mt-1 text-muted-foreground">
          {profile.role === "teacher"
            ? "Track how students improve across mind games — retries until pass and session-over-session progress."
            : "School-wide view of student game progress and improvement trends."}
        </p>
      </div>

      {!gamesResult.success && (
        <p className="text-sm text-destructive">{gamesResult.error}</p>
      )}
      {!studentsResult.success && (
        <p className="text-sm text-destructive">{studentsResult.error}</p>
      )}

      <GameAnalyticsDashboard
        initialGames={games}
        initialStudents={students}
      />
    </div>
  );
}
