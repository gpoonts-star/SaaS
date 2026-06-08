"use client";

import { useTransition } from "react";
import { setMockRole } from "@/app/actions/auth";
import type { UserRole } from "@/lib/types";
import { ALL_ROLES } from "@/lib/roles";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Eye, ChevronDown } from "lucide-react";

type RoleSwitcherProps = {
  currentRole: UserRole;
  isMockActive: boolean;
};

export function RoleSwitcher({ currentRole, isMockActive }: RoleSwitcherProps) {
  const [pending, startTransition] = useTransition();
  const t = usePlatformMessages();

  function switchRole(role: UserRole) {
    startTransition(async () => {
      await setMockRole(role);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 border-dashed border-primary/40 text-primary hover:bg-primary/5"
          disabled={pending}
        >
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.roleSwitcher.preview}:</span>
          {t.roleLabels[currentRole]}
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="text-xs text-muted-foreground">
          Mock role switcher (UI preview)
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {ALL_ROLES.map((role) => (
          <DropdownMenuItem
            key={role}
            onClick={() => switchRole(role)}
            className={currentRole === role ? "bg-accent" : ""}
          >
            {t.roleLabels[role]}
          </DropdownMenuItem>
        ))}
        {isMockActive && (
          <>
            <DropdownMenuSeparator />
            <p className="px-2 py-1 text-[10px] text-muted-foreground">
              Overrides your profile role for layout preview only.
            </p>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
