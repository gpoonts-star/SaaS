"use client";

import {
  allowedOpsForMode,
  createProgramStep,
  OP_META,
  type CodeStackLevelConfig,
  type CodeStackOp,
  type CodeStackProgramStep,
} from "@/lib/games/code-stack";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  HelpCircle,
  Trash2,
} from "lucide-react";
import { CODE_STACK_OP_ICONS, SCROLLABLE_STEPS_CLASS } from "@/lib/games/game-theme";
import type { CodeStackUi, GameUiCommon } from "@/lib/i18n/game-ui-messages";
import { formatGameUi } from "@/lib/i18n/game-ui-messages";
import { cn } from "@/lib/utils";

/** Per-operation colors so each step type is easy to scan. */
const STEP_STYLE: Record<
  CodeStackOp,
  { card: string; badge: string; stepNum: string; code: string }
> = {
  push: {
    card: "border-violet-400/60 bg-violet-500/20 dark:bg-violet-500/25",
    badge: "border-violet-600 bg-violet-600 text-white",
    stepNum: "bg-violet-600/25 text-violet-800 dark:text-violet-200",
    code: "text-violet-700 dark:text-violet-300",
  },
  pop: {
    card: "border-violet-600/70 bg-violet-700/15 dark:bg-violet-700/30",
    badge: "border-violet-800 bg-violet-800 text-white",
    stepNum: "bg-violet-800/30 text-violet-900 dark:text-violet-100",
    code: "text-violet-800 dark:text-violet-200",
  },
  enqueue: {
    card: "border-sky-400/60 bg-sky-500/20 dark:bg-sky-500/25",
    badge: "border-sky-600 bg-sky-600 text-white",
    stepNum: "bg-sky-600/25 text-sky-900 dark:text-sky-100",
    code: "text-sky-700 dark:text-sky-300",
  },
  dequeue: {
    card: "border-cyan-500/60 bg-cyan-500/20 dark:bg-cyan-500/25",
    badge: "border-cyan-700 bg-cyan-700 text-white",
    stepNum: "bg-cyan-700/25 text-cyan-900 dark:text-cyan-100",
    code: "text-cyan-800 dark:text-cyan-200",
  },
};

const ADD_BTN_STYLE: Record<CodeStackOp, string> = {
  push: "bg-violet-600/90 hover:bg-violet-600 text-white border-violet-700",
  pop: "bg-violet-800/90 hover:bg-violet-800 text-white border-violet-900",
  enqueue: "bg-sky-600/90 hover:bg-sky-600 text-white border-sky-700",
  dequeue: "bg-cyan-700/90 hover:bg-cyan-700 text-white border-cyan-800",
};

type CodeStackProgramEditorProps = {
  config: CodeStackLevelConfig;
  program: CodeStackProgramStep[];
  onChange: (program: CodeStackProgramStep[]) => void;
  disabled?: boolean;
  ui: CodeStackUi;
  common: Pick<GameUiCommon, "opLimit">;
};

function moveStep(program: CodeStackProgramStep[], id: string, dir: "up" | "down") {
  const idx = program.findIndex((s) => s.id === id);
  if (idx < 0) return program;
  const swap = dir === "up" ? idx - 1 : idx + 1;
  if (swap < 0 || swap >= program.length) return program;
  const next = [...program];
  [next[idx], next[swap]] = [next[swap], next[idx]];
  return next;
}

export function CodeStackProgramEditor({
  config,
  program,
  onChange,
  disabled,
  ui,
  common,
}: CodeStackProgramEditorProps) {
  const allowed = allowedOpsForMode(config.mode);
  const atMax = program.length >= config.maxOps;

  return (
    <div className="flex flex-col gap-4">
      <div className="space-y-1 rounded-lg border bg-muted/30 p-3 text-xs text-muted-foreground">
        <div className="flex items-center gap-1 font-medium text-foreground">
          <HelpCircle className="h-3.5 w-3.5" />
          {ui.howToPlay}
        </div>
        <div>{ui.howToPlayBody}</div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span>{ui.mode}:</span>
          <Badge variant="secondary" className="text-[10px]">
            {config.mode === "both" ? "Stack + Queue" : config.mode}
          </Badge>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {allowed.map((op) => {
          const meta = OP_META[op];
          return (
            <Button
              key={op}
              type="button"
              size="sm"
              variant="secondary"
              disabled={disabled || atMax}
              onClick={() => onChange([...program, createProgramStep(op)])}
              title={meta.hint}
              className={cn("gap-1 border font-mono text-xs", ADD_BTN_STYLE[op])}
            >
              + {meta.label}
            </Button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-3 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-violet-500" />
          {ui.stackLegend}
        </span>
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-sm bg-sky-500" />
          {ui.queueLegend}
        </span>
      </div>

      <div className={SCROLLABLE_STEPS_CLASS} aria-label={ui.program} role="list">
        {program.length === 0 && (
          <div className="text-sm italic text-muted-foreground">{ui.addOpsHint}</div>
        )}
        {program.map((step, idx) => {
          const meta = OP_META[step.op];
          const style = STEP_STYLE[step.op];
          const StepIcon = CODE_STACK_OP_ICONS[step.op];
          return (
            <div
              key={step.id}
              role="listitem"
              className={cn(
                "flex items-start gap-2 rounded-lg border-2 p-2 shadow-sm",
                style.card
              )}
            >
              <GripVertical className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/80" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums",
                      style.stepNum
                    )}
                  >
                    #{idx + 1}
                  </span>
                  <Badge className={cn("gap-1 text-[10px] font-semibold", style.badge)}>
                    <StepIcon className="h-3 w-3" />
                    {meta.label}
                  </Badge>
                  <code
                    className={cn(
                      "truncate font-mono text-[10px] font-medium",
                      style.code
                    )}
                  >
                    {meta.code}
                  </code>
                </div>
                <span className="mt-1 block text-[11px] leading-snug text-foreground/80">
                  {meta.hint}
                </span>
              </div>
              <div className="flex shrink-0 flex-col">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  disabled={disabled || idx === 0}
                  onClick={() => onChange(moveStep(program, step.id, "up"))}
                >
                  <ChevronUp className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  disabled={disabled || idx === program.length - 1}
                  onClick={() => onChange(moveStep(program, step.id, "down"))}
                >
                  <ChevronDown className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-destructive"
                  disabled={disabled}
                  onClick={() => onChange(program.filter((s) => s.id !== step.id))}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          );
        })}
      </div>

      {atMax && (
        <div className="text-xs text-amber-600">
          {formatGameUi(common.opLimit, { n: config.maxOps })}
        </div>
      )}
    </div>
  );
}
