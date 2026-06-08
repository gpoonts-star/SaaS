import Link from "next/link";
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
import { BookOpen, Radio, Users, ArrowRight, BarChart3 } from "lucide-react";

export async function TeacherView() {
  const [classesResult, { messages: t }] = await Promise.all([
    listClasses(),
    getServerLocale(),
  ]);
  const h = t.teacherHub;
  const classes = classesResult.success ? classesResult.data : [];
  const totalStudents = classes.reduce((sum, c) => sum + c.student_count, 0);

  const stats = [
    { label: h.assignedClasses, value: String(classes.length), icon: BookOpen },
    { label: h.totalStudents, value: String(totalStudents), icon: Users },
    { label: h.sessionsWeek, value: "—", icon: Radio },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{h.title}</h1>
          <p className="text-muted-foreground">{h.subtitle}</p>
        </div>
        <Button size="lg" className="gap-2" asChild>
          <Link href="/dashboard/live-quiz">
            <Radio className="h-5 w-5" />
            {h.launchLive}
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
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
            <CardTitle>{h.yourClassrooms}</CardTitle>
            <CardDescription>{h.yourClassroomsDesc}</CardDescription>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/game-analytics" className="gap-1.5">
                <BarChart3 className="h-4 w-4" />
                {h.viewAnalytics}
              </Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/classrooms">{h.viewAll}</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {!classesResult.success && (
            <p className="text-sm text-destructive md:col-span-3">{classesResult.error}</p>
          )}
          {classes.length === 0 && classesResult.success && (
            <p className="text-sm text-muted-foreground md:col-span-3">{h.noClassesHint}</p>
          )}
          {classes.map((classroom) => (
            <div
              key={classroom.id}
              className="rounded-lg border bg-card p-4 transition-colors hover:border-primary/30"
            >
              <h3 className="font-semibold">{classroom.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {classroom.student_count}{" "}
                {classroom.student_count === 1 ? h.student : h.students}
              </p>
              <Button variant="outline" size="sm" className="mt-4 w-full gap-1" asChild>
                <Link href={`/dashboard/classes/${classroom.id}`}>
                  {h.viewRoster} <ArrowRight className="h-3 w-3" />
                </Link>
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
