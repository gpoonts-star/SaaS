import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getProfile } from "@/lib/get-profile";
import { getClassById } from "@/app/actions/classes";
import { canManageClasses } from "@/lib/class-access";
import { ClassDetailPanel } from "@/components/dashboard/class-detail-panel";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

type PageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClassDetailPage({ params }: PageProps) {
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

  const classResult = await getClassById(id);
  if (!classResult.success) {
    if (classResult.error === "Access denied.") {
      redirect("/dashboard");
    }
    notFound();
  }

  const canManage = canManageClasses(actor);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="ghost" size="sm" className="gap-2" asChild>
        <Link href={canManage ? "/dashboard/classes" : "/dashboard/classrooms"}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
      </Button>
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{classResult.data.name}</h1>
        <p className="text-muted-foreground">
          {canManage
            ? "Manage teacher assignment and student roster"
            : "Class roster and details"}
        </p>
      </div>
      <ClassDetailPanel classDetail={classResult.data} canManage={canManage} />
    </div>
  );
}
