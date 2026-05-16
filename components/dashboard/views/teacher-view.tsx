import { MOCK_CLASSROOMS } from "@/lib/roles";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookOpen, Radio, Users } from "lucide-react";

export function TeacherView() {
  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Instructor Control Panel</h1>
          <p className="text-muted-foreground">
            Manage classrooms, rosters, and live quiz sessions.
          </p>
        </div>
        <Button size="lg" className="gap-2">
          <Radio className="h-5 w-5" />
          Launch Live Quiz Room
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Active Classrooms", value: "3", icon: BookOpen },
          { label: "Total Students", value: "78", icon: Users },
          { label: "Sessions This Week", value: "12", icon: Radio },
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
        <CardHeader>
          <CardTitle>Your Classrooms</CardTitle>
          <CardDescription>Active classes and upcoming sessions</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          {MOCK_CLASSROOMS.map((classroom) => (
            <div
              key={classroom.name}
              className="rounded-lg border bg-card p-4 transition-colors hover:border-primary/30"
            >
              <h3 className="font-semibold">{classroom.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {classroom.students} students
              </p>
              <p className="mt-3 text-xs font-medium text-primary">
                Next: {classroom.nextSession}
              </p>
              <Button variant="outline" size="sm" className="mt-4 w-full">
                View Roster
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
