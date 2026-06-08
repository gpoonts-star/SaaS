import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getCodeStackLevels, startCodeStackSession } from "@/app/actions/games";
import { CodeStackPlayer } from "@/components/games/code-stack-player";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { getGameUiMessages } from "@/lib/i18n/game-ui-messages";

type PageProps = {
  params: Promise<{ levelId: string }>;
};

export default async function CodeStackPlayPage({ params }: PageProps) {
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

  const levelsResult = await getCodeStackLevels();
  if (!levelsResult.success) {
    redirect("/dashboard/games/code-stack");
  }

  const level = levelsResult.data.levels.find((l) => l.id === levelId);
  if (!level || !level.unlocked) {
    redirect("/dashboard/games/code-stack");
  }

  const sessionResult = await startCodeStackSession(levelId);
  if (!sessionResult.success) {
    redirect("/dashboard/games/code-stack");
  }

  const { locale, isRtl } = await getServerLocale();
  const ui = getGameUiMessages(locale);

  return (
    <CodeStackPlayer
      sessionId={sessionResult.data.sessionId}
      level={sessionResult.data.level}
      ui={ui}
      isRtl={isRtl}
    />
  );
}
