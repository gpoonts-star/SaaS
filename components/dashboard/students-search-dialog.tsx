"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { StudentListItem } from "@/app/actions/users";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Search, ArrowUpDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

type SortKey = "name-asc" | "name-desc" | "email-asc" | "newest" | "oldest";

type StudentsSearchDialogProps = {
  students: StudentListItem[];
};

const SORT_LABELS: Record<SortKey, string> = {
  "name-asc": "Name (A → Z)",
  "name-desc": "Name (Z → A)",
  "email-asc": "Email (A → Z)",
  "newest": "Newest first",
  "oldest": "Oldest first",
};

export function StudentsSearchDialog({ students }: StudentsSearchDialogProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("name-asc");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = [...students];

    if (q) {
      list = list.filter(
        (s) =>
          s.full_name.toLowerCase().includes(q) ||
          (s.email?.toLowerCase().includes(q) ?? false)
      );
    }

    list.sort((a, b) => {
      switch (sort) {
        case "name-asc":
          return a.full_name.localeCompare(b.full_name);
        case "name-desc":
          return b.full_name.localeCompare(a.full_name);
        case "email-asc":
          return (a.email ?? "").localeCompare(b.email ?? "");
        case "newest":
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        case "oldest":
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        default:
          return 0;
      }
    });

    return list;
  }, [students, query, sort]);

  function openStudent(id: string) {
    setOpen(false);
    router.push(`/dashboard/students/${id}`);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Search className="h-4 w-4" />
          Search students
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-hidden sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Find a student</DialogTitle>
          <DialogDescription>
            Search and sort enrolled students. Select one to view or edit their
            profile.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search by name or email…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
              autoFocus
            />
          </div>
          <div className="flex items-center gap-2">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-muted-foreground" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="flex h-9 w-full min-w-[140px] rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:w-auto"
            >
              {(Object.keys(SORT_LABELS) as SortKey[]).map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <p className="text-xs text-muted-foreground">
          {filtered.length} of {students.length} student
          {students.length === 1 ? "" : "s"}
        </p>

        <div className="max-h-[min(50vh,400px)] overflow-y-auto rounded-lg border">
          {filtered.length === 0 ? (
            <p className="p-8 text-center text-sm text-muted-foreground">
              No students match your search.
            </p>
          ) : (
            <ul className="divide-y">
              {filtered.map((student) => (
                <li key={student.id}>
                  <button
                    type="button"
                    onClick={() => openStudent(student.id)}
                    className={cn(
                      "flex w-full items-center gap-3 px-4 py-3 text-left transition-colors",
                      "hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                    )}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                      {student.full_name.charAt(0).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-medium">{student.full_name}</p>
                        {student.status === "pending" && (
                          <Badge variant="outline" className="shrink-0 text-[10px]">
                            Awaiting first login
                          </Badge>
                        )}
                      </div>
                      <p className="truncate text-sm text-muted-foreground">
                        {student.email ?? "No email"}
                      </p>
                    </div>
                    <div className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                      {new Date(student.created_at).toLocaleDateString()}
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
