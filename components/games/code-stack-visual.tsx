"use client";

import type { CodeStackLevelConfig } from "@/lib/games/code-stack";
import { cn } from "@/lib/utils";
import { ArrowDown, ArrowRight, Package } from "lucide-react";

type CodeStackVisualProps = {
  config: CodeStackLevelConfig;
  incomingIndex: number;
  stack: string[];
  queue: string[];
  output: string[];
  highlightOp?: "push" | "pop" | "enqueue" | "dequeue" | null;
  className?: string;
};

function Crate({ label, active }: { label: string; active?: boolean }) {
  return (
    <div
      className={cn(
        "flex h-10 w-10 items-center justify-center rounded-md border-2 font-mono text-sm font-bold shadow-sm transition-all",
        active
          ? "border-primary bg-primary/20 text-primary scale-105"
          : "border-border bg-background text-foreground"
      )}
    >
      {label}
    </div>
  );
}

export function CodeStackVisual({
  config,
  incomingIndex,
  stack,
  queue,
  output,
  highlightOp,
  className,
}: CodeStackVisualProps) {
  const remaining = config.incomingStream.slice(incomingIndex);
  const target = config.targetOutput;
  const showStack = config.mode === "stack" || config.mode === "both";
  const showQueue = config.mode === "queue" || config.mode === "both";

  return (
    <div className={cn("space-y-5", className)}>
      <div className="rounded-xl border bg-muted/20 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          <ArrowRight className="h-3.5 w-3.5" />
          Incoming conveyor
        </div>
        <div className="flex flex-wrap gap-2">
          {config.incomingStream.map((item, i) => {
            const onBelt = i >= incomingIndex;
            const isNext = i === incomingIndex;
            return (
              <Crate
                key={`in-${i}-${item}`}
                label={item}
                active={isNext && highlightOp != null && (highlightOp === "push" || highlightOp === "enqueue")}
              />
            );
          })}
          {remaining.length === 0 && (
            <span className="text-xs text-muted-foreground italic py-2">All packages loaded</span>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {showStack && (
          <div className="rounded-xl border-2 border-violet-500/30 bg-violet-500/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-violet-700 dark:text-violet-300">
                Stack (LIFO)
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">top ↑</span>
            </div>
            <div className="flex min-h-[120px] flex-col-reverse items-center gap-1.5">
              {stack.length === 0 ? (
                <p className="text-xs text-muted-foreground italic py-6">empty</p>
              ) : (
                stack.map((item, i) => (
                  <Crate
                    key={`st-${i}-${item}`}
                    label={item}
                    active={
                      i === stack.length - 1 &&
                      (highlightOp === "push" || highlightOp === "pop")
                    }
                  />
                ))
              )}
            </div>
          </div>
        )}

        {showQueue && (
          <div className="rounded-xl border-2 border-sky-500/30 bg-sky-500/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-sky-700 dark:text-sky-300">
                Queue (FIFO)
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">front → back</span>
            </div>
            <div className="flex min-h-[80px] flex-wrap items-center gap-1.5">
              {queue.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">empty</p>
              ) : (
                queue.map((item, i) => (
                  <Crate
                    key={`q-${i}-${item}`}
                    label={item}
                    active={
                      (i === 0 && highlightOp === "dequeue") ||
                      (i === queue.length - 1 && highlightOp === "enqueue")
                    }
                  />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-xl border-2 border-emerald-500/40 bg-emerald-500/5 p-4">
        <div className="mb-2 flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-emerald-800 dark:text-emerald-300">
          <ArrowDown className="h-3.5 w-3.5" />
          Output belt (target)
        </div>
        <div className="flex flex-wrap gap-2">
          {target.map((item, i) => {
            const filled = output[i];
            const match = filled === item;
            const hasFill = filled != null;
            return (
              <div key={`out-${i}`} className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-md border-2 font-mono text-sm font-bold",
                    hasFill && match && "border-emerald-500 bg-emerald-500/20 text-emerald-700",
                    hasFill && !match && "border-destructive bg-destructive/15 text-destructive",
                    !hasFill && "border-dashed border-muted-foreground/40 text-muted-foreground/50"
                  )}
                >
                  {hasFill ? filled : "?"}
                </div>
                <span className="text-[10px] text-muted-foreground">#{i + 1}</span>
              </div>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted-foreground flex items-center gap-1">
          <Package className="h-3 w-3" />
          Match every slot to the target manifest above
        </p>
      </div>
    </div>
  );
}
