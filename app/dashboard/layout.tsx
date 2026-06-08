import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getEffectiveRole } from "@/lib/get-effective-role";
import { getProfile } from "@/lib/get-profile";
import { DashboardSidebar } from "@/components/dashboard/dashboard-sidebar";
import { DashboardHeader } from "@/components/dashboard/dashboard-header";
import { getMyTenant } from "@/app/actions/tenants";
import { LocaleProvider } from "@/components/i18n/locale-provider";
import { normalizeLocale } from "@/lib/i18n/locale";
import { getPlatformMessages } from "@/lib/i18n/platform-messages";
import { AppAssistant } from "@/components/dashboard/app-assistant";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth");
  }

  let typedProfile;
  try {
    typedProfile = await getProfile(user);
  } catch {
    redirect("/auth?error=profile");
  }
  const effectiveRole = await getEffectiveRole(typedProfile);

  const userName = typedProfile.full_name;

  let schoolName: string | null = null;
  if (typedProfile.role === "tenant_admin") {
    const tenantResult = await getMyTenant();
    if (tenantResult.success) {
      schoolName = tenantResult.data.name;
    }
  }

  const locale = normalizeLocale(typedProfile.preferred_locale);
  const messages = getPlatformMessages(locale);
  const isRtl = locale === "ar";

  return (
    <LocaleProvider locale={locale} messages={messages}>
      <div
        className="flex h-screen overflow-hidden bg-background"
        dir={isRtl ? "rtl" : "ltr"}
        lang={locale}
      >
      <DashboardSidebar
        role={effectiveRole}
        userName={userName}
        schoolName={schoolName}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <DashboardHeader
          userName={userName}
          email={user.email ?? ""}
          effectiveRole={effectiveRole}
        />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">{children}</main>
        <AppAssistant locale={locale} />
      </div>
    </div>
    </LocaleProvider>
  );
}
