"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  updateClass,
  deleteClass,
  enrollStudentInClass,
  unenrollStudentFromClass,
  listEnrollableStudents,
  listAssignableTeachers,
  type ClassDetail,
} from "@/app/actions/classes";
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
import { Loader2, Trash2, UserPlus, UserMinus } from "lucide-react";

type ClassDetailPanelProps = {
  classDetail: ClassDetail;
  canManage: boolean;
};

export function ClassDetailPanel({ classDetail, canManage }: ClassDetailPanelProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [name, setName] = useState(classDetail.name);
  const [description, setDescription] = useState(classDetail.description ?? "");
  const [teacherId, setTeacherId] = useState(classDetail.teacher_id ?? "");
  const [teachers, setTeachers] = useState<
    { id: string; full_name: string; email: string | null }[]
  >([]);
  const [availableStudents, setAvailableStudents] = useState<
    { id: string; full_name: string; email: string | null }[]
  >([]);
  const [selectedStudentId, setSelectedStudentId] = useState("");

  useEffect(() => {
    if (!canManage) return;
    listAssignableTeachers({ classId: classDetail.id }).then((res) => {
      if (res.success) setTeachers(res.data);
    });
    listEnrollableStudents(classDetail.id).then((res) => {
      if (res.success) {
        setAvailableStudents(res.data);
        setSelectedStudentId(res.data[0]?.id ?? "");
      }
    });
  }, [canManage, classDetail.id, classDetail.enrollments.length]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await updateClass(classDetail.id, {
        name,
        description: description || null,
        teacher_id: teacherId || null,
      });
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess("Class updated.");
      router.refresh();
    });
  }

  function handleDelete() {
    if (!confirm("Delete this class? All enrollments will be removed.")) return;
    setError(null);
    startTransition(async () => {
      const result = await deleteClass(classDetail.id);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.push("/dashboard/classes");
    });
  }

  function handleEnroll() {
    if (!selectedStudentId) return;
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await enrollStudentInClass(
        classDetail.id,
        selectedStudentId
      );
      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess("Student added to class.");
      router.refresh();
    });
  }

  function handleUnenroll(studentId: string) {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      const result = await unenrollStudentFromClass(classDetail.id, studentId);
      if (!result.success) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="space-y-6">
      {classDetail.tenant_name && (
        <p className="text-sm text-muted-foreground">
          School: <span className="font-medium text-foreground">{classDetail.tenant_name}</span>
        </p>
      )}

      {canManage ? (
        <Card>
          <CardHeader>
            <CardTitle>Class settings</CardTitle>
            <CardDescription>Name, description, and assigned teacher</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="edit-name">Class name</Label>
                <Input
                  id="edit-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-desc">Description</Label>
                <Input
                  id="edit-desc"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="edit-teacher">Assigned teacher</Label>
                <select
                  id="edit-teacher"
                  value={teacherId}
                  onChange={(e) => setTeacherId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Unassigned</option>
                  {teachers.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={pending}>
                  {pending ? <Loader2 className="animate-spin" /> : "Save changes"}
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pending}
                  onClick={handleDelete}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete class
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>{classDetail.name}</CardTitle>
            {classDetail.description && (
              <CardDescription>{classDetail.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="text-sm">
            <p>
              Teacher:{" "}
              <span className="font-medium">
                {classDetail.teacher_name ?? "Unassigned"}
              </span>
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Students ({classDetail.enrollments.length})</CardTitle>
          <CardDescription>
            Only students who have logged in at least once can be enrolled.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {canManage && availableStudents.length > 0 && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-2">
                <Label htmlFor="add-student">Add student</Label>
                <select
                  id="add-student"
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {availableStudents.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.full_name}
                      {s.email ? ` — ${s.email}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <Button
                type="button"
                onClick={handleEnroll}
                disabled={pending || !selectedStudentId}
                className="gap-2"
              >
                <UserPlus className="h-4 w-4" />
                Add to class
              </Button>
            </div>
          )}
          {canManage && availableStudents.length === 0 && classDetail.enrollments.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No active students available to enroll. Create student accounts and
              have them sign in once before adding them here.
            </p>
          )}

          {classDetail.enrollments.length === 0 ? (
            <p className="text-sm text-muted-foreground">No students enrolled yet.</p>
          ) : (
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    {canManage && <th className="px-4 py-3 font-medium w-24" />}
                  </tr>
                </thead>
                <tbody>
                  {classDetail.enrollments.map((s) => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-medium">{s.full_name}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {s.email ?? "—"}
                      </td>
                      {canManage && (
                        <td className="px-4 py-3">
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={pending}
                            onClick={() => handleUnenroll(s.student_id)}
                            className="text-destructive hover:text-destructive"
                          >
                            <UserMinus className="h-4 w-4" />
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {success && <p className="text-sm text-primary">{success}</p>}
    </div>
  );
}
