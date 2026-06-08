"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { AppLocale } from "@/lib/i18n/locale";
import type { PlatformMessages } from "@/lib/i18n/platform-messages";

type LocaleContextValue = {
  locale: AppLocale;
  messages: PlatformMessages;
  isRtl: boolean;
};

const LocaleContext = createContext<LocaleContextValue | null>(null);

type LocaleProviderProps = {
  locale: AppLocale;
  messages: PlatformMessages;
  children: ReactNode;
};

export function LocaleProvider({ locale, messages, children }: LocaleProviderProps) {
  return (
    <LocaleContext.Provider
      value={{ locale, messages, isRtl: locale === "ar" }}
    >
      {children}
    </LocaleContext.Provider>
  );
}

export function usePlatformMessages(): PlatformMessages {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("usePlatformMessages must be used within LocaleProvider");
  }
  return ctx.messages;
}

export function useLocale(): AppLocale {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    throw new Error("useLocale must be used within LocaleProvider");
  }
  return ctx.locale;
}

export function useIsRtl(): boolean {
  const ctx = useContext(LocaleContext);
  if (!ctx) {
    return false;
  }
  return ctx.isRtl;
}
