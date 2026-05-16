import type { UserRole } from "@/lib/types";
import { SuperAdminView } from "@/components/dashboard/views/super-admin-view";
import { TenantAdminView } from "@/components/dashboard/views/tenant-admin-view";
import { TeacherView } from "@/components/dashboard/views/teacher-view";
import { StudentView } from "@/components/dashboard/views/student-view";

type RoleDashboardProps = {
  role: UserRole;
};

export function RoleDashboard({ role }: RoleDashboardProps) {
  switch (role) {
    case "super_admin":
      return <SuperAdminView />;
    case "tenant_admin":
      return <TenantAdminView />;
    case "teacher":
      return <TeacherView />;
    case "student":
      return <StudentView />;
    default:
      return <StudentView />;
  }
}
