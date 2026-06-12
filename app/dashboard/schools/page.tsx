import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listPartnerSchools } from "@/app/actions/tenants";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Plus,
  GraduationCap,
  UserCog,
  BookOpen,
  ArrowRight,
} from "lucide-react";

export default async function PartnerSchoolsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "super_admin") {
    redirect("/dashboard");
  }

  const { messages: m } = await getServerLocale();
  const s = m.admin.schools;
  const st = m.admin.status;

  const schoolsResult = await listPartnerSchools();
  const schools = schoolsResult.success ? schoolsResult.data : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{s.pageTitle}</h1>
          <p className="text-muted-foreground">{s.pageDesc}</p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/dashboard/schools/new">
            <Plus className="h-4 w-4" />
            {s.addSchool}
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-primary" />
            {s.cardTitle.replace("{count}", String(schools.length))}
          </CardTitle>
          <CardDescription>{s.cardDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          {!schoolsResult.success && (
            <p className="text-sm text-destructive">{schoolsResult.error}</p>
          )}
          {schools.length === 0 && schoolsResult.success ? (
            <p className="text-sm text-muted-foreground">{s.noSchools}</p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {schools.map((school) => (
                <Link
                  key={school.id}
                  href={`/dashboard/schools/${school.id}`}
                  className="group flex flex-col rounded-lg border bg-card p-4 transition-colors hover:border-primary/40 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold group-hover:text-primary">
                        {school.name}
                      </h3>
                      {school.region && (
                        <p className="mt-1 text-sm text-muted-foreground">
                          {school.region}
                        </p>
                      )}
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-primary/10 text-primary hover:bg-primary/10"
                    >
                      {st.active}
                    </Badge>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                    <span className="inline-flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5" />
                      {school.students} {s.students.toLowerCase()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserCog className="h-3.5 w-3.5" />
                      {school.teachers} {s.teachers.toLowerCase()}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BookOpen className="h-3.5 w-3.5" />
                      {school.classes} {s.classes.toLowerCase()}
                    </span>
                    <span>
                      {school.pending_students} {s.pending}
                    </span>
                  </div>
                  <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                    {s.viewSchool} <ArrowRight className="h-3.5 w-3.5" />
                  </p>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
