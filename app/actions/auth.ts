"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { UserRole } from "@/lib/types";
import { ALL_ROLES } from "@/lib/roles";

export async function signOut() {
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
