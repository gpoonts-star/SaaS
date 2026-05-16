import type { Profile } from "@/lib/types";

export function canManageStudent(actor: Profile, student: Profile): boolean {
  if (student.role !== "student") return false;
  if (actor.role === "super_admin") return true;
  if (actor.role === "tenant_admin" || actor.role === "teacher") {
    return (
      actor.tenant_id !== null &&
      student.tenant_id !== null &&
      actor.tenant_id === student.tenant_id
    );
  }
  return false;
}
