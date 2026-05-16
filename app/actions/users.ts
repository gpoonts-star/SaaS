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

export type StudentListItem = Pick<
  Profile,
  "id" | "full_name" | "email" | "created_at" | "tenant_id"
>;

export type StudentDetail = Profile & {
  tenant_name: string | null;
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
    const { data: created, error } = await admin.auth.admin.createUser({
      email: input.email.trim(),
      password: input.password,
      email_confirm: true,
      user_metadata: {
        full_name: input.full_name.trim(),
        role: input.role,
        tenant_id: tenantId,
        created_by_admin: true,
      },
    });

    if (error || !created.user) {
      const msg = error?.message ?? "Failed to create user.";
      if (msg.toLowerCase().includes("not allowed")) {
        return {
          success: false,
          error:
            "Supabase rejected user creation (User not allowed). Your SUPABASE_SERVICE_ROLE_KEY must be the service_role secret from Project Settings → API — not the anon key. Update .env.local and restart npm run dev.",
        };
      }
      return { success: false, error: msg };
    }

    const { error: profileError } = await admin.from("profiles").upsert(
      {
        id: created.user.id,
        email: input.email.trim(),
        full_name: input.full_name.trim(),
        role: input.role,
        tenant_id: tenantId,
      },
      { onConflict: "id" }
    );

    if (profileError) {
      return {
        success: false,
        error: `Auth user created but profile failed: ${profileError.message}. Run supabase/migrations/004_rls_reset.sql`,
      };
    }

    revalidatePath("/dashboard/students");
    revalidatePath("/dashboard");

    return { success: true, data: { userId: created.user.id } };
  } catch (e) {
    const message = e instanceof Error ? e.message : "Failed to create account.";
    return { success: false, error: message };
  }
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

  let query = supabase
    .from("profiles")
    .select("id, full_name, email, created_at, tenant_id")
    .eq("role", "student")
    .order("created_at", { ascending: false });

  if (actor.role !== "super_admin") {
    if (!actor.tenant_id) {
      return { success: false, error: "No school assigned to your account." };
    }
    query = query.eq("tenant_id", actor.tenant_id);
  }

  const { data, error } = await query;

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: (data ?? []) as StudentListItem[] };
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

  if (error || !student) {
    return { success: false, error: error?.message ?? "Student not found." };
  }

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
    data: { ...studentProfile, tenant_name: tenantName },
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
