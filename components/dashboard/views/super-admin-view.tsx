import Link from "next/link";
import { getPlatformStats, listPartnerSchools } from "@/app/actions/tenants";
import { getServerLocale } from "@/lib/i18n/server-locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Building2, BookOpen, Users, ArrowRight, BarChart3 } from "lucide-react";

export async function SuperAdminView() {
  const { messages: m } = await getServerLocale();
  const s = m.superAdmin;
  const tbl = m.admin.table;
  const st = m.admin.status;

  const [statsResult, schoolsResult] = await Promise.all([
    getPlatformStats(),
    listPartnerSchools(),
  ]);

  const stats = statsResult.success
    ? statsResult.data
    : { schools: 0, students: 0, teachers: 0, classes: 0 };
  const schools = schoolsResult.success ? schoolsResult.data.slice(0, 5) : [];

  const statCards = [
    {
      label: s.statSchools,
      value: String(stats.schools),
      icon: Building2,
      change: s.statSchoolsChange,
    },
    {
      label: s.statStudents,
      value: stats.students.toLocaleString(),
      icon: Users,
      change: s.statStudentsChange,
    },
    {
      label: s.statTeachers,
      value: stats.teachers.toLocaleString(),
      icon: Users,
      change: s.statTeachersChange,
    },
    {
      label: s.statClasses,
      value: stats.classes.toLocaleString(),
      icon: BookOpen,
      change: s.statClassesChange,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{s.title}</h1>
          <p className="text-muted-foreground">{s.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href="/dashboard/analytics" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              {s.platformAnalytics}
            </Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard/schools">{s.partnerSchools}</Link>
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((stat) => (
          <Card key={stat.label} className="border-border/60 bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>{s.partnerSchoolsCard}</CardTitle>
            <CardDescription>{s.partnerSchoolsDesc}</CardDescription>
          </div>
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard/schools" className="gap-1">
              {s.viewAll} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {!schoolsResult.success && (
            <p className="text-sm text-destructive">{schoolsResult.error}</p>
          )}
          {schools.length === 0 && schoolsResult.success ? (
            <p className="text-sm text-muted-foreground">
              {s.noSchools}{" "}
              <Link href="/dashboard/schools/new" className="text-primary underline">
                {s.addFirstSchool}
              </Link>
            </p>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30 text-left text-muted-foreground">
                    <th className="px-4 py-3 font-medium">{tbl.school}</th>
                    <th className="px-4 py-3 font-medium">{tbl.region}</th>
                    <th className="px-4 py-3 font-medium">{tbl.students}</th>
                    <th className="px-4 py-3 font-medium">{tbl.classes}</th>
                    <th className="px-4 py-3 font-medium">{tbl.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {schools.map((school) => (
                    <tr key={school.id} className="border-b last:border-0">
                      <td className="px-4 py-3">
                        <Link
                          href={`/dashboard/schools/${school.id}`}
                          className="font-medium hover:text-primary"
                        >
                          {school.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {school.region ?? "—"}
                      </td>
                      <td className="px-4 py-3">{school.students}</td>
                      <td className="px-4 py-3">{school.classes}</td>
                      <td className="px-4 py-3">
                        <Badge className="bg-primary/15 text-primary hover:bg-primary/15">
                          {st.active}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
