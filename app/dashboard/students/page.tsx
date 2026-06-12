import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listTenantStudents } from "@/app/actions/users";
import { canProvisionStudents } from "@/lib/permissions";
import { CreateAccountForm } from "@/components/dashboard/create-account-form";
import { StudentsSearchDialog } from "@/components/dashboard/students-search-dialog";
import { getServerLocale } from "@/lib/i18n/server-locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function StudentsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  let actor;
  try {
    actor = await getProfile(user);
  } catch {
    redirect("/auth");
  }

  if (!canProvisionStudents(actor)) {
    redirect("/dashboard");
  }

  const { messages: m } = await getServerLocale();
  const s = m.admin.students;

  const studentsResult = await listTenantStudents();
  const students = studentsResult.success ? studentsResult.data : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{s.title}</h1>
          <p className="text-muted-foreground">
            {actor.role === "super_admin" ? s.descSuper : s.descTenant}
          </p>
        </div>
        <StudentsSearchDialog students={students} />
      </div>

      <CreateAccountForm actor={actor} />

      <Card>
        <CardHeader>
          <CardTitle>{s.quickStats}</CardTitle>
          <CardDescription>
            {s.quickStatsDesc.replace("{count}", String(students.length))}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!studentsResult.success && (
            <p className="text-sm text-destructive">{studentsResult.error}</p>
          )}
          {students.length === 0 && studentsResult.success && (
            <p className="text-sm text-muted-foreground">{s.noStudents}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
