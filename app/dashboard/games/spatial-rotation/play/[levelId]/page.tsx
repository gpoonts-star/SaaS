import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import {
  getSpatialRotationLevels,
  startSpatialSession,
} from "@/app/actions/games";
import { SpatialRotationPlayer } from "@/components/games/spatial-rotation-player";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { getGameUiMessages } from "@/lib/i18n/game-ui-messages";

type PageProps = {
  params: Promise<{ levelId: string }>;
};

export default async function SpatialRotationPlayPage({ params }: PageProps) {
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

  const levelsResult = await getSpatialRotationLevels();
  if (!levelsResult.success) {
    notFound();
  }

  const level = levelsResult.data.levels.find((l) => l.id === levelId);
  if (!level || !level.unlocked) {
    redirect("/dashboard/games/spatial-rotation");
  }

  const sessionResult = await startSpatialSession(levelId);
  if (!sessionResult.success) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {sessionResult.error}
      </div>
    );
  }

  const { locale, isRtl } = await getServerLocale();
  const ui = getGameUiMessages(locale);

  return (
    <SpatialRotationPlayer
      sessionId={sessionResult.data.sessionId}
      level={sessionResult.data.level}
      ui={ui}
      isRtl={isRtl}
    />
  );
}
