import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getStroopFlexLevels, startStroopSession } from "@/app/actions/games";
import { StroopFlexPlayer } from "@/components/games/stroop-flex-player";

type PageProps = {
  params: Promise<{ levelId: string }>;
};

export default async function StroopFlexPlayPage({ params }: PageProps) {
  const { levelId } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "student") {
    redirect("/dashboard");
  }

  const levelsResult = await getStroopFlexLevels();
  if (!levelsResult.success) {
    notFound();
  }

  const level = levelsResult.data.levels.find((l) => l.id === levelId);
  if (!level || !level.unlocked) {
    redirect("/dashboard/games/stroop-flex");
  }

  const sessionResult = await startStroopSession(levelId);
  if (!sessionResult.success) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {sessionResult.error}
      </div>
    );
  }

  return (
    <StroopFlexPlayer
      sessionId={sessionResult.data.sessionId}
      level={sessionResult.data.level}
    />
  );
}
