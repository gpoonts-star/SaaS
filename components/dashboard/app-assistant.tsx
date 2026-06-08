"use client";

import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import { askGameCoach, type CoachChatMessage } from "@/app/actions/game-coach";
import { slugFromGamesPath } from "@/lib/games/coach-knowledge";
import {
  formatCoach,
  getCoachMessages,
  type CoachMessages,
} from "@/lib/i18n/coach-messages";
import type { AppLocale } from "@/lib/i18n/locale";
import { AssistantMessageContent } from "@/components/dashboard/assistant-message-content";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Bot, MessageCircle, Send, Sparkles, X } from "lucide-react";

const GAME_DISPLAY: Record<string, string> = {
  "stroop-flex": "Stroop Flex",
  "spatial-rotation": "Spatial Rotation",
  "algo-bot": "Algo-Bot",
  "sensor-sync": "Sensor Sync",
  "code-stack": "Code Stack",
};

function TypingIndicator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-muted-foreground">
      <span className="flex gap-1" aria-hidden>
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:0ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:150ms]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary/70 [animation-delay:300ms]" />
      </span>
      <span>{label}</span>
    </div>
  );
}

type AppAssistantProps = {
  locale: AppLocale;
};

export function AppAssistant({ locale }: AppAssistantProps) {
  const pathname = usePathname();
  const m = getCoachMessages(locale);
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<CoachChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const currentSlug = slugFromGamesPath(pathname ?? "");

  const seedWelcome = useCallback(
    (msgs: CoachMessages) => {
      const gameName = currentSlug ? GAME_DISPLAY[currentSlug] ?? currentSlug : null;
      const text = gameName
        ? formatCoach(msgs.welcomeOnGame, { game: gameName })
        : msgs.welcome;
      setMessages([{ role: "assistant", content: text }]);
    },
    [currentSlug]
  );

  useEffect(() => {
    if (open) {
      seedWelcome(m);
    }
  }, [open, currentSlug, seedWelcome, m]);

  useEffect(() => {
    if (open) {
      scrollRef.current?.scrollTo({
        top: scrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [messages, open, pending]);

  const sendMessage = () => {
    const text = input.trim();
    if (!text || pending) return;

    const userMsg: CoachChatMessage = { role: "user", content: text };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setError(null);

    startTransition(async () => {
      const res = await askGameCoach({
        messages: next,
        currentGameSlug: currentSlug,
        pathname: pathname ?? undefined,
      });
      if (!res.success) {
        setError(res.error.includes("MISTRAL") ? m.errorNoApi : m.errorGeneric);
        return;
      }
      setMessages((prev) => [...prev, { role: "assistant", content: res.data.reply }]);
    });
  };

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/25 backdrop-blur-[1px] sm:bg-transparent sm:backdrop-blur-none"
          aria-hidden
          onClick={() => setOpen(false)}
        />
      )}

      <div
        className={cn(
          "fixed z-50 flex flex-col",
          "bottom-20 left-4 sm:bottom-6",
          open ? "pointer-events-auto" : "pointer-events-none"
        )}
      >
        {open && (
          <div
            className={cn(
              "mb-3 flex w-[min(100vw-2rem,420px)] flex-col overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl shadow-black/10",
              "animate-in fade-in slide-in-from-bottom-4 duration-200",
              "max-h-[min(78vh,600px)]"
            )}
            role="dialog"
            aria-label={m.title}
          >
            <header className="flex items-center justify-between gap-3 border-b bg-muted/20 px-4 py-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                  <Sparkles className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-sm leading-tight">{m.title}</p>
                  <p className="truncate text-xs text-muted-foreground">{m.subtitle}</p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 rounded-lg"
                onClick={() => setOpen(false)}
                aria-label={m.closeLabel}
              >
                <X className="h-4 w-4" />
              </Button>
            </header>

            <div
              ref={scrollRef}
              className="min-h-[220px] max-h-[min(56vh,440px)] flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((msg, i) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={i}
                    className={cn(
                      "flex gap-2",
                      isUser ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    {!isUser && (
                      <span
                        className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                        aria-hidden
                      >
                        <Bot className="h-3.5 w-3.5" />
                      </span>
                    )}
                    <div
                      className={cn(
                        "min-w-0 max-w-[88%] rounded-2xl px-4 py-3 shadow-sm",
                        isUser
                          ? "rounded-br-md bg-primary text-primary-foreground"
                          : "rounded-bl-md border border-border/60 bg-muted/30"
                      )}
                    >
                      {isUser ? (
                        <p className="whitespace-pre-wrap text-sm leading-relaxed">
                          {msg.content}
                        </p>
                      ) : (
                        <AssistantMessageContent content={msg.content} />
                      )}
                    </div>
                  </div>
                );
              })}
              {pending && (
                <div className="flex gap-2">
                  <span
                    className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                    aria-hidden
                  >
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                  <div className="rounded-2xl rounded-bl-md border border-border/60 bg-muted/30 px-4 py-3">
                    <TypingIndicator label={m.thinking} />
                  </div>
                </div>
              )}
              {error && (
                <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {error}
                </p>
              )}
            </div>

            <footer className="border-t bg-muted/10 p-3">
              <div className="flex items-end gap-2">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder={m.placeholder}
                  disabled={pending}
                  rows={2}
                  className="min-h-[48px] flex-1 resize-none rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm leading-snug shadow-inner focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <Button
                  type="button"
                  size="icon"
                  className="h-12 w-12 shrink-0 rounded-xl"
                  disabled={pending || !input.trim()}
                  onClick={sendMessage}
                  aria-label={m.send}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="mt-2 text-center text-[10px] text-muted-foreground">{m.hint}</p>
            </footer>
          </div>
        )}

        <Button
          type="button"
          size="lg"
          className={cn(
            "pointer-events-auto h-14 w-14 rounded-full shadow-lg transition-shadow",
            open && "ring-2 ring-primary/25 ring-offset-2 ring-offset-background"
          )}
          onClick={() => {
            setOpen((v) => !v);
            if (!open) setTimeout(() => inputRef.current?.focus(), 100);
          }}
          aria-label={m.openLabel}
          aria-expanded={open}
        >
          {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
        </Button>
      </div>
    </>
  );
}
