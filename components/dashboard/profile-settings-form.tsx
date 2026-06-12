"use client";

import { useMemo, useState, useTransition } from "react";
import { updateMyProfile } from "@/app/actions/profile";
import {
  LOCALE_LABELS,
  normalizeLocale,
  SUPPORTED_LOCALES,
  type AppLocale,
} from "@/lib/i18n/locale";
import { usePlatformMessages } from "@/components/i18n/locale-provider";
import type { Profile } from "@/lib/types";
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
import { AvatarUpload } from "@/components/ui/avatar-upload";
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
  const t = usePlatformMessages();
  const p = t.profile;
  const [pending, startTransition] = useTransition();
  const [fullName, setFullName] = useState(profile.full_name);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? "");
  const [preferredLocale, setPreferredLocale] = useState<AppLocale>(
    normalizeLocale(profile.preferred_locale)
  );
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
      ? p.platformName
      : tenantName ?? p.notAssigned;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    startTransition(async () => {
      const result = await updateMyProfile({
        full_name: fullName,
        avatar_url: avatarUrl.trim() || null,
        preferred_locale: preferredLocale,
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
        <h1 className="text-2xl font-bold tracking-tight">{p.title}</h1>
        <p className="mt-1 text-muted-foreground">{p.subtitle}</p>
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
                {fullName || p.yourName}
              </h2>
              <p className="text-sm text-muted-foreground">
                {profile.email ?? p.noEmail}
              </p>
              <Badge className="mt-3 bg-primary/15 text-primary hover:bg-primary/15">
                {t.roleLabels[profile.role]}
              </Badge>
            </div>
          </div>
          <CardContent className="space-y-4 px-6 pb-6 pt-2">
            <Separator />
            <dl className="space-y-3 text-sm">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">{p.organization}</dt>
                  <dd className="font-medium">{schoolLabel}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Shield className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">{p.workspace}</dt>
                  <dd className="font-medium">{t.roleThemes[profile.role]}</dd>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <dt className="text-muted-foreground">{p.memberSince}</dt>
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
                {p.personalInfo}
              </CardTitle>
              <CardDescription>{p.personalInfoDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="profile-name">{p.fullName}</Label>
                  <Input
                    id="profile-name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={p.displayNamePlaceholder}
                    required
                    className="h-10"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profile-locale">{p.language}</Label>
                  <select
                    id="profile-locale"
                    value={preferredLocale}
                    onChange={(e) =>
                      setPreferredLocale(normalizeLocale(e.target.value))
                    }
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {SUPPORTED_LOCALES.map((loc) => (
                      <option key={loc} value={loc}>
                        {LOCALE_LABELS[loc]}
                      </option>
                    ))}
                  </select>
                  <p className="text-xs text-muted-foreground">{p.languageHint}</p>
                </div>
                <div className="space-y-2">
                  <Label>{p.avatarUrl}</Label>
                  <AvatarUpload value={avatarUrl} onChange={setAvatarUrl} />
                  <Input
                    id="profile-avatar"
                    type="url"
                    placeholder="https://…"
                    value={avatarUrl}
                    onChange={(e) => setAvatarUrl(e.target.value)}
                    className="h-10"
                  />
                  <p className="text-xs text-muted-foreground">{p.avatarHint}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Button type="submit" disabled={pending} className="min-w-[120px]">
                    {pending ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      p.saveChanges
                    )}
                  </Button>
                  {success && (
                    <span className="inline-flex items-center gap-1.5 text-sm text-primary">
                      <CheckCircle2 className="h-4 w-4" />
                      {p.saved}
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
              <CardTitle className="text-base">{p.accountDetails}</CardTitle>
              <CardDescription>{p.accountDetailsDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="divide-y rounded-lg border bg-muted/20">
                <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-4 w-4" />
                    {p.email}
                  </span>
                  <span className="font-medium">{profile.email ?? "—"}</span>
                </li>
                <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Shield className="h-4 w-4" />
                    {p.role}
                  </span>
                  <Badge variant="secondary">{t.roleLabels[profile.role]}</Badge>
                </li>
                <li className="flex items-center justify-between gap-4 px-4 py-3 text-sm">
                  <span className="inline-flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    {p.school}
                  </span>
                  <span className="text-right font-medium">{schoolLabel}</span>
                </li>
              </ul>
              <p className="mt-4 text-xs text-muted-foreground">{p.contactAdmin}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
