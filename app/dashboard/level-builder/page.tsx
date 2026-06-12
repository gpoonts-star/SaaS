import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listAiLevelGames } from "@/app/actions/ai-levels";
import { AiLevelBuilder } from "@/components/teacher/ai-level-builder";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle } from "lucide-react";

export default async function LevelBuilderPage() {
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

  const { messages: m } = await getServerLocale();
  const lb = m.admin.levelBuilder;

  const gamesResult = await listAiLevelGames();
  if (!gamesResult.success) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-destructive" />
          <CardTitle>{lb.title}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-destructive">
          {gamesResult.error}
        </CardContent>
      </Card>
    );
  }

  return <AiLevelBuilder games={gamesResult.data} />;
}
