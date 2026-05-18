"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  createPartnerSchool,
  updatePartnerSchool,
  type TenantRecord,
} from "@/app/actions/tenants";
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

type PartnerSchoolFormProps = {
  mode: "create" | "edit";
  tenant?: TenantRecord;
};

export function PartnerSchoolForm({ mode, tenant }: PartnerSchoolFormProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [name, setName] = useState(tenant?.name ?? "");
  const [slug, setSlug] = useState(tenant?.slug ?? "");
  const [region, setRegion] = useState(tenant?.region ?? "");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const payload = {
        name,
        slug: slug || null,
        region: region || null,
      };

      const result =
        mode === "create"
          ? await createPartnerSchool(payload)
          : await updatePartnerSchool(tenant!.id, payload);

      if (!result.success) {
        setError(result.error);
        return;
      }

      if (mode === "create") {
        router.push(`/dashboard/schools/${result.data.id}`);
        return;
      }

      setSuccess(true);
      router.refresh();
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Building2 className="h-5 w-5 text-primary" />
          {mode === "create" ? "Add partner school" : "Edit partner school"}
        </CardTitle>
        <CardDescription>
          {mode === "create"
            ? "Onboard a new school to the LearnSphere platform."
            : "Update school profile information."}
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
          {mode === "edit" && tenant && (
            <p className="text-xs text-muted-foreground">
              School ID: <span className="font-mono">{tenant.id}</span>
            </p>
          )}
          <Button type="submit" disabled={pending}>
            {pending ? (
              <Loader2 className="animate-spin" />
            ) : mode === "create" ? (
              "Create school"
            ) : (
              "Save changes"
            )}
          </Button>
          {error && <p className="text-sm text-destructive">{error}</p>}
          {success && (
            <p className="text-sm text-primary">School updated successfully.</p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
