import { MOCK_TEACHERS } from "@/lib/roles";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, UserCog, Users } from "lucide-react";

export function TenantAdminView() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Lincoln Academy</h1>
        <p className="text-muted-foreground">
          School director dashboard — manage teachers and students for your tenant.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: "Teachers", value: "42", icon: UserCog },
          { label: "Students", value: "1,240", icon: GraduationCap },
          { label: "Active Classes", value: "68", icon: Users },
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

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Teaching Staff</CardTitle>
              <CardDescription>Manage instructors at your school</CardDescription>
            </div>
            <Button size="sm">Invite Teacher</Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {MOCK_TEACHERS.map((teacher) => (
              <div
                key={teacher.name}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div>
                  <p className="font-medium">{teacher.name}</p>
                  <p className="text-sm text-muted-foreground">{teacher.subject}</p>
                </div>
                <span className="text-sm text-muted-foreground">
                  {teacher.classes} classes
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common administrative tasks</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            <Button variant="outline" className="justify-start">
              Enroll New Students
            </Button>
            <Button variant="outline" className="justify-start">
              Generate School Report
            </Button>
            <Button variant="outline" className="justify-start">
              Configure School Settings
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
