"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import type { Profile } from "@/lib/types";
import {
  canManageClasses,
  canViewClass,
  resolveClassTenantId,
  type ClassRow,
} from "@/lib/class-access";

export type ClassActionResult<T = void> =
  | { success: true; data: T }
  | { success: false; error: string };

export type ClassStudentPreview = {
  student_id: string;
  full_name: string;
  email: string | null;
  enrolled_at: string;
};

export type ClassListItem = ClassRow & {
  teacher_name: string | null;
  student_count: number;
  tenant_name?: string | null;
  recent_students: ClassStudentPreview[];
};

export type ClassEnrollmentItem = {
  id: string;
  student_id: string;
  full_name: string;
  email: string | null;
  enrolled_at: string;
};

export type ClassDetail = ClassListItem & {
  enrollments: ClassEnrollmentItem[];
};

export type CreateClassInput = {
  name: string;
  description?: string | null;
  teacher_id?: string | null;
  tenant_id?: string | null;
};

export type UpdateClassInput = {
  name: string;
  description?: string | null;
  teacher_id?: string | null;
};

async function getActor(): Promise<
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
    return { success: false, error: "Profile not found." };
  }
}

async function verifyTeacherInTenant(
  supabase: Awaited<ReturnType<typeof createClient>>,
  teacherId: string | null | undefined,
  tenantId: string
): Promise<string | null> {
  if (!teacherId) return null;

  const { data: teacher, error } = await supabase
    .from("profiles")
    .select("id, role, tenant_id")
    .eq("id", teacherId)
    .maybeSingle();

  if (error || !teacher) {
    return "Teacher not found.";
  }
  if (teacher.role !== "teacher") {
    return "Selected user is not a teacher.";
  }
  if (teacher.tenant_id !== tenantId) {
    return "Teacher must belong to the same school as the class.";
  }
  return null;
}

async function verifyStudentInTenant(
  supabase: Awaited<ReturnType<typeof createClient>>,
  studentId: string,
  tenantId: string
): Promise<string | null> {
  const { data: student, error } = await supabase
    .from("profiles")
    .select("id, role, tenant_id")
    .eq("id", studentId)
    .eq("role", "student")
    .maybeSingle();

  if (error || !student) {
    return "Student not found or has not completed first login yet.";
  }
  if (student.tenant_id !== tenantId) {
    return "Student must belong to the same school as the class.";
  }
  return null;
}

function buildRecentStudentsMap(
  enrollments: {
    class_id: string;
    student_id: string;
    enrolled_at: string;
    profiles: { full_name: string; email: string | null } | null;
  }[]
): Map<string, ClassStudentPreview[]> {
  const grouped = new Map<string, ClassStudentPreview[]>();

  for (const row of enrollments) {
    const list = grouped.get(row.class_id) ?? [];
    if (list.length >= 5) continue;
    list.push({
      student_id: row.student_id,
      full_name: row.profiles?.full_name ?? "Unknown",
      email: row.profiles?.email ?? null,
      enrolled_at: row.enrolled_at,
    });
    grouped.set(row.class_id, list);
  }

  return grouped;
}

function mapClassRows(
  rows: ClassRow[],
  teacherMap: Map<string, string>,
  countMap: Map<string, number>,
  recentMap: Map<string, ClassStudentPreview[]>,
  tenantMap?: Map<string, string>
): ClassListItem[] {
  return rows.map((row) => ({
    ...row,
    teacher_name: row.teacher_id ? teacherMap.get(row.teacher_id) ?? null : null,
    student_count: countMap.get(row.id) ?? 0,
    tenant_name: tenantMap?.get(row.tenant_id) ?? null,
    recent_students: recentMap.get(row.id) ?? [],
  }));
}

export async function listClasses(): Promise<ClassActionResult<ClassListItem[]>> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  const actor = actorResult.profile;

  const supabase = await createClient();

  let query = supabase
    .from("classes")
    .select("*")
    .order("name", { ascending: true });

  if (actor.role === "tenant_admin") {
    if (!actor.tenant_id) {
      return { success: false, error: "No school assigned to your account." };
    }
    query = query.eq("tenant_id", actor.tenant_id);
  } else if (actor.role === "teacher") {
    query = query.eq("teacher_id", actor.id);
  } else if (actor.role === "student") {
    const { data: enrollments, error: enrollErr } = await supabase
      .from("class_enrollments")
      .select("class_id")
      .eq("student_id", actor.id);

    if (enrollErr) {
      return { success: false, error: enrollErr.message };
    }

    const classIds = ((enrollments ?? []) as { class_id: string }[]).map(
      (e) => e.class_id
    );
    if (classIds.length === 0) {
      return { success: true, data: [] };
    }
    query = query.in("id", classIds);
  } else if (actor.role !== "super_admin") {
    return { success: false, error: "Access denied." };
  }

  const { data: classes, error } = await query;
  if (error) {
    return { success: false, error: error.message };
  }

  const rows = (classes ?? []) as ClassRow[];
  if (rows.length === 0) {
    return { success: true, data: [] };
  }

  const classIds = rows.map((r) => r.id);
  const teacherIds = [
    ...new Set(rows.map((r) => r.teacher_id).filter(Boolean)),
  ] as string[];

  const [{ data: teachers }, { data: enrollmentRows }, tenantMap] =
    await Promise.all([
      teacherIds.length > 0
        ? supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", teacherIds)
        : Promise.resolve({ data: [] as { id: string; full_name: string }[] }),
      supabase
        .from("class_enrollments")
        .select(
          "class_id, student_id, enrolled_at, profiles(full_name, email)"
        )
        .in("class_id", classIds)
        .order("enrolled_at", { ascending: false }),
      actor.role === "super_admin"
        ? supabase
            .from("tenants")
            .select("id, name")
            .then(({ data }) => {
              const map = new Map<string, string>();
              (data ?? []).forEach((t) => map.set(t.id, t.name));
              return map;
            })
        : Promise.resolve(undefined),
    ]);

  const teacherMap = new Map(
    (teachers ?? []).map((t) => [t.id, t.full_name])
  );
  const countMap = new Map<string, number>();
  type EnrollmentWithProfile = {
    class_id: string;
    student_id: string;
    enrolled_at: string;
    profiles: { full_name: string; email: string | null } | null;
  };
  const enrollmentList = (enrollmentRows ?? []) as EnrollmentWithProfile[];
  enrollmentList.forEach((e) => {
    countMap.set(e.class_id, (countMap.get(e.class_id) ?? 0) + 1);
  });
  const recentMap = buildRecentStudentsMap(enrollmentList);

  return {
    success: true,
    data: mapClassRows(rows, teacherMap, countMap, recentMap, tenantMap),
  };
}

export async function getClassById(
  classId: string
): Promise<ClassActionResult<ClassDetail>> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  const actor = actorResult.profile;
  const supabase = await createClient();

  const { data: classRow, error } = await supabase
    .from("classes")
    .select("*")
    .eq("id", classId)
    .maybeSingle();

  if (error || !classRow) {
    return { success: false, error: "Class not found." };
  }

  const row = classRow as ClassRow;

  if (actor.role === "student") {
    const { data: own } = await supabase
      .from("class_enrollments")
      .select("id")
      .eq("class_id", classId)
      .eq("student_id", actor.id)
      .maybeSingle();
    if (!own) {
      return { success: false, error: "Access denied." };
    }
  } else if (!canViewClass(actor, row) && !canManageClasses(actor)) {
    return { success: false, error: "Access denied." };
  }

  const [{ data: enrollments }, { data: teacher }, { data: tenant }] =
    await Promise.all([
      supabase
        .from("class_enrollments")
        .select("id, student_id, enrolled_at")
        .eq("class_id", classId)
        .order("enrolled_at", { ascending: false }),
      row.teacher_id
        ? supabase
            .from("profiles")
            .select("full_name")
            .eq("id", row.teacher_id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      actor.role === "super_admin"
        ? supabase.from("tenants").select("name").eq("id", row.tenant_id).maybeSingle()
        : Promise.resolve({ data: null }),
    ]);

  type EnrollmentRow = {
    id: string;
    student_id: string;
    enrolled_at: string;
  };
  const enrollmentRows = (enrollments ?? []) as EnrollmentRow[];
  const studentIds = enrollmentRows.map((e) => e.student_id);
  let enrollmentItems: ClassEnrollmentItem[] = [];

  if (studentIds.length > 0) {
    const { data: students } = await supabase
      .from("profiles")
      .select("id, full_name, email")
      .in("id", studentIds);

    const studentMap = new Map((students ?? []).map((s) => [s.id, s]));
    enrollmentItems = enrollmentRows.map((e) => {
      const s = studentMap.get(e.student_id);
      return {
        id: e.id,
        student_id: e.student_id,
        full_name: s?.full_name ?? "Unknown",
        email: s?.email ?? null,
        enrolled_at: e.enrolled_at,
      };
    });
  }

  const recent_students: ClassStudentPreview[] = enrollmentItems
    .slice(0, 5)
    .map((e) => ({
      student_id: e.student_id,
      full_name: e.full_name,
      email: e.email,
      enrolled_at: e.enrolled_at,
    }));

  return {
    success: true,
    data: {
      ...row,
      teacher_name: teacher?.full_name ?? null,
      student_count: enrollmentItems.length,
      tenant_name: tenant?.name ?? null,
      recent_students,
      enrollments: enrollmentItems,
    },
  };
}

export async function createClass(
  input: CreateClassInput
): Promise<ClassActionResult<{ id: string }>> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  const actor = actorResult.profile;

  if (!canManageClasses(actor)) {
    return { success: false, error: "Access denied." };
  }

  if (!input.name?.trim()) {
    return { success: false, error: "Class name is required." };
  }

  const tenantResult = resolveClassTenantId(actor, input.tenant_id);
  if ("error" in tenantResult) {
    return { success: false, error: tenantResult.error };
  }

  const supabase = await createClient();
  const teacherErr = await verifyTeacherInTenant(
    supabase,
    input.teacher_id,
    tenantResult.tenantId
  );
  if (teacherErr) {
    return { success: false, error: teacherErr };
  }

  const { data, error } = await supabase
    .from("classes")
    .insert({
      name: input.name.trim(),
      description: input.description?.trim() || null,
      teacher_id: input.teacher_id || null,
      tenant_id: tenantResult.tenantId,
      created_by: actor.id,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { success: false, error: error?.message ?? "Failed to create class." };
  }

  revalidatePath("/dashboard/classes");
  revalidatePath("/dashboard/classrooms");

  return { success: true, data: { id: data.id } };
}

export async function updateClass(
  classId: string,
  input: UpdateClassInput
): Promise<ClassActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  const actor = actorResult.profile;

  if (!canManageClasses(actor)) {
    return { success: false, error: "Access denied." };
  }

  const detail = await getClassById(classId);
  if (!detail.success) {
    return { success: false, error: detail.error };
  }

  if (!input.name?.trim()) {
    return { success: false, error: "Class name is required." };
  }

  const supabase = await createClient();
  const teacherErr = await verifyTeacherInTenant(
    supabase,
    input.teacher_id,
    detail.data.tenant_id
  );
  if (teacherErr) {
    return { success: false, error: teacherErr };
  }

  const { error } = await supabase
    .from("classes")
    .update({
      name: input.name.trim(),
      description: input.description?.trim() || null,
      teacher_id: input.teacher_id ?? null,
    })
    .eq("id", classId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard/classes");
  revalidatePath(`/dashboard/classes/${classId}`);
  revalidatePath("/dashboard/classrooms");

  return { success: true, data: undefined };
}

export async function deleteClass(classId: string): Promise<ClassActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  const actor = actorResult.profile;

  if (!canManageClasses(actor)) {
    return { success: false, error: "Access denied." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("classes").delete().eq("id", classId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath("/dashboard/classes");
  revalidatePath("/dashboard/classrooms");

  return { success: true, data: undefined };
}

export async function enrollStudentInClass(
  classId: string,
  studentId: string
): Promise<ClassActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  if (!canManageClasses(actorResult.profile)) {
    return { success: false, error: "Access denied." };
  }

  const detail = await getClassById(classId);
  if (!detail.success) {
    return { success: false, error: detail.error };
  }

  const supabase = await createClient();
  const studentErr = await verifyStudentInTenant(
    supabase,
    studentId,
    detail.data.tenant_id
  );
  if (studentErr) {
    return { success: false, error: studentErr };
  }

  const { error } = await supabase.from("class_enrollments").insert({
    class_id: classId,
    student_id: studentId,
  });

  if (error) {
    if (error.code === "23505") {
      return { success: false, error: "Student is already in this class." };
    }
    return { success: false, error: error.message };
  }

  revalidatePath(`/dashboard/classes/${classId}`);
  revalidatePath("/dashboard/classes");

  return { success: true, data: undefined };
}

export async function unenrollStudentFromClass(
  classId: string,
  studentId: string
): Promise<ClassActionResult> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  if (!canManageClasses(actorResult.profile)) {
    return { success: false, error: "Access denied." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("class_enrollments")
    .delete()
    .eq("class_id", classId)
    .eq("student_id", studentId);

  if (error) {
    return { success: false, error: error.message };
  }

  revalidatePath(`/dashboard/classes/${classId}`);
  revalidatePath("/dashboard/classes");

  return { success: true, data: undefined };
}

/** Active students in the actor's school (for enrollment pickers). */
export async function listEnrollableStudents(
  classId: string
): Promise<
  ClassActionResult<{ id: string; full_name: string; email: string | null }[]>
> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  if (!canManageClasses(actorResult.profile)) {
    return { success: false, error: "Access denied." };
  }

  const detail = await getClassById(classId);
  if (!detail.success) {
    return { success: false, error: detail.error };
  }

  const enrolledIds = new Set(
    detail.data.enrollments.map((e) => e.student_id)
  );

  const supabase = await createClient();
  const { data: students, error } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("role", "student")
    .eq("tenant_id", detail.data.tenant_id)
    .order("full_name");

  if (error) {
    return { success: false, error: error.message };
  }

  const available = (students ?? [])
    .filter((s) => !enrolledIds.has(s.id))
    .map((s) => ({
      id: s.id,
      full_name: s.full_name,
      email: s.email,
    }));

  return { success: true, data: available };
}

export async function listAssignableTeachers(
  options?: { classId?: string; tenantId?: string }
): Promise<
  ClassActionResult<{ id: string; full_name: string; email: string | null }[]>
> {
  const actorResult = await getActor();
  if (!actorResult.success) {
    return { success: false, error: actorResult.error };
  }
  if (!canManageClasses(actorResult.profile)) {
    return { success: false, error: "Access denied." };
  }

  const actor = actorResult.profile;
  const supabase = await createClient();

  let tenantId = options?.tenantId ?? actor.tenant_id;
  if (options?.classId) {
    const detail = await getClassById(options.classId);
    if (!detail.success) {
      return { success: false, error: detail.error };
    }
    tenantId = detail.data.tenant_id;
  }

  if (!tenantId) {
    return {
      success: false,
      error: "Select a school to load teachers.",
    };
  }

  if (actor.role === "tenant_admin" && actor.tenant_id !== tenantId) {
    return { success: false, error: "Access denied." };
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, email")
    .eq("role", "teacher")
    .eq("tenant_id", tenantId)
    .order("full_name");

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true, data: data ?? [] };
}
