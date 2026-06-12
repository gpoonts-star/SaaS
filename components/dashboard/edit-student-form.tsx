"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  updateStudent,
  deleteStudent,
  type StudentDetail,
} from "@/app/actions/users";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { AvatarUpload } from "@/components/ui/avatar-upload";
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
import { Badge } from "@/components/ui/badge";
import { Loader2, Trash2, ArrowLeft } from "lucide-react";
import Link from "next/link";

type EditStudentFormProps = {
  student: StudentDetail;
  tenants: { id: string; name: string }[];
  canChangeTenant: boolean;
};

export function EditStudentForm({
  student,
  tenants,
  canChangeTenant,
}: EditStudentFormProps) {
  const m = usePlatformMessages();
  const f = m.admin.forms;
  const e = m.admin.editStudent;
  const st = m.admin.status;

  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [fullName, setFullName] = useState(student.full_name);
  const [email, setEmail] = useState(student.email ?? "");
  const [avatarUrl, setAvatarUrl] = useState(student.avatar_url ?? "");
  const [tenantId, setTenantId] = useState(student.tenant_id ?? "");
  const [password, setPassword] = useState("");

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await updateStudent(student.id, {
        full_name: fullName,
        email,
        avatar_url: avatarUrl.trim() || null,
        tenant_id: canChangeTenant ? tenantId || null : undefined,
        password: password || undefined,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      setPassword("");
      router.refresh();
    });
  }

  function handleDelete() {
    const confirmed = window.confirm(
      f.deleteStudentConfirm.replace("{name}", student.full_name)
    );
    if (!confirmed) return;

    setDeleting(true);
    setError(null);

    startTransition(async () => {
      const result = await deleteStudent(student.id);
      setDeleting(false);

      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push("/dashboard/students");
      router.refresh();
    });
  }

  const cardDesc =
    student.status === "pending"
      ? e.pendingAuthHint
      : e.joined.replace(
          "{date}",
          new Date(student.created_at).toLocaleDateString()
        );

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/students">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{e.title}</h1>
          <p className="text-muted-foreground">{e.subtitle}</p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <CardTitle>{student.full_name}</CardTitle>
            {student.status === "pending" && (
              <Badge variant="outline">{e.awaitingFirstLogin}</Badge>
            )}
          </div>
          <CardDescription>
            {student.tenant_name
              ? e.enrolledAt.replace("{school}", student.tenant_name)
              : e.noSchool}
            {" · "}
            {cardDesc}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">{f.fullName}</Label>
              <Input
                id="edit-name"
                value={fullName}
                onChange={(ev) => setFullName(ev.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-email">{f.email}</Label>
              <Input
                id="edit-email"
                type="email"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
                required
              />
            </div>
            {canChangeTenant && tenants.length > 0 && (
              <div className="space-y-2">
                <Label htmlFor="edit-tenant">{f.schoolTenant}</Label>
                <select
                  id="edit-tenant"
                  value={tenantId}
                  onChange={(ev) => setTenantId(ev.target.value)}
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
              <Label>{f.avatarUrl}</Label>
              <AvatarUpload value={avatarUrl} onChange={setAvatarUrl} />
              <Input
                id="edit-avatar"
                type="url"
                value={avatarUrl}
                onChange={(ev) => setAvatarUrl(ev.target.value)}
                placeholder="https://..."
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-password">
                {student.status === "pending" ? e.signInPassword : f.newPassword}
              </Label>
              <Input
                id="edit-password"
                type="password"
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
                minLength={6}
                placeholder={
                  student.status === "pending"
                    ? e.passwordFirstLogin
                    : f.newPasswordHint
                }
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button type="submit" disabled={pending || deleting}>
                {pending ? <Loader2 className="animate-spin" /> : f.save}
              </Button>
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={pending || deleting}
                className="gap-2"
              >
                {deleting ? (
                  <Loader2 className="animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                {f.delete}
              </Button>
            </div>

            {error && <p className="text-sm text-destructive">{error}</p>}
            {success && <p className="text-sm text-primary">{e.saved}</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
