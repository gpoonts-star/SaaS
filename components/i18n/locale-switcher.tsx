"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { setPreferredLocale } from "@/app/actions/locale";
import {
  LOCALE_LABELS,
  SUPPORTED_LOCALES,
} from "@/lib/i18n/locale";
import { useLocale } from "@/components/i18n/locale-provider";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

const SHORT = {
  en: "EN",
  fr: "FR",
  ar: "AR",
} as const;

type LocaleSwitcherProps = {
  className?: string;
};

export function LocaleSwitcher({ className }: LocaleSwitcherProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const currentLocale = useLocale();

  function onSelect(locale: typeof currentLocale) {
    if (locale === currentLocale || pending) return;
    startTransition(async () => {
      const res = await setPreferredLocale(locale);
      if (res.success) {
        router.refresh();
      }
    });
  }

  return (
    <div
      role="group"
      aria-label="Language"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-border bg-muted/40 p-0.5",
        className
      )}
    >
      {pending ? (
        <Loader2 className="mx-1 h-3.5 w-3.5 shrink-0 animate-spin text-muted-foreground" />
      ) : null}
      {SUPPORTED_LOCALES.map((loc) => (
        <button
          key={loc}
          type="button"
          disabled={pending}
          onClick={() => onSelect(loc)}
          className={cn(
            "rounded-md px-2 py-1 text-xs font-semibold transition-colors",
            currentLocale === loc
              ? "bg-primary text-primary-foreground shadow-sm"
              : "text-muted-foreground hover:bg-background hover:text-foreground",
            loc === "ar" && "font-sans"
          )}
          aria-pressed={currentLocale === loc}
          aria-label={LOCALE_LABELS[loc]}
          title={LOCALE_LABELS[loc]}
        >
          {SHORT[loc]}
        </button>
      ))}
    </div>
  );
}
