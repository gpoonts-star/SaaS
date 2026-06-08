import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getSensorSyncLevels, startSensorSyncSession } from "@/app/actions/games";
import { SensorSyncPlayer } from "@/components/games/sensor-sync-player";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { getGameUiMessages } from "@/lib/i18n/game-ui-messages";

type PageProps = {
  params: Promise<{ levelId: string }>;
};

export default async function SensorSyncPlayPage({ params }: PageProps) {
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

  const levelsResult = await getSensorSyncLevels();
  if (!levelsResult.success) {
    redirect("/dashboard/games/sensor-sync");
  }

  const level = levelsResult.data.levels.find((l) => l.id === levelId);
  if (!level || !level.unlocked) {
    redirect("/dashboard/games/sensor-sync");
  }

  const sessionResult = await startSensorSyncSession(levelId);
  if (!sessionResult.success) {
    redirect("/dashboard/games/sensor-sync");
  }

  const { locale, isRtl } = await getServerLocale();
  const ui = getGameUiMessages(locale);

  return (
    <SensorSyncPlayer
      sessionId={sessionResult.data.sessionId}
      level={sessionResult.data.level}
      ui={ui}
      isRtl={isRtl}
    />
  );
}
