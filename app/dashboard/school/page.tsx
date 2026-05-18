import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getMyTenant } from "@/app/actions/tenants";
import { SchoolSettingsForm } from "@/components/dashboard/school-settings-form";

export default async function SchoolSettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "tenant_admin") {
    redirect("/dashboard");
  }

  const tenantResult = await getMyTenant();
  if (!tenantResult.success) {
    return (
      <div className="rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
        {tenantResult.error}
      </div>
    );
  }

  return <SchoolSettingsForm tenant={tenantResult.data} />;
}
