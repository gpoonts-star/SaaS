"use client";

import { useState, useTransition } from "react";
import { updateMyTenant, type TenantRecord } from "@/app/actions/tenants";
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
import { Loader2, Building2 } from "lucide-react";

type SchoolSettingsFormProps = {
  tenant: TenantRecord;
};

export function SchoolSettingsForm({ tenant }: SchoolSettingsFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [name, setName] = useState(tenant.name);
  const [slug, setSlug] = useState(tenant.slug ?? "");
  const [region, setRegion] = useState(tenant.region ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await updateMyTenant({
        name,
        slug: slug || null,
        region: region || null,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess(true);
    });
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My School</h1>
        <p className="text-muted-foreground">
          Update your school&apos;s public information. Changes apply to everyone
          in your organization.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Building2 className="h-5 w-5 text-primary" />
            School profile
          </CardTitle>
          <CardDescription>
            School ID: <span className="font-mono text-xs">{tenant.id}</span>
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="school-name">School name</Label>
              <Input
                id="school-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="school-slug">URL slug</Label>
              <Input
                id="school-slug"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="lincoln-academy"
              />
              <p className="text-xs text-muted-foreground">
                Used for identification. Auto-generated from name if left empty.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="school-region">Region</Label>
              <Input
                id="school-region"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="e.g. North America"
              />
            </div>
            <Button type="submit" disabled={pending}>
              {pending ? <Loader2 className="animate-spin" /> : "Save changes"}
            </Button>
            {error && <p className="text-sm text-destructive">{error}</p>}
            {success && (
              <p className="text-sm text-primary">School information updated.</p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
