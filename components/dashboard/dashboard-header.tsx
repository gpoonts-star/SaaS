"use client";

import Link from "next/link";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type { UserRole } from "@/lib/types";
import { LocaleSwitcher } from "@/components/i18n/locale-switcher";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

type DashboardHeaderProps = {
  userName: string;
  email: string;
  effectiveRole: UserRole;
};

export function DashboardHeader({
  userName,
  email,
  effectiveRole,
}: DashboardHeaderProps) {
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-14 shrink-0 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-sm sm:px-6">
      <div className="min-w-0" />
      <div className="flex items-center gap-2 sm:gap-3">
        <LocaleSwitcher />
        <Link
          href="/dashboard/profile"
          className="hidden items-center gap-2 rounded-md px-2 py-1.5 transition-colors hover:bg-accent sm:flex"
        >
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-primary/20 text-xs text-primary">
              {initials}
            </AvatarFallback>
          </Avatar>
          <div className="text-right">
            <p className="text-sm font-medium leading-none">{userName}</p>
            <p className="text-xs text-muted-foreground">{email}</p>
          </div>
        </Link>
        <SignOutButton />
      </div>
    </header>
  );
}
