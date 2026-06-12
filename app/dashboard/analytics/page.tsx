import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getDwFilterOptions, getPlatformAnalytics } from "@/app/actions/dw-analytics";
import { PlatformAnalyticsExplorer } from "@/components/analytics/platform-analytics-explorer";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { BarChart3, Database, ExternalLink } from "lucide-react";

export default async function PlatformAnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "super_admin") {
    redirect("/dashboard");
  }

  const [{ messages: t }, optionsResult, analyticsResult] = await Promise.all([
    getServerLocale(),
    getDwFilterOptions(),
    getPlatformAnalytics({ timePreset: "all", groupBy: "day" }),
  ]);

  const pa = t.platformAnalytics;

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <BarChart3 className="h-7 w-7 text-primary" />
            {pa.title}
          </h1>
          <p className="mt-1 max-w-2xl text-muted-foreground">{pa.subtitle}</p>
        </div>
        <Button variant="outline" size="sm" className="gap-2 shrink-0" asChild>
          <Link href="/dashboard">
            <Database className="h-4 w-4" />
            {pa.backToOverview}
          </Link>
        </Button>
      </div>

      {!optionsResult.success ? (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-5 w-5 text-amber-700 dark:text-amber-400" />
              {pa.dwNotReady}
            </CardTitle>
            <CardDescription>{optionsResult.error}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>{pa.dwSetupHint}</p>
            <ol className="list-decimal space-y-1 ps-5">
              <li>{pa.dwStep1}</li>
              <li>{pa.dwStep2}</li>
              <li>{pa.dwStep3}</li>
            </ol>
          </CardContent>
        </Card>
      ) : !analyticsResult.success ? (
        <Card className="border-amber-500/30 bg-amber-500/5">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Database className="h-5 w-5 text-amber-700 dark:text-amber-400" />
              {pa.dwNotReady}
            </CardTitle>
            <CardDescription>{analyticsResult.error}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-muted-foreground">
            <p>{pa.dwSetupHint}</p>
            <ol className="list-decimal space-y-1 ps-5">
              <li>{pa.dwStep1}</li>
              <li>{pa.dwStep2}</li>
              <li>{pa.dwStep3}</li>
            </ol>
            <p className="flex items-center gap-1 pt-2">
              <ExternalLink className="h-3.5 w-3.5" />
              See <code className="rounded bg-muted px-1">docs/DW_SETUP.md</code>
            </p>
          </CardContent>
        </Card>
      ) : (
        <PlatformAnalyticsExplorer
          initialData={analyticsResult.data}
          filterOptions={optionsResult.data}
        />
      )}
    </div>
  );
}
