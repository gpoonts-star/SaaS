import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { PartnerSchoolForm } from "@/components/dashboard/partner-school-form";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default async function NewPartnerSchoolPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "super_admin") {
    redirect("/dashboard");
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Button variant="ghost" size="sm" className="gap-2" asChild>
        <Link href="/dashboard/schools">
          <ArrowLeft className="h-4 w-4" />
          Back to partner schools
        </Link>
      </Button>
      <PartnerSchoolForm mode="create" />
    </div>
  );
}
