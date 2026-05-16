import type { Profile, UserRole } from "@/lib/types";

export function canProvisionStudents(profile: Profile): boolean {
  return (
    profile.role === "super_admin" ||
    profile.role === "tenant_admin" ||
    profile.role === "teacher"
  );
}

export function canProvisionTeachers(profile: Profile): boolean {
  return profile.role === "super_admin" || profile.role === "tenant_admin";
}

export function canPickTenant(profile: Profile): boolean {
  return profile.role === "super_admin";
}

export function isStudent(profile: Profile): boolean {
  return profile.role === "student";
}

export type CreateUserRole = "student" | "teacher" | "tenant_admin";

export function allowedCreateRoles(actor: Profile): CreateUserRole[] {
  if (actor.role === "super_admin") {
    return ["student", "teacher", "tenant_admin"];
  }
  if (actor.role === "tenant_admin") {
    return ["student", "teacher"];
  }
  if (actor.role === "teacher") {
    return ["student"];
  }
  return [];
}
