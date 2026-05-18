import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getPartnerSchoolById } from "@/app/actions/tenants";
import { PartnerSchoolForm } from "@/components/dashboard/partner-school-form";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, BookOpen, GraduationCap, UserCog } from "lucide-react";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function PartnerSchoolDetailPage({ params }: PageProps) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "super_admin") {
    redirect("/dashboard");
  }

  const schoolResult = await getPartnerSchoolById(id);
  if (!schoolResult.success) {
    notFound();
  }

  const school = schoolResult.data;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <Button variant="ghost" size="sm" className="gap-2" asChild>
        <Link href="/dashboard/schools">
          <ArrowLeft className="h-4 w-4" />
          Back to partner schools
        </Link>
      </Button>

      <div>
        <h1 className="text-2xl font-bold tracking-tight">{school.name}</h1>
        <p className="text-muted-foreground">
          Partner school overview and platform stats
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Students", value: school.students, icon: GraduationCap },
          { label: "Teachers", value: school.teachers, icon: UserCog },
          { label: "Classes", value: school.classes, icon: BookOpen },
          {
            label: "Pending logins",
            value: school.pending_students,
            icon: GraduationCap,
          },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Quick links</CardTitle>
          <CardDescription>Manage this school on the platform</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" asChild>
            <Link href={`/dashboard/classes?tenant=${school.id}`}>
              View classes
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/students">All students</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/teachers">All teachers</Link>
          </Button>
        </CardContent>
      </Card>

      <PartnerSchoolForm mode="edit" tenant={school} />
    </div>
  );
}
