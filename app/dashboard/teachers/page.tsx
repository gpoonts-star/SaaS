import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listTenantTeachers } from "@/app/actions/users";
import { CreateAccountForm } from "@/components/dashboard/create-account-form";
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

  const { messages: m } = await getServerLocale();
  const t = m.admin.teachers;
  const tbl = m.admin.table;
  const st = m.admin.status;

  const teachersResult = await listTenantTeachers();
  const teachers = teachersResult.success ? teachersResult.data : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.title}</h1>
        <p className="text-muted-foreground">
          {actor.role === "super_admin" ? t.descSuper : t.descTenant}
        </p>
      </div>

      <CreateAccountForm
        actor={actor}
        defaultRole="teacher"
        lockRole
      />

      <Card>
        <CardHeader>
          <CardTitle>{t.staffTitle}</CardTitle>
          <CardDescription>
            {t.staffDesc.replace("{count}", String(teachers.length))}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {!teachersResult.success && (
            <p className="text-sm text-destructive">{teachersResult.error}</p>
          )}
          {teachers.length === 0 && teachersResult.success ? (
            <p className="text-sm text-muted-foreground">{t.noTeachers}</p>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                    <th className="px-4 py-3 font-medium">{tbl.name}</th>
                    <th className="px-4 py-3 font-medium">{tbl.email}</th>
                    <th className="px-4 py-3 font-medium">{tbl.status}</th>
                  </tr>
                </thead>
                <tbody>
                  {teachers.map((teacher) => (
                    <tr key={teacher.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-medium">{teacher.full_name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {teacher.email ?? "—"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            teacher.status === "pending" ? "outline" : "secondary"
                          }
                        >
                          {teacher.status === "pending"
                            ? st.awaitingLogin
                            : st.active}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Button variant="outline" className="mt-4" asChild>
            <Link href="/dashboard/students">{t.manageStudents}</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
