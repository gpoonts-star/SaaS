"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { activatePendingUser } from "@/lib/auth/activate-pending-user";
import type { UserRole } from "@/lib/types";
import { ALL_ROLES } from "@/lib/roles";

export type FirstLoginResult =
  | { success: true; activated: true }
  | { success: true; activated: false }
  | { success: false; error: string };

/**
 * If email matches a pending_users row, create Auth user + profile before sign-in.
 */
export async function activatePendingOnFirstLogin(
  email: string,
  password: string
): Promise<FirstLoginResult> {
  const result = await activatePendingUser(email, password);

  if (!result.success) {
    if (result.error === "No pending account for this email.") {
      return { success: true, activated: false };
    }
    return { success: false, error: result.error };
  }

  return { success: true, activated: true };
}

export async function signOut() {
  const { createClient } = await import("@/lib/supabase/server");
  const supabase = await createClient();
  await supabase.auth.signOut();

  const cookieStore = await cookies();
  cookieStore.delete("mock_role");

  revalidatePath("/", "layout");
  redirect("/auth");
}

export async function setMockRole(role: UserRole) {
  if (!ALL_ROLES.includes(role)) return;
  const cookieStore = await cookies();
  cookieStore.set("mock_role", role, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  revalidatePath("/dashboard", "layout");
}
