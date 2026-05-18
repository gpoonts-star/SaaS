"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createClass,
  listAssignableTeachers,
} from "@/app/actions/classes";
import { listTenants } from "@/app/actions/users";
import type { Profile } from "@/lib/types";
import { canPickTenant } from "@/lib/permissions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Loader2, BookOpen } from "lucide-react";

type CreateClassFormProps = {
  actor: Profile;
};

export function CreateClassForm({ actor }: CreateClassFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [teacherId, setTeacherId] = useState("");
  const [tenantId, setTenantId] = useState(actor.tenant_id ?? "");
  const [tenants, setTenants] = useState<{ id: string; name: string }[]>([]);
  const [teachers, setTeachers] = useState<
    { id: string; full_name: string; email: string | null }[]
  >([]);

  const showTenantPicker = canPickTenant(actor);

  useEffect(() => {
    if (!showTenantPicker) return;
    listTenants().then((res) => {
      if (res.success && res.data.length > 0) {
        setTenants(res.data);
        setTenantId(res.data[0].id);
      }
    });
  }, [showTenantPicker]);

  useEffect(() => {
    const tid = showTenantPicker ? tenantId : actor.tenant_id;
    if (!tid) return;
    listAssignableTeachers({ tenantId: tid }).then((res) => {
      if (res.success) {
        setTeachers(res.data);
        setTeacherId("");
      }
    });
  }, [showTenantPicker, tenantId, actor.tenant_id]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const result = await createClass({
        name,
        description: description || null,
        teacher_id: teacherId || null,
        tenant_id: showTenantPicker ? tenantId : undefined,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      router.push(`/dashboard/classes/${result.data.id}`);
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <BookOpen className="h-5 w-5 text-primary" />
          New class
        </CardTitle>
        <CardDescription>
          Create a class for your school, assign a teacher, then add students on
          the next screen.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {showTenantPicker && (
            <div className="space-y-2">
              <Label htmlFor="class-tenant">School</Label>
              <select
                id="class-tenant"
                value={tenantId}
                onChange={(e) => setTenantId(e.target.value)}
                required
                className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {tenants.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="space-y-2">
            <Label htmlFor="class-name">Class name</Label>
            <Input
              id="class-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Robotics 101"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="class-description">Description (optional)</Label>
            <Input
              id="class-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Grade 9 — morning section"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="class-teacher">Assigned teacher (optional)</Label>
            <select
              id="class-teacher"
              value={teacherId}
              onChange={(e) => setTeacherId(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">Unassigned</option>
              {teachers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                  {t.email ? ` (${t.email})` : ""}
                </option>
              ))}
            </select>
            {teachers.length === 0 && (
              <p className="text-xs text-muted-foreground">
                No active teachers in this school yet. You can assign one later.
              </p>
            )}
          </div>
          <Button type="submit" disabled={pending}>
            {pending ? <Loader2 className="animate-spin" /> : "Create class"}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
        </form>
      </CardContent>
    </Card>
  );
}
