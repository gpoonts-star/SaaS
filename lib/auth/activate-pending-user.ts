import { createAdminClient } from "@/lib/supabase/admin";
import { assertServiceRoleKey } from "@/lib/supabase/service-role";
import { hashPassword, normalizeEmail, verifyPassword } from "@/lib/password";
import type { UserRole } from "@/lib/types";

export type PendingUserRow = {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  tenant_id: string | null;
  password_hash: string;
};

export type ActivateResult =
  | { success: true; userId: string }
  | { success: false; error: string };

/**
 * First login: create Supabase Auth user from pending_users row and link profiles.
 */
export async function activatePendingUser(
  email: string,
  password: string
): Promise<ActivateResult> {
  assertServiceRoleKey();
  const admin = createAdminClient();
  const normalizedEmail = normalizeEmail(email);

  const { data: pending, error: fetchError } = await admin
    .from("pending_users")
    .select("id, email, full_name, role, tenant_id, password_hash")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (fetchError) {
    return { success: false, error: fetchError.message };
  }

  if (!pending) {
    return { success: false, error: "No pending account for this email." };
  }

  const row = pending as PendingUserRow;
  const valid = await verifyPassword(password, row.password_hash);
  if (!valid) {
    return { success: false, error: "Invalid email or password." };
  }

  const tenantId =
    row.role === "super_admin" ? null : row.tenant_id;

  const { data: created, error: createError } = await admin.auth.admin.createUser(
    {
      email: normalizedEmail,
      password,
      email_confirm: true,
      user_metadata: {
        full_name: row.full_name,
        role: row.role,
        tenant_id: tenantId ?? "",
        created_by_admin: true,
        activated_from_pending: true,
      },
    }
  );

  if (createError || !created.user) {
    const msg = createError?.message ?? "Failed to create auth user.";
    if (
      msg.toLowerCase().includes("already") ||
      msg.toLowerCase().includes("registered")
    ) {
      return {
        success: false,
        error:
          "An account with this email already exists. Try signing in, or contact support.",
      };
    }
    return { success: false, error: msg };
  }

  const userId = created.user.id;

  const { error: profileError } = await admin.from("profiles").upsert(
    {
      id: userId,
      email: normalizedEmail,
      full_name: row.full_name,
      role: row.role,
      tenant_id: tenantId,
    },
    { onConflict: "id" }
  );

  if (profileError) {
    await admin.auth.admin.deleteUser(userId);
    return {
      success: false,
      error: `Profile link failed: ${profileError.message}`,
    };
  }

  await admin.from("pending_users").delete().eq("id", row.id);

  return { success: true, userId };
}

export { hashPassword, normalizeEmail };
