"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";

export type TenantRecord = {
  id: string;
  name: string;
  slug: string | null;
  region: string | null;
  created_at: string;
  updated_at: string;
};

export type TenantStats = {
  teachers: number;
  students: number;
  pending_students: number;
};

export type TenantActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type UpdateTenantInput = {
  name: string;
  slug?: string | null;
  region?: string | null;
};

function slugify(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function getMyTenant(): Promise<TenantActionResult<TenantRecord>> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  const profile = await getProfile(user).catch(() => null);
  if (!profile) {
    return { success: false, error: "Profile not found." };
  }

  if (profile.role === "super_admin") {
    return { success: false, error: "Super admins manage schools from the Schools section." };
  }

  if (!profile.tenant_id) {
    return { success: false, error: "Your account is not linked to a school." };
  }

  const { data, error } = await supabase
    .from("tenants")
    .select("*")
    .eq("id", profile.tenant_id)
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "School not found." };
  }

  return { success: true, data: data as TenantRecord };
}

export async function updateMyTenant(
  input: UpdateTenantInput
): Promise<TenantActionResult<TenantRecord>> {
  if (!input.name?.trim()) {
    return { success: false, error: "School name is required." };
  }

  const tenantResult = await getMyTenant();
  if (!tenantResult.success) {
    return { success: false, error: tenantResult.error };
  }

  const supabase = await createClient();
  const slug =
    input.slug?.trim() || slugify(input.name) || tenantResult.data.slug;

  const { data, error } = await supabase
    .from("tenants")
    .update({
      name: input.name.trim(),
      slug,
      region: input.region?.trim() || null,
    })
    .eq("id", tenantResult.data.id)
    .select("*")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Failed to update school." };
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/school");
  revalidatePath("/dashboard", "layout");

  return { success: true, data: data as TenantRecord };
}

export type PartnerSchoolListItem = TenantRecord & {
  teachers: number;
  students: number;
  pending_students: number;
  classes: number;
  directors: number;
};

export type PlatformStats = {
  schools: number;
  students: number;
  teachers: number;
  classes: number;
};

async function requireSuperAdmin(): Promise<
  { success: true } | { success: false; error: string }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { success: false, error: "Not authenticated." };
  }

  const profile = await getProfile(user).catch(() => null);
  if (!profile || profile.role !== "super_admin") {
    return { success: false, error: "Access denied." };
  }

  return { success: true };
}

export async function listPartnerSchools(): Promise<
  TenantActionResult<PartnerSchoolListItem[]>
> {
  const auth = await requireSuperAdmin();
  if (!auth.success) {
    return { success: false, error: auth.error };
  }

  const supabase = await createClient();
  const { data: tenants, error } = await supabase
    .from("tenants")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    return { success: false, error: error.message };
  }

  const rows = (tenants ?? []) as TenantRecord[];
  if (rows.length === 0) {
    return { success: true, data: [] };
  }

  const tenantIds = rows.map((t) => t.id);

  const [
    { data: profiles },
    { data: pending },
    { data: classRows },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("tenant_id, role")
      .in("tenant_id", tenantIds),
    supabase
      .from("pending_users")
      .select("tenant_id, role")
      .in("tenant_id", tenantIds),
    supabase.from("classes").select("tenant_id").in("tenant_id", tenantIds),
  ]);

  const count = (
    items: { tenant_id: string | null; role: string }[] | null,
    tenantId: string,
    role: string
  ) =>
    (items ?? []).filter((i) => i.tenant_id === tenantId && i.role === role)
      .length;

  const data: PartnerSchoolListItem[] = rows.map((tenant) => ({
    ...tenant,
    teachers: count(profiles, tenant.id, "teacher"),
    students: count(profiles, tenant.id, "student"),
    pending_students: count(pending, tenant.id, "student"),
    directors: count(profiles, tenant.id, "tenant_admin"),
    classes: (classRows ?? []).filter((c) => c.tenant_id === tenant.id).length,
  }));

  return { success: true, data };
}

export async function getPartnerSchoolById(
  tenantId: string
): Promise<TenantActionResult<PartnerSchoolListItem>> {
  const auth = await requireSuperAdmin();
  if (!auth.success) {
    return { success: false, error: auth.error };
  }

  const list = await listPartnerSchools();
  if (!list.success) {
    return { success: false, error: list.error };
  }

  const school = list.data.find((s) => s.id === tenantId);
  if (!school) {
    return { success: false, error: "School not found." };
  }

  return { success: true, data: school };
}

export async function getPlatformStats(): Promise<
  TenantActionResult<PlatformStats>
> {
  const auth = await requireSuperAdmin();
  if (!auth.success) {
    return { success: false, error: auth.error };
  }

  const supabase = await createClient();

  const [
    { count: schools },
    { count: students },
    { count: teachers },
    { count: classes },
  ] = await Promise.all([
    supabase.from("tenants").select("*", { count: "exact", head: true }),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "student"),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "teacher"),
    supabase.from("classes").select("*", { count: "exact", head: true }),
  ]);

  return {
    success: true,
    data: {
      schools: schools ?? 0,
      students: students ?? 0,
      teachers: teachers ?? 0,
      classes: classes ?? 0,
    },
  };
}

export type CreatePartnerSchoolInput = {
  name: string;
  slug?: string | null;
  region?: string | null;
};

export async function createPartnerSchool(
  input: CreatePartnerSchoolInput
): Promise<TenantActionResult<TenantRecord>> {
  const auth = await requireSuperAdmin();
  if (!auth.success) {
    return { success: false, error: auth.error };
  }

  if (!input.name?.trim()) {
    return { success: false, error: "School name is required." };
  }

  const supabase = await createClient();
  const slug = input.slug?.trim() || slugify(input.name);

  const { data, error } = await supabase
    .from("tenants")
    .insert({
      name: input.name.trim(),
      slug,
      region: input.region?.trim() || null,
    })
    .select("*")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Failed to create school." };
  }

  revalidatePath("/dashboard/schools");
  revalidatePath("/dashboard");

  return { success: true, data: data as TenantRecord };
}

export async function updatePartnerSchool(
  tenantId: string,
  input: UpdateTenantInput
): Promise<TenantActionResult<TenantRecord>> {
  const auth = await requireSuperAdmin();
  if (!auth.success) {
    return { success: false, error: auth.error };
  }

  if (!input.name?.trim()) {
    return { success: false, error: "School name is required." };
  }

  const supabase = await createClient();
  const slug = input.slug?.trim() || slugify(input.name);

  const { data, error } = await supabase
    .from("tenants")
    .update({
      name: input.name.trim(),
      slug,
      region: input.region?.trim() || null,
    })
    .eq("id", tenantId)
    .select("*")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Failed to update school." };
  }

  revalidatePath("/dashboard/schools");
  revalidatePath(`/dashboard/schools/${tenantId}`);
  revalidatePath("/dashboard");

  return { success: true, data: data as TenantRecord };
}

export async function getMyTenantStats(): Promise<TenantActionResult<TenantStats>> {
  const tenantResult = await getMyTenant();
  if (!tenantResult.success) {
    return { success: false, error: tenantResult.error };
  }

  const supabase = await createClient();
  const tenantId = tenantResult.data.id;

  const [
    { count: teachers },
    { count: students },
    { count: pendingStudents },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("role", "teacher"),
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("role", "student"),
    supabase
      .from("pending_users")
      .select("*", { count: "exact", head: true })
      .eq("tenant_id", tenantId)
      .eq("role", "student"),
  ]);

  return {
    success: true,
    data: {
      teachers: teachers ?? 0,
      students: students ?? 0,
      pending_students: pendingStudents ?? 0,
    },
  };
}
