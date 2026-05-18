"use client";

import { useMemo, useState, useTransition } from "react";
import { updateMyProfile } from "@/app/actions/profile";
import type { Profile } from "@/lib/types";
import { ROLE_LABELS, ROLE_THEME } from "@/lib/roles";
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
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  Mail,
  Building2,
  Shield,
  Calendar,
  CheckCircle2,
  User,
} from "lucide-react";

type ProfileSettingsFormProps = {
  profile: Profile;
  tenantName?: string | null;
};

function formatMemberSince(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "long",
    year: "numeric",
  });
}

export function ProfileSettingsForm({
  profile,
  tenantName,
}: ProfileSettingsFormProps) {
  const [pending, startTransition] = useTransition();
  const [fullName, setFullName] = useState(profile.full_name);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const initials = useMemo(
    () =>
      fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase() || "U",
    [fullName]
  );

  const schoolLabel =
    profile.role === "super_admin"
      ? "LearnSphere Platform"
      : tenantName ?? "Not assigned";

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await updateMyProfile({
        full_name: fullName,
        avatar_url: avatarUrl.trim() || null,
      });

      if (!result.success) {
        setError(result.error);
        return;
      }
      setSuccess(true);
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My profile</h1>
        <p className="mt-1 text-muted-foreground">
          Manage how you appear across LearnSphere. Your role and school are set
          by an administrator.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Card className="h-fit overflow-hidden border-border/80">
          <div className="bg-gradient-to-br from-primary/10 via-background to-background px-6 pb-6 pt-8">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-24 w-24 border-4 border-background shadow-md">
                {avatarUrl.trim() ? (
                  <AvatarImage src={avatarUrl.trim()} alt={fullName} />
                ) : null}
                <AvatarFallback className="bg-primary text-2xl font-semibold text-primary-foreground">
                  {initials}
                </AvatarFallback>
              </Avatar>
              <h2 className="mt-4 text-lg font-semibold tracking-tight">
                {fullName || "Your name"}
              </h2>
              <p className="text-sm text-muted-foreground">
                {profile.email ?? "No email"}
              </p>
              <Badge className="mt-3 bg-primary/15 text-primary hover:bg-primary/15">
                {ROLE_LABELS[profile.role]}
              </Badge>
            </div>
          </div>
          <CardContent className="space-y-4 px-6 pb-6 pt-2">
            <Separator />
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">Organization</dt>
                  <dd className="font-medium">{schoolLabel}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">Workspace</dt>
                  <dd className="font-medium">{ROLE_THEME[profile.role].label}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd className="font-medium">
                    {formatMemberSince(profile.created_at)}
                  </dd>
                </div>
              </div>
            </dl>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="h-5 w-5 text-primary" />
                Personal information
              </CardTitle>
              <CardDescription>
                Changes apply to your dashboard and how others see your name.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="profile-name">Full name</Label>
                  <Input
                    id="profile-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your display name"
                    required
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-avatar">Profile photo URL</Label>
                  <Input
                    id="profile-avatar"
                    type="url"
                    placeholder="https://example.com/photo.jpg"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">
                    Paste a direct link to an image. Leave empty to use your
                    initials.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button type="submit" disabled={pending} className="min-w-[120px]">
                    {pending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      "Save changes"
                    )}
                  </Button>
                  {success && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      Saved successfully
                    </span>
                  )}
                </div>
                {error && (
                  <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                    {error}
                  </p>
                )}
              </form>
            </CardContent>
          </Card>

          <Card className="border-dashed">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Account details</CardTitle>
              <CardDescription>Managed by your organization</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y rounded-lg border bg-muted/20">
                <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    Email
                  </span>
                  <span className="font-medium">{profile.email ?? "—"}</span>
                </li>
                <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Shield className="h-4 w-4" />
                    Role
                  </span>
                  <Badge variant="secondary">{ROLE_LABELS[profile.role]}</Badge>
                </li>
                <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    School
                  </span>
                  <span className="text-right font-medium">{schoolLabel}</span>
                </li>
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">
                To change your email, role, or school assignment, contact your
                administrator.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
