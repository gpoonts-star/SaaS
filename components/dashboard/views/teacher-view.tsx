import Link from "next/link";
import { listClasses } from "@/app/actions/classes";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Radio, Users, ArrowRight, BarChart3 } from "lucide-react";

export async function TeacherView() {
  const classesResult = await listClasses();
  const classes = classesResult.success ? classesResult.data : [];
  const totalStudents = classes.reduce((sum, c) => sum + c.student_count, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Instructor Control Panel</h1>
          <p className="text-muted-foreground">
            Manage your assigned classrooms and student rosters.
          </p>
        </div>
        <Button size="lg" className="gap-2" disabled>
          <Radio className="h-5 w-5" />
          Launch Live Quiz Room
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Assigned classes", value: String(classes.length), icon: BookOpen },
          { label: "Total students", value: String(totalStudents), icon: Users },
          { label: "Sessions This Week", value: "—", icon: Radio },
        ].map((stat) => (
          <Card key={stat.label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Your classrooms</CardTitle>
            <CardDescription>Classes assigned to you by your school</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/game-analytics" className="gap-1.5">
                <BarChart3 className="h-4 w-4" />
                Game analytics
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/classrooms">View all</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {!classesResult.success && (
            <p className="text-sm text-destructive md:col-span-3">{classesResult.error}</p>
          )}
          {classes.length === 0 && classesResult.success && (
            <p className="text-sm text-muted-foreground md:col-span-3">
              No classes assigned yet. Your school director can assign you from Classes.
            </p>
          )}
          {classes.map((classroom) => (
            <div
              key={classroom.id}
              className="rounded-lg border bg-card p-4 transition-colors hover:border-primary/30"
            >
              <h3 className="font-semibold">{classroom.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {classroom.student_count} student{classroom.student_count === 1 ? "" : "s"}
              </p>
              <Button variant="outline" size="sm" className="mt-4 w-full gap-1" asChild>
                <Link href={`/dashboard/classes/${classroom.id}`}>
                  View roster <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
