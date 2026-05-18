import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { ProfileSettingsForm } from "@/components/dashboard/profile-settings-form";

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  let profile;
  try {
    profile = await getProfile(user);
  } catch {
    redirect("/auth");
  }

  let tenantName: string | null = null;
  if (profile.tenant_id) {
    const { data: tenant } = await supabase
      .from("tenants")
      .select("name")
      .eq("id", profile.tenant_id)
      .maybeSingle();
    tenantName = tenant?.name ?? null;
  }

  return <ProfileSettingsForm profile={profile} tenantName={tenantName} />;
}
