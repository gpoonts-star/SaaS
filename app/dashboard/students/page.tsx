import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listTenantStudents } from "@/app/actions/users";
import { canProvisionStudents } from "@/lib/permissions";
import { CreateAccountForm } from "@/components/dashboard/create-account-form";
import { StudentsSearchDialog } from "@/components/dashboard/students-search-dialog";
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

  const studentsResult = await listTenantStudents();
  const students = studentsResult.success ? studentsResult.data : [];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Students</h1>
          <p className="text-muted-foreground">
            {actor.role === "super_admin"
              ? "All students across partner schools. Create accounts, then search to view or edit."
              : "Students at your school only. Create accounts, then search to view or edit."}
          </p>
        </div>
        <StudentsSearchDialog students={students} />
      </div>

      <CreateAccountForm actor={actor} />

      <Card>
        <CardHeader>
          <CardTitle>Quick stats</CardTitle>
          <CardDescription>
            {students.length} student{students.length === 1 ? "" : "s"} in your
            scope. Use Search students to browse, sort, and open a profile.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!studentsResult.success && (
            <p className="text-sm text-destructive">{studentsResult.error}</p>
          )}
          {students.length === 0 && studentsResult.success && (
            <p className="text-sm text-muted-foreground">
              No students yet. Create an account above.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
