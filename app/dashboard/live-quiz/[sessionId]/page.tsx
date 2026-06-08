import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { LiveQuizRoom } from "@/components/live-quiz/live-quiz-room";

type PageProps = {
  params: Promise<{ sessionId: string }>;
};

export default async function LiveQuizSessionPage({ params }: PageProps) {
  const { sessionId } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || (profile.role !== "teacher" && profile.role !== "student")) {
    redirect("/dashboard");
  }

  return <LiveQuizRoom sessionId={sessionId} />;
}
