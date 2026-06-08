"use client";

import type { QuizQuestion } from "@/lib/quiz/types";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";

type QuizQuestionCardProps = {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  selectedIndex: number | null;
  disabled?: boolean;
  showResult?: boolean;
  onSelect: (index: number) => void;
  stats?: number[]; // optional answer counts from other participants
};

export function QuizQuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedIndex,
  disabled,
  showResult,
  onSelect,
  stats,
}: QuizQuestionCardProps) {
  const totalVotes = stats ? stats.reduce((sum, count) => sum + count, 0) : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary/80">
          Question {questionNumber} of {totalQuestions}
        </p>
        {stats && totalVotes > 0 && (
          <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
            {totalVotes} responses
          </span>
        )}
      </div>

      <h3 className="text-xl font-bold leading-snug text-foreground md:text-2xl tracking-tight">
        {question.text}
      </h3>

      <div className="grid gap-3">
        {question.options.map((opt, idx) => {
          const isSelected = selectedIndex === idx;
          const isCorrect = showResult && idx === question.correctIndex;
          const isWrong = showResult && isSelected && idx !== question.correctIndex;

          // Compute statistics percentage
          const voteCount = stats?.[idx] ?? 0;
          const pct = totalVotes > 0 ? Math.round((voteCount / totalVotes) * 100) : 0;

          return (
            <button
              key={idx}
              type="button"
              disabled={disabled || showResult}
              onClick={() => onSelect(idx)}
              className={cn(
                "group relative flex items-center gap-4 overflow-hidden rounded-2xl border px-5 py-4 text-left text-sm font-medium transition-all duration-300",
                isSelected && !showResult && "border-primary bg-primary/5 shadow-md shadow-primary/5 ring-1 ring-primary/20",
                isCorrect && "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 ring-1 ring-emerald-500/20",
                isWrong && "border-destructive/30 bg-destructive/10 text-destructive ring-1 ring-destructive/20",
                !isSelected && !showResult && "border-border/60 hover:scale-[1.01] hover:-translate-y-[0.5px] hover:border-primary/40 hover:bg-accent/30 hover:shadow-sm"
              )}
            >
              {/* Animated answer distribution progress bar in background */}
              {stats && totalVotes > 0 && (
                <div
                  className={cn(
                    "absolute inset-y-0 left-0 transition-all duration-500 ease-out",
                    isCorrect ? "bg-emerald-500/5" : isWrong ? "bg-destructive/5" : isSelected ? "bg-primary/10" : "bg-muted/40"
                  )}
                  style={{ width: `${pct}%` }}
                />
              )}

              {/* Option Letter Indicator */}
              <span
                className={cn(
                  "relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold transition-colors duration-200",
                  isSelected && !showResult && "bg-primary text-primary-foreground",
                  isCorrect && "bg-emerald-500 text-white",
                  isWrong && "bg-destructive text-white",
                  !isSelected && !showResult && "bg-secondary text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                )}
              >
                {String.fromCharCode(65 + idx)}
              </span>

              {/* Option Text */}
              <span className="relative z-10 flex-1 leading-relaxed text-foreground/90 font-medium">
                {opt}
              </span>

              {/* Stats Percentage Display */}
              {stats && totalVotes > 0 && (
                <span className="relative z-10 text-xs font-semibold text-muted-foreground/80 ml-2">
                  {pct}% ({voteCount})
                </span>
              )}

              {/* Feedback Icons */}
              {showResult && isCorrect && (
                <CheckCircle2 className="relative z-10 h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              )}
              {showResult && isWrong && (
                <XCircle className="relative z-10 h-5 w-5 text-destructive shrink-0" />
              )}
            </button>
          );
        })}
      </div>

      {showResult && question.explanation && (
        <div className="relative overflow-hidden rounded-2xl border border-border/40 bg-muted/30 p-4 transition-all duration-300">
          <div className="flex gap-3">
            <HelpCircle className="h-5 w-5 text-primary/80 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="text-xs font-bold uppercase tracking-wider text-primary/80">Explanation</p>
              <p className="text-sm leading-relaxed text-muted-foreground/90">
                {question.explanation}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
