import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getAlgoBotLevels, startAlgoBotSession } from "@/app/actions/games";
import { AlgoBotPlayer } from "@/components/games/algo-bot-player";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { getGameUiMessages } from "@/lib/i18n/game-ui-messages";

type PageProps = {
  params: Promise<{ levelId: string }>;
};

export default async function AlgoBotPlayPage({ params }: PageProps) {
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

  const levelsResult = await getAlgoBotLevels();
  if (!levelsResult.success) {
    redirect("/dashboard/games/algo-bot");
  }

  const level = levelsResult.data.levels.find((l) => l.id === levelId);
  if (!level) notFound();
  if (!level.unlocked) {
    redirect("/dashboard/games/algo-bot");
  }

  const startResult = await startAlgoBotSession(levelId);
  if (!startResult.success) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {startResult.error}
      </div>
    );
  }

  const { locale, isRtl } = await getServerLocale();
  const ui = getGameUiMessages(locale);

  return (
    <AlgoBotPlayer
      sessionId={startResult.data.sessionId}
      level={startResult.data.level}
      ui={ui}
      isRtl={isRtl}
    />
  );
}
