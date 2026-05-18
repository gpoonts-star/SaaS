import type { Profile } from "@/lib/types";

export type ClassRow = {
  id: string;
  tenant_id: string;
  name: string;
  description: string | null;
  teacher_id: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export function canManageClasses(actor: Profile): boolean {
  return actor.role === "super_admin" || actor.role === "tenant_admin";
}

export function canViewClass(actor: Profile, classRow: ClassRow): boolean {
  if (actor.role === "super_admin") return true;
  if (actor.role === "tenant_admin") {
    return (
      actor.tenant_id !== null &&
      actor.tenant_id === classRow.tenant_id
    );
  }
  if (actor.role === "teacher") {
    return classRow.teacher_id === actor.id;
  }
  return false;
}

export function resolveClassTenantId(
  actor: Profile,
  inputTenantId?: string | null
): { tenantId: string } | { error: string } {
  if (actor.role === "super_admin") {
    if (!inputTenantId) {
      return { error: "Select a school for this class." };
    }
    return { tenantId: inputTenantId };
  }

  if (actor.role === "tenant_admin") {
    if (!actor.tenant_id) {
      return { error: "Your account is not linked to a school." };
    }
    return { tenantId: actor.tenant_id };
  }

  return { error: "Access denied." };
}
