import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getMyTenant, getMyTenantStats } from "@/app/actions/tenants";
import { getServerLocale } from "@/lib/i18n/server-locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BarChart3, GraduationCap, UserCog } from "lucide-react";

export default async function ReportsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "tenant_admin") {
    redirect("/dashboard");
  }

  const { messages: m } = await getServerLocale();
  const r = m.admin.reports;
  const t = m.tenantAdmin;

  const [tenantResult, statsResult] = await Promise.all([
    getMyTenant(),
    getMyTenantStats(),
  ]);

  const schoolName = tenantResult.success ? tenantResult.data.name : t.yourSchool;
  const stats = statsResult.success
    ? statsResult.data
    : { teachers: 0, students: 0, pending_students: 0 };

  const totalLearners = stats.students + stats.pending_students;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{r.title}</h1>
        <p className="text-muted-foreground">
          {r.enrollmentFor.replace("{school}", schoolName)}
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {r.totalLearners}
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{totalLearners}</p>
            <p className="text-xs text-muted-foreground">
              {r.activePending
                .replace("{active}", String(stats.students))
                .replace("{pending}", String(stats.pending_students))}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t.teachers}
            </CardTitle>
            <UserCog className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.teachers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {r.activationRate}
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {totalLearners > 0
                ? `${Math.round((stats.students / totalLearners) * 100)}%`
                : "—"}
            </p>
            <p className="text-xs text-muted-foreground">{r.loggedInHint}</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{r.nextSteps}</CardTitle>
          <CardDescription>{r.drillDown}</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/dashboard/students">{r.viewAllStudents}</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/teachers">{r.viewTeachers}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
