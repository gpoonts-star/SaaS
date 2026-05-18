import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listTenantTeachers } from "@/app/actions/users";
import { CreateAccountForm } from "@/components/dashboard/create-account-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function TeachersPage() {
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

  if (actor.role !== "tenant_admin" && actor.role !== "super_admin") {
    redirect("/dashboard");
  }

  const teachersResult = await listTenantTeachers();
  const teachers = teachersResult.success ? teachersResult.data : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Teachers</h1>
        <p className="text-muted-foreground">
          {actor.role === "super_admin"
            ? "All teachers across partner schools."
            : "Teachers at your school only. Assign them to classes after they sign in."}
        </p>
      </div>

      <CreateAccountForm
        actor={actor}
        defaultRole="teacher"
        lockRole
        title="Add teacher"
        description="Create a teacher account. They sign in with the email and password you set."
      />

      <Card>
        <CardHeader>
          <CardTitle>Teaching staff</CardTitle>
          <CardDescription>
            {teachers.length} teacher{teachers.length === 1 ? "" : "s"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!teachersResult.success && (
            <p className="text-sm text-destructive">{teachersResult.error}</p>
          )}
          {teachers.length === 0 && teachersResult.success ? (
            <p className="text-sm text-muted-foreground">
              No teachers yet. Create an account above.
            </p>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((t) => (
                    <tr key={t.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-medium">{t.full_name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {t.email ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            t.status === "pending" ? "outline" : "secondary"
                          }
                        >
                          {t.status === "pending" ? "Awaiting login" : "Active"}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Button variant="outline" className="mt-4" asChild>
            <Link href="/dashboard/students">Manage students</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
