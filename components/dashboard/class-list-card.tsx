import Link from "next/link";
import type { ClassListItem } from "@/app/actions/classes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { GraduationCap, UserCog, ArrowRight } from "lucide-react";

type ClassListCardProps = {
  classItem: ClassListItem;
  showSchool?: boolean;
};

export function ClassListCard({ classItem, showSchool }: ClassListCardProps) {
  const { recent_students, student_count } = classItem;

  return (
    <div className="flex h-full flex-col rounded-lg border bg-card transition-colors hover:border-primary/40 hover:shadow-sm">
      <div className="border-b p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <Link
              href={`/dashboard/classes/${classItem.id}`}
              className="font-semibold hover:text-primary"
            >
              {classItem.name}
            </Link>
            {classItem.description && (
              <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
                {classItem.description}
              </p>
            )}
          </div>
          {showSchool && classItem.tenant_name && (
            <Badge variant="outline" className="shrink-0">
              {classItem.tenant_name}
            </Badge>
          )}
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <UserCog className="h-3.5 w-3.5" />
            {classItem.teacher_name ?? "Unassigned"}
          </span>
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="h-3.5 w-3.5" />
            {student_count} student{student_count === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col p-4">
        <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          Latest enrollments
        </p>
        <div className="max-h-[140px] flex-1 overflow-y-auto rounded-md border bg-muted/20">
          {recent_students.length === 0 ? (
            <p className="p-3 text-sm text-muted-foreground">No students yet</p>
          ) : (
            <ul className="divide-y">
              {recent_students.map((s) => (
                <li
                  key={s.student_id}
                  className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                >
                  <span className="truncate font-medium">{s.full_name}</span>
                  <span className="shrink-0 text-[10px] text-muted-foreground">
                    {new Date(s.enrolled_at).toLocaleDateString()}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {student_count > recent_students.length && (
          <p className="mt-2 text-xs text-muted-foreground">
            +{student_count - recent_students.length} more not shown
          </p>
        )}
      </div>

      <div className="border-t p-3">
        <Button variant="outline" size="sm" className="w-full gap-1" asChild>
          <Link href={`/dashboard/classes/${classItem.id}`}>
            Manage class <ArrowRight className="h-3 w-3" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
