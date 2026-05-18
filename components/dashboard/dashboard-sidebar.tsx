"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { UserRole } from "@/lib/types";
import { ROLE_NAV, ROLE_THEME, ROLE_LABELS } from "@/lib/roles";
import { isNavItemActive, getNavSectionLabel } from "@/lib/nav";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Sparkles, School } from "lucide-react";

type DashboardSidebarProps = {
  role: UserRole;
  userName: string;
  schoolName?: string | null;
};

export function DashboardSidebar({
  role,
  userName,
  schoolName,
}: DashboardSidebarProps) {
  const pathname = usePathname();
  const nav = ROLE_NAV[role];
  const theme = ROLE_THEME[role];
  const sectionLabel = getNavSectionLabel(role);

  return (
    <aside className="flex h-full w-64 shrink-0 flex-col border-r border-border bg-card">
      <div className="flex items-center gap-3 border-b border-border p-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
          {role === "tenant_admin" ? (
            <School className="h-4 w-4" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold tracking-tight">LearnSphere</p>
          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
            {ROLE_LABELS[role]}
          </p>
        </div>
      </div>

      {role === "tenant_admin" && schoolName && (
        <div className="border-b border-border px-4 py-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
            Managing
          </p>
          <p className="truncate text-sm font-medium text-primary">{schoolName}</p>
        </div>
      )}

      <div className="px-4 pt-4">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {sectionLabel}
        </p>
      </div>

      <nav className="flex-1 space-y-0.5 px-3 pb-3">
        {nav.map((item) => {
          const isActive = isNavItemActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "border-l-2 border-primary bg-accent text-foreground"
                  : "border-l-2 border-transparent text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}
              />
              <span className="flex-1">{item.title}</span>
              {item.badge && (
                <Badge className="h-5 bg-primary/15 px-1.5 text-[10px] text-primary hover:bg-primary/15">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border p-4">
        <p className="truncate text-sm font-medium">{userName}</p>
        <p className="text-xs text-muted-foreground">{theme.label} workspace</p>
      </div>
    </aside>
  );
}
