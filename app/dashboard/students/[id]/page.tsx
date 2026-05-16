import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getStudentById, listTenants } from "@/app/actions/users";
import { canProvisionStudents, canPickTenant } from "@/lib/permissions";
import { EditStudentForm } from "@/components/dashboard/edit-student-form";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function StudentDetailPage({ params }: PageProps) {
  const { id } = await params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  let actor;
  try {
    actor = await getProfile(user);
  } catch {
    redirect("/auth");
  }

  if (!canProvisionStudents(actor)) {
    redirect("/dashboard");
  }

  const studentResult = await getStudentById(id);
  if (!studentResult.success) {
    notFound();
  }

  let tenants: { id: string; name: string }[] = [];
  if (canPickTenant(actor)) {
    const tenantsResult = await listTenants();
    if (tenantsResult.success) {
      tenants = tenantsResult.data.map((t) => ({ id: t.id, name: t.name }));
    }
  }

  return (
    <EditStudentForm
      student={studentResult.data}
      tenants={tenants}
      canChangeTenant={canPickTenant(actor)}
    />
  );
}
