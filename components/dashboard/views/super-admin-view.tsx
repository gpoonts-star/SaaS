import {
  MOCK_SCHOOLS,
} from "@/lib/roles";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building2, Globe, TrendingUp, Users } from "lucide-react";

export function SuperAdminView() {
  const stats = [
    { label: "Partner Schools", value: "24", icon: Building2, change: "+3 this month" },
    { label: "Total Students", value: "18.4K", icon: Users, change: "+12% YoY" },
    { label: "Active Regions", value: "12", icon: Globe, change: "Global reach" },
    { label: "Platform Uptime", value: "99.9%", icon: TrendingUp, change: "Last 30 days" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Enterprise Overview</h1>
        <p className="text-muted-foreground">
          Manage partner schools and monitor platform-wide analytics.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="border-border/60 bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {stat.label}
              </CardTitle>
              <stat.icon className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.change}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Registered Partner Schools</CardTitle>
          <CardDescription>
            External schools onboarded to the LearnSphere platform
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30 text-left text-muted-foreground">
                  <th className="px-4 py-3 font-medium">School</th>
                  <th className="px-4 py-3 font-medium">Region</th>
                  <th className="px-4 py-3 font-medium">Students</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {MOCK_SCHOOLS.map((school) => (
                  <tr key={school.id} className="border-b last:border-0">
                    <td className="px-4 py-3 font-medium">{school.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">{school.region}</td>
                    <td className="px-4 py-3">{school.students.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={school.status === "active" ? "default" : "secondary"}
                        className={
                          school.status === "active"
                            ? "bg-primary/15 text-primary hover:bg-primary/15"
                            : ""
                        }
                      >
                        {school.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
