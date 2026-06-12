"use client";

import { PageLoading } from "@/components/ui/page-loading";
import { usePlatformMessages } from "@/components/i18n/locale-provider";

type LocalizedPageLoadingProps = {
  kind?: "default" | "auth" | "liveQuiz";
  compact?: boolean;
};

export function LocalizedPageLoading({
  kind = "default",
  compact,
}: LocalizedPageLoadingProps) {
  const m = usePlatformMessages();
  const label =
    kind === "auth"
      ? m.auth.loadingSignIn
      : kind === "liveQuiz"
        ? m.liveQuiz.openingRoom
        : m.common.loading;
  return <PageLoading label={label} compact={compact} />;
}
