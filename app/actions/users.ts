"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { assertServiceRoleKey } from "@/lib/supabase/service-role";
import { getProfile } from "@/lib/get-profile";
import {
  allowedCreateRoles,
  canPickTenant,
  type CreateUserRole,
} from "@/lib/permissions";
import type { Profile } from "@/lib/types";
import { canManageStudent } from "@/lib/student-access";
import { hashPassword, normalizeEmail } from "@/lib/password";
export type StudentListItem = {
  id: string;
  full_name: string;
  email: string | null;
  created_at: string;
  tenant_id: string | null;
  status: "active" | "pending";
};

export type StudentDetail = Profile & {
  tenant_name: string | null;
  status: "active" | "pending";
};

export type UpdateStudentInput = {
  full_name: string;
  email: string;
  avatar_url?: string | null;
  tenant_id?: string | null;
  password?: string;
};

export type UserActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type CreateAccountInput = {
  email: string;
  password: string;
  full_name: string;
  role: CreateUserRole;
  tenant_id?: string | null;
};

export async function createManagedAccount(
  input: CreateAccountInput
): Promise<UserActionResult<{ userId: string }>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  let actor: Profile;
  try {
    actor = await getProfile(user);
  } catch {
    return { success: false, error: "Your profile was not found. Contact an administrator." };
  }

  const permitted = allowedCreateRoles(actor);
  if (!permitted.includes(input.role)) {
    return {
      success: false,
      error: `Your account role is "${actor.role}" in the database. Only school directors, teachers, and super admins can create students. (UI role preview does not change this.)`,
    };
  }

  let tenantId: string | null = input.tenant_id ?? null;

  if (canPickTenant(actor)) {
    if (!tenantId) {
      return { success: false, error: "Select a school (tenant) for this user." };
    }
  } else {
    tenantId = actor.tenant_id;
    if (!tenantId) {
      return {
        success: false,
        error: "Your account is not linked to a school. Contact a super admin.",
      };
    }
  }

  if (!input.email?.trim() || !input.password || input.password.length < 6) {
    return { success: false, error: "Valid email and password (min 6 characters) are required." };
  }

  if (!input.full_name?.trim()) {
    return { success: false, error: "Full name is required." };
  }

  const normalizedEmail = normalizeEmail(input.email);
  const passwordHash = await hashPassword(input.password);

  const { data: existingProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (existingProfile) {
    return {
      success: false,
      error: "This email already has an active account. They can sign in directly.",
    };
  }

  const { data: pendingRow, error: pendingError } = await supabase
    .from("pending_users")
    .upsert(
      {
        email: normalizedEmail,
        full_name: input.full_name.trim(),
        role: input.role,
        tenant_id: tenantId,
        password_hash: passwordHash,
        created_by: actor.id,
      },
      { onConflict: "email" }
    )
    .select("id")
    .single();

  if (pendingError || !pendingRow) {
    return {
      success: false,
      error:
        pendingError?.message ??
        "Failed to save pending account. Run supabase/migrations/005_pending_users.sql",
    };
  }

  revalidatePath("/dashboard/students");
  revalidatePath("/dashboard");

  return {
    success: true,
    data: { userId: pendingRow.id as string },
  };
}

export async function listTenantStudents(): Promise<
  UserActionResult<StudentListItem[]>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  const actor = await getProfile(user).catch(() => null);
  if (!actor || actor.role === "student") {
    return { success: false, error: "Access denied." };
  }

  let profileQuery = supabase
    .from("profiles")
    .select("id, full_name, email, created_at, tenant_id")
    .eq("role", "student");

  let pendingQuery = supabase
    .from("pending_users")
    .select("id, full_name, email, created_at, tenant_id")
    .eq("role", "student");

  if (actor.role !== "super_admin") {
    if (!actor.tenant_id) {
      return { success: false, error: "No school assigned to your account." };
    }
    profileQuery = profileQuery.eq("tenant_id", actor.tenant_id);
    pendingQuery = pendingQuery.eq("tenant_id", actor.tenant_id);
  }

  const [{ data: profiles, error: profileError }, { data: pending, error: pendingError }] =
    await Promise.all([profileQuery, pendingQuery]);

  if (profileError) {
    return { success: false, error: profileError.message };
  }
  if (pendingError) {
    return { success: false, error: pendingError.message };
  }

  const active: StudentListItem[] = (profiles ?? []).map((p) => ({
    id: p.id,
    full_name: p.full_name,
    email: p.email,
    created_at: p.created_at,
    tenant_id: p.tenant_id,
    status: "active" as const,
  }));

  const waiting: StudentListItem[] = (pending ?? []).map((p) => ({
    id: p.id,
    full_name: p.full_name,
    email: p.email,
    created_at: p.created_at,
    tenant_id: p.tenant_id,
    status: "pending" as const,
  }));

  const merged = [...active, ...waiting].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return { success: true, data: merged };
}

async function getActorProfile(): Promise<
  { success: true; profile: Profile } | { success: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  try {
    const profile = await getProfile(user);
    return { success: true, profile };
  } catch {
    return { success: false, error: "Your profile was not found." };
  }
}

export async function getStudentById(
  studentId: string
): Promise<UserActionResult<StudentDetail>> {
  const actorResult = await getActorProfile();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  const actor = actorResult.profile;

  if (actor.role === "student") {
    return { success: false, error: "Access denied." };
  }

  const supabase = await createClient();

  const { data: student, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", studentId)
    .eq("role", "student")
    .maybeSingle();

  if (student) {
    const studentProfile = student as Profile;
    if (!canManageStudent(actor, studentProfile)) {
      return { success: false, error: "Access denied." };
    }

    let tenantName: string | null = null;
    if (studentProfile.tenant_id) {
      const { data: tenant } = await supabase
        .from("tenants")
        .select("name")
        .eq("id", studentProfile.tenant_id)
        .maybeSingle();
      tenantName = tenant?.name ?? null;
    }

    return {
      success: true,
      data: { ...studentProfile, tenant_name: tenantName, status: "active" },
    };
  }

  const { data: pending, error: pendingError } = await supabase
    .from("pending_users")
    .select("*")
    .eq("id", studentId)
    .eq("role", "student")
    .maybeSingle();

  if (pendingError || !pending) {
    return { success: false, error: "Student not found." };
  }

  const pseudoProfile: Profile = {
    id: pending.id,
    email: pending.email,
    full_name: pending.full_name,
    role: "student",
    tenant_id: pending.tenant_id,
    avatar_url: null,
    preferred_locale: "en",
    created_at: pending.created_at,
    updated_at: pending.created_at,
  };

  if (!canManageStudent(actor, pseudoProfile)) {
    return { success: false, error: "Access denied." };
  }

  let tenantName: string | null = null;
  if (pending.tenant_id) {
    const { data: tenant } = await supabase
      .from("tenants")
      .select("name")
      .eq("id", pending.tenant_id)
      .maybeSingle();
    tenantName = tenant?.name ?? null;
  }

  return {
    success: true,
    data: { ...pseudoProfile, tenant_name: tenantName, status: "pending" },
  };
}

export async function updateStudent(
  studentId: string,
  input: UpdateStudentInput
): Promise<UserActionResult> {
  const actorResult = await getActorProfile();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  const actor = actorResult.profile;

  const studentResult = await getStudentById(studentId);
  if (!studentResult.success) {
    return { success: false, error: studentResult.error };
  }
  const existing = studentResult.data;

  if (!input.full_name?.trim() || !input.email?.trim()) {
    return { success: false, error: "Name and email are required." };
  }

  let tenantId = existing.tenant_id;
  if (canPickTenant(actor) && input.tenant_id !== undefined) {
    tenantId = input.tenant_id;
    if (!tenantId) {
      return { success: false, error: "Select a school for this student." };
    }
  }

  const supabase = await createClient();

  if (existing.status === "pending") {
    const updatePayload: {
      full_name: string;
      email: string;
      tenant_id: string | null;
      password_hash?: string;
    } = {
      full_name: input.full_name.trim(),
      email: normalizeEmail(input.email),
      tenant_id: tenantId,
    };

    if (input.password && input.password.length >= 6) {
      updatePayload.password_hash = await hashPassword(input.password);
    }

    const { error } = await supabase
      .from("pending_users")
      .update(updatePayload)
      .eq("id", studentId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/dashboard/students");
    revalidatePath(`/dashboard/students/${studentId}`);
    return { success: true, data: undefined };
  }

  try {
    assertServiceRoleKey();
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Server misconfiguration.",
    };
  }

  try {
    const admin = createAdminClient();

    const updatePayload: {
      email: string;
      password?: string;
      user_metadata: Record<string, string | null>;
    } = {
      email: input.email.trim(),
      user_metadata: {
        full_name: input.full_name.trim(),
        role: "student",
        tenant_id: tenantId ?? "",
      },
    };

    if (input.password && input.password.length >= 6) {
      updatePayload.password = input.password;
    }

    const { error: authError } = await admin.auth.admin.updateUserById(
      studentId,
      updatePayload
    );

    if (authError) {
      return { success: false, error: authError.message };
    }

    const { error: profileError } = await admin.from("profiles").update({
      full_name: input.full_name.trim(),
      email: input.email.trim(),
      avatar_url: input.avatar_url ?? null,
      tenant_id: tenantId,
    }).eq("id", studentId);

    if (profileError) {
      return { success: false, error: profileError.message };
    }

    revalidatePath("/dashboard/students");
    revalidatePath(`/dashboard/students/${studentId}`);

    return { success: true, data: undefined };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Failed to update student.",
    };
  }
}

export async function deleteStudent(studentId: string): Promise<UserActionResult> {
  const studentResult = await getStudentById(studentId);
  if (!studentResult.success) {
    return { success: false, error: studentResult.error };
  }

  if (studentResult.data.status === "pending") {
    const supabase = await createClient();
    const { error } = await supabase
      .from("pending_users")
      .delete()
      .eq("id", studentId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/dashboard/students");
    return { success: true, data: undefined };
  }

  try {
    assertServiceRoleKey();
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Server misconfiguration.",
    };
  }

  try {
    const admin = createAdminClient();
    const { error } = await admin.auth.admin.deleteUser(studentId);

    if (error) {
      return { success: false, error: error.message };
    }

    revalidatePath("/dashboard/students");

    return { success: true, data: undefined };
  } catch (e) {
    return {
      success: false,
      error: e instanceof Error ? e.message : "Failed to delete student.",
    };
  }
}


export type StaffListItem = {
  id: string;
  full_name: string;
  email: string | null;
  created_at: string;
  status: "active" | "pending";
};

export async function listTenantTeachers(): Promise<
  UserActionResult<StaffListItem[]>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  const actor = await getProfile(user).catch(() => null);
  if (!actor || actor.role === "student" || actor.role === "teacher") {
    return { success: false, error: "Access denied." };
  }

  let profileQuery = supabase
    .from("profiles")
    .select("id, full_name, email, created_at")
    .eq("role", "teacher");

  let pendingQuery = supabase
    .from("pending_users")
    .select("id, full_name, email, created_at")
    .eq("role", "teacher");

  if (actor.role !== "super_admin") {
    if (!actor.tenant_id) {
      return { success: false, error: "No school assigned to your account." };
    }
    profileQuery = profileQuery.eq("tenant_id", actor.tenant_id);
    pendingQuery = pendingQuery.eq("tenant_id", actor.tenant_id);
  }

  const [{ data: profiles, error: pErr }, { data: pending, error: pendErr }] =
    await Promise.all([profileQuery, pendingQuery]);

  if (pErr) return { success: false, error: pErr.message };
  if (pendErr) return { success: false, error: pendErr.message };

  const active: StaffListItem[] = (profiles ?? []).map((p) => ({
    id: p.id,
    full_name: p.full_name,
    email: p.email,
    created_at: p.created_at,
    status: "active" as const,
  }));

  const waiting: StaffListItem[] = (pending ?? []).map((p) => ({
    id: p.id,
    full_name: p.full_name,
    email: p.email,
    created_at: p.created_at,
    status: "pending" as const,
  }));

  const merged = [...active, ...waiting].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return { success: true, data: merged };
}

export async function listTenants(): Promise<
  UserActionResult<{ id: string; name: string; slug: string | null }[]>
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  const actor = await getProfile(user).catch(() => null);
  if (!actor || actor.role !== "super_admin") {
    return { success: false, error: "Access denied." };
  }

  const { data, error } = await supabase
    .from("tenants")
    .select("id, name, slug")
    .order("name");

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: data ?? [] };
}
