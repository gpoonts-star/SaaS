import { createClient } from "@/lib/supabase/server";
import { getEffectiveRole } from "@/lib/get-effective-role";
import { getProfile } from "@/lib/get-profile";
import { RoleDashboard } from "@/components/dashboard/role-dashboard";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const profile = await getProfile(user!);
  const effectiveRole = await getEffectiveRole(profile);

  return <RoleDashboard role={effectiveRole} />;
}
