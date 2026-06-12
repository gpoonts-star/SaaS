import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listClasses } from "@/app/actions/classes";
import { getServerLocale } from "@/lib/i18n/server-locale";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen } from "lucide-react";

export default async function ClassroomsPage() {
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

  if (actor.role !== "teacher" && actor.role !== "student") {
    redirect("/dashboard");
  }

  const { messages: m } = await getServerLocale();
  const c = m.admin.classrooms;
  const cls = m.admin.classes;
  const hub = m.teacherHub;

  const classesResult = await listClasses();
  const classes = classesResult.success ? classesResult.data : [];

  const title = actor.role === "teacher" ? c.titleTeacher : c.titleStudent;
  const description =
    actor.role === "teacher" ? c.descTeacher : c.descStudent;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        <p className="text-muted-foreground">{description}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-primary" />
            {cls.classCount.replace("{count}", String(classes.length))}
          </CardTitle>
          <CardDescription>{cls.clickRoster}</CardDescription>
        </CardHeader>
        <CardContent>
          {!classesResult.success && (
            <p className="text-sm text-destructive">{classesResult.error}</p>
          )}
          {classes.length === 0 && classesResult.success ? (
            <p className="text-sm text-muted-foreground">
              {actor.role === "teacher"
                ? cls.noClassesTeacher
                : cls.noClassesStudent}
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((klass) => (
                <div
                  key={klass.id}
                  className="rounded-lg border bg-card p-4 transition-colors hover:border-primary/30"
                >
                  <h3 className="font-semibold">{klass.name}</h3>
                  {klass.description && (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {klass.description}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-muted-foreground">
                    {klass.student_count}{" "}
                    {klass.student_count === 1 ? hub.student : hub.students}
                  </p>
                  {actor.role === "teacher" && (
                    <p className="text-xs text-muted-foreground">
                      {cls.assignedTeacher}
                    </p>
                  )}
                  <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
                    <Link href={`/dashboard/classes/${klass.id}`}>
                      {cls.viewRoster}
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
