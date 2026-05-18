import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getMyTenant, getMyTenantStats } from "@/app/actions/tenants";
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

  const [tenantResult, statsResult] = await Promise.all([
    getMyTenant(),
    getMyTenantStats(),
  ]);

  const schoolName = tenantResult.success ? tenantResult.data.name : "School";
  const stats = statsResult.success
    ? statsResult.data
    : { teachers: 0, students: 0, pending_students: 0 };

  const totalLearners = stats.students + stats.pending_students;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">School reports</h1>
        <p className="text-muted-foreground">
          Enrollment snapshot for {schoolName}.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total learners
            </CardTitle>
            <GraduationCap className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{totalLearners}</p>
            <p className="text-xs text-muted-foreground">
              {stats.students} active · {stats.pending_students} pending
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Teachers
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
              Activation rate
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">
              {totalLearners > 0
                ? `${Math.round((stats.students / totalLearners) * 100)}%`
                : "—"}
            </p>
            <p className="text-xs text-muted-foreground">Students who logged in</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Next steps</CardTitle>
          <CardDescription>Drill down into your data</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href="/dashboard/students">View all students</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/teachers">View teachers</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
