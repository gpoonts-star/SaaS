import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { StudentLiveQuizHub } from "@/components/live-quiz/student-live-quiz-hub";
import { TeacherLiveQuizHub } from "@/components/live-quiz/teacher-live-quiz-hub";

export default async function LiveQuizPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile) redirect("/auth");

  if (profile.role === "teacher") {
    return <TeacherLiveQuizHub />;
  }

  if (profile.role === "student") {
    return <StudentLiveQuizHub />;
  }

  redirect("/dashboard");
}
