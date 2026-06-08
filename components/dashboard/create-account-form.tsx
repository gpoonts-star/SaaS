"use client";

import { useEffect, useState, useTransition } from "react";
import { createManagedAccount } from "@/app/actions/users";
import { listTenants } from "@/app/actions/users";
import type { CreateUserRole } from "@/lib/permissions";
import type { Profile } from "@/lib/types";
import { ROLE_LABELS } from "@/lib/roles";
import { allowedCreateRoles, canPickTenant } from "@/lib/permissions";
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
import { InlineLoading } from "@/components/ui/page-loading";
import { Loader2, UserPlus } from "lucide-react";

type CreateAccountFormProps = {
  actor: Profile;
  defaultRole?: CreateUserRole;
  lockRole?: boolean;
  title?: string;
  description?: string;
};

export function CreateAccountForm({
  actor,
  defaultRole,
  lockRole = false,
  title = "Create account",
  description = "Provision login credentials and assign a school (tenant). Students cannot self-register.",
}: CreateAccountFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [tenants, setTenants] = useState<{ id: string; name: string }[]>([]);

  const roles = allowedCreateRoles(actor);
  const initialRole =
    defaultRole && roles.includes(defaultRole) ? defaultRole : (roles[0] ?? "student");
  const [role, setRole] = useState<CreateUserRole>(initialRole);
  const [tenantId, setTenantId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");

  const showTenantPicker = canPickTenant(actor);
  const [tenantsLoading, setTenantsLoading] = useState(showTenantPicker);

  useEffect(() => {
    if (!showTenantPicker) return;
    listTenants()
      .then((res) => {
        if (res.success && res.data.length > 0) {
          setTenants(res.data);
          setTenantId(res.data[0].id);
        }
      })
      .finally(() => setTenantsLoading(false));
  }, [showTenantPicker]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    startTransition(async () => {
      const result = await createManagedAccount({
        email,
        password,
        full_name: fullName,
        role,
        tenant_id: showTenantPicker ? tenantId : actor.tenant_id,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }

      setSuccess(
        `Enrollment saved for ${fullName}. They will get a Supabase login on first sign-in with the email and password you set.`
      );
      setEmail("");
      setPassword("");
      setFullName("");
    });
  }

  if (roles.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <UserPlus className="h-5 w-5 text-primary" />
          {title}
        </CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="create-full-name">Full name</Label>
              <Input
                id="create-full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-email">Email</Label>
              <Input
                id="create-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="create-password">Temporary password</Label>
              <Input
                id="create-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            {!lockRole && (
              <div className="space-y-2">
                <Label htmlFor="create-role">Role</Label>
                <select
                  id="create-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as CreateUserRole)}
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {roles.map((r) => (
                    <option key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </option>
                  ))}
                </select>
              </div>
            )}
            {showTenantPicker && (
              <div className="space-y-2">
                <Label htmlFor="create-tenant">School (tenant)</Label>
                {tenantsLoading ? (
                  <InlineLoading label="Loading schools…" className="py-2" />
                ) : (
                  <select
                    id="create-tenant"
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
                )}
              </div>
            )}
          </div>
          <Button type="submit" disabled={pending || tenantsLoading}>
            {pending ? <Loader2 className="animate-spin" /> : "Create account"}
          </Button>
          {error && (
            <p className="text-sm text-destructive">{error}</p>
          )}
          {success && (
            <p className="text-sm text-muted-foreground">{success}</p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
