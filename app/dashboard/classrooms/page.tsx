import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { listClasses } from "@/app/actions/classes";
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

  const classesResult = await listClasses();
  const classes = classesResult.success ? classesResult.data : [];

  const title = actor.role === "teacher" ? "My classrooms" : "My classes";
  const description =
    actor.role === "teacher"
      ? "Classes assigned to you by your school director."
      : "Classes you are enrolled in.";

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
            {classes.length} class{classes.length === 1 ? "" : "es"}
          </CardTitle>
          <CardDescription>Click to view roster</CardDescription>
        </CardHeader>
        <CardContent>
          {!classesResult.success && (
            <p className="text-sm text-destructive">{classesResult.error}</p>
          )}
          {classes.length === 0 && classesResult.success ? (
            <p className="text-sm text-muted-foreground">
              {actor.role === "teacher"
                ? "No classes assigned yet. Ask your school director to assign you."
                : "You are not enrolled in any class yet."}
            </p>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {classes.map((c) => (
                <div
                  key={c.id}
                  className="rounded-lg border bg-card p-4 transition-colors hover:border-primary/30"
                >
                  <h3 className="font-semibold">{c.name}</h3>
                  {c.description && (
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {c.description}
                    </p>
                  )}
                  <p className="mt-2 text-sm text-muted-foreground">
                    {c.student_count} student{c.student_count === 1 ? "" : "s"}
                  </p>
                  {actor.role === "teacher" && (
                    <p className="text-xs text-muted-foreground">
                      You are the assigned teacher
                    </p>
                  )}
                  <Button variant="outline" size="sm" className="mt-4 w-full" asChild>
                    <Link href={`/dashboard/classes/${c.id}`}>View roster</Link>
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
