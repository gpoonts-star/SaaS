import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listClasses } from "@/app/actions/classes";
import { canManageClasses } from "@/lib/class-access";
import { ClassListCard } from "@/components/dashboard/class-list-card";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { Button } from "@/components/ui/button";
import { BookOpen, Plus } from "lucide-react";

export default async function ClassesPage() {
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

  if (!canManageClasses(actor)) {
    redirect("/dashboard");
  }

  const { messages: m } = await getServerLocale();
  const c = m.admin.classes;

  const classesResult = await listClasses();
  const classes = classesResult.success ? classesResult.data : [];
  const isSuperAdmin = actor.role === "super_admin";

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {isSuperAdmin ? c.titleAll : c.titleMine}
          </h1>
          <p className="text-muted-foreground">
            {isSuperAdmin ? c.descSuper : c.descTenant}
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/dashboard/classes/new">
            <Plus className="h-4 w-4" />
            {c.newClass}
          </Link>
        </Button>
      </div>

      {!classesResult.success && (
        <p className="text-sm text-destructive">{classesResult.error}</p>
      )}

      {classes.length === 0 && classesResult.success ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-muted-foreground" />
          <p className="mt-4 text-sm text-muted-foreground">{c.noClassesYet}</p>
          <Button className="mt-4" asChild>
            <Link href="/dashboard/classes/new">{c.newClass}</Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {classes.map((klass) => (
            <ClassListCard key={klass.id} classItem={klass} showSchool={isSuperAdmin} />
          ))}
        </div>
      )}
    </div>
  );
}
