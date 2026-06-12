import Link from "next/link";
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
import { GraduationCap, UserCog, Users, Building2, ArrowRight } from "lucide-react";

export async function TenantAdminView() {
  const { messages: m } = await getServerLocale();
  const t = m.tenantAdmin;
  const misc = m.admin.misc;

  const [tenantResult, statsResult] = await Promise.all([
    getMyTenant(),
    getMyTenantStats(),
  ]);

  const schoolName = tenantResult.success ? tenantResult.data.name : t.yourSchool;
  const stats = statsResult.success
    ? statsResult.data
    : { teachers: 0, students: 0, pending_students: 0 };

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{schoolName}</h1>
          <p className="text-muted-foreground">{t.subtitle}</p>
        </div>
        <Button variant="outline" className="gap-2" asChild>
          <Link href="/dashboard/school">
            <Building2 className="h-4 w-4" />
            {t.editSchool}
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: t.teachers, value: stats.teachers, icon: UserCog, href: "/dashboard/teachers" },
          {
            label: t.activeStudents,
            value: stats.students,
            icon: GraduationCap,
            href: "/dashboard/students",
          },
          {
            label: t.awaitingLogin,
            value: stats.pending_students,
            icon: Users,
            href: "/dashboard/students",
          },
        ].map((stat) => (
          <Card key={stat.label} className="transition-shadow hover:shadow-md">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
              <Button variant="link" className="mt-2 h-auto p-0 text-primary" asChild>
                <Link href={stat.href} className="gap-1">
                  {misc.manage} <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t.quickActions}</CardTitle>
            <CardDescription>{t.quickActionsDesc}</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/classes">{t.createManageClasses}</Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/students">{t.enrollStudent}</Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/teachers">{t.addTeacher}</Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/school">{t.updateSchool}</Link>
            </Button>
            <Button variant="outline" className="justify-start" asChild>
              <Link href="/dashboard/reports">{t.viewReports}</Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t.schoolDetails}</CardTitle>
            <CardDescription>{t.schoolDetailsDesc}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {tenantResult.success ? (
              <>
                <div className="flex justify-between gap-4 border-b pb-2">
                  <span className="text-muted-foreground">{t.name}</span>
                  <span className="font-medium">{tenantResult.data.name}</span>
                </div>
                <div className="flex justify-between gap-4 border-b pb-2">
                  <span className="text-muted-foreground">{t.region}</span>
                  <span className="font-medium">
                    {tenantResult.data.region ?? "—"}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted-foreground">{t.slug}</span>
                  <span className="font-mono text-xs">
                    {tenantResult.data.slug ?? "—"}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-destructive">{tenantResult.error}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
