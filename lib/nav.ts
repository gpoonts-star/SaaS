import type { UserRole } from "@/lib/types";

/** Active nav item: exact match for /dashboard, prefix match for nested routes. */
export function isNavItemActive(pathname: string, href: string): boolean {
  if (href === "/dashboard") {
    return pathname === "/dashboard";
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function getNavSectionLabel(role: UserRole): string {
  switch (role) {
    case "super_admin":
      return "Platform";
    case "tenant_admin":
      return "School administration";
    case "teacher":
      return "Teaching";
    case "student":
      return "Learning";
    default:
      return "Menu";
  }
}
