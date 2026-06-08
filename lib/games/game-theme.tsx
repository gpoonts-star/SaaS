import type { AlgoBlockKind } from "@/lib/games/algo-bot";
import type { CodeStackOp } from "@/lib/games/code-stack";
import type { SensorKind } from "@/lib/games/sensor-sync";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Bot,
  Brain,
  Box,
  Cpu,
  GitBranch,
  Grid3x3,
  Layers,
  Package,
  Radio,
  RefreshCw,
  Repeat,
  RotateCw,
  type LucideIcon,
} from "lucide-react";

/** Solid accent tiles — no gradients. */
export type GameIconKey = "stroop" | "spatial" | "algo" | "sensor" | "stack" | "default";

export type GameTheme = {
  iconKey: GameIconKey;
  Icon: LucideIcon;
  iconBox: string;
  levelBadge: string;
  levelBadgeDone: string;
  levelBadgeOpen: string;
};

export const GAME_THEMES: Record<GameIconKey, GameTheme> = {
  stroop: {
    iconKey: "stroop",
    Icon: Brain,
    iconBox: "bg-rose-600 text-white shadow-sm",
    levelBadge: "bg-muted text-muted-foreground",
    levelBadgeDone: "bg-rose-600 text-white",
    levelBadgeOpen: "border-2 border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-300",
  },
  spatial: {
    iconKey: "spatial",
    Icon: Grid3x3,
    iconBox: "bg-indigo-600 text-white shadow-sm",
    levelBadge: "bg-muted text-muted-foreground",
    levelBadgeDone: "bg-indigo-600 text-white",
    levelBadgeOpen: "border-2 border-indigo-500 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300",
  },
  algo: {
    iconKey: "algo",
    Icon: Bot,
    iconBox: "bg-emerald-600 text-white shadow-sm",
    levelBadge: "bg-muted text-muted-foreground",
    levelBadgeDone: "bg-emerald-600 text-white",
    levelBadgeOpen:
      "border-2 border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
  },
  sensor: {
    iconKey: "sensor",
    Icon: Radio,
    iconBox: "bg-amber-600 text-white shadow-sm",
    levelBadge: "bg-muted text-muted-foreground",
    levelBadgeDone: "bg-amber-600 text-white",
    levelBadgeOpen: "border-2 border-amber-500 bg-amber-500/15 text-amber-800 dark:text-amber-200",
  },
  stack: {
    iconKey: "stack",
    Icon: Layers,
    iconBox: "bg-violet-600 text-white shadow-sm",
    levelBadge: "bg-muted text-muted-foreground",
    levelBadgeDone: "bg-violet-600 text-white",
    levelBadgeOpen: "border-2 border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300",
  },
  default: {
    iconKey: "default",
    Icon: Cpu,
    iconBox: "bg-primary text-primary-foreground shadow-sm",
    levelBadge: "bg-muted text-muted-foreground",
    levelBadgeDone: "bg-primary text-primary-foreground",
    levelBadgeOpen: "border-2 border-primary bg-primary/10 text-primary",
  },
};

export function themeFromIconKey(iconKey: string | null | undefined): GameTheme {
  if (iconKey && iconKey in GAME_THEMES) {
    return GAME_THEMES[iconKey as GameIconKey];
  }
  return GAME_THEMES.default;
}

export const SCROLLABLE_STEPS_CLASS =
  "h-[min(360px,45vh)] space-y-2 overflow-y-auto overflow-x-hidden overscroll-y-contain rounded-md border border-border/60 bg-muted/20 p-2 [scrollbar-gutter:stable]";

export const ALGO_BLOCK_STYLE: Record<
  AlgoBlockKind,
  { card: string; chip: string; Icon: LucideIcon }
> = {
  forward: {
    card: "border-2 border-sky-500/50 bg-sky-500/15 dark:bg-sky-500/20",
    chip: "bg-sky-600 text-white",
    Icon: ArrowUp,
  },
  turn_left: {
    card: "border-2 border-indigo-500/50 bg-indigo-500/15 dark:bg-indigo-500/20",
    chip: "bg-indigo-600 text-white",
    Icon: RotateCw,
  },
  turn_right: {
    card: "border-2 border-cyan-600/50 bg-cyan-600/15 dark:bg-cyan-600/20",
    chip: "bg-cyan-700 text-white",
    Icon: RefreshCw,
  },
  repeat: {
    card: "border-2 border-violet-500/50 bg-violet-500/15 dark:bg-violet-500/20",
    chip: "bg-violet-600 text-white",
    Icon: Repeat,
  },
  if_else: {
    card: "border-2 border-emerald-600/50 bg-emerald-600/10 dark:bg-emerald-600/20",
    chip: "bg-emerald-700 text-white",
    Icon: GitBranch,
  },
};

export const SENSOR_KIND_STYLE: Record<
  SensorKind,
  { card: string; chip: string; Icon: LucideIcon }
> = {
  if_color: {
    card: "border-2 border-rose-500/50 bg-rose-500/15 dark:bg-rose-500/20",
    chip: "bg-rose-600 text-white",
    Icon: Box,
  },
  if_distance: {
    card: "border-2 border-sky-500/50 bg-sky-500/15 dark:bg-sky-500/20",
    chip: "bg-sky-600 text-white",
    Icon: Radio,
  },
};

export const CODE_STACK_OP_ICONS: Record<CodeStackOp, LucideIcon> = {
  push: ArrowDown,
  pop: ArrowUp,
  enqueue: ArrowRight,
  dequeue: Package,
};
