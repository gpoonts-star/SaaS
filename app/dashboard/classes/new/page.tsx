import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { canManageClasses } from "@/lib/class-access";
import { CreateClassForm } from "@/components/dashboard/create-class-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default async function NewClassPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  let actor;
  try {
    actor = await getProfile(user);
  } catch {
    redirect("/auth");
  }

  if (!canManageClasses(actor)) {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button variant="ghost" size="sm" className="gap-2" asChild>
        <Link href="/dashboard/classes">
          <ArrowLeft className="h-4 w-4" />
          Back to classes
        </Link>
      </Button>
      <CreateClassForm actor={actor} />
    </div>
  );
}
