"use client";

import type { AlgoLevelConfig } from "@/lib/games/algo-bot";
import { cn } from "@/lib/utils";
import { Bot, Flag, Square } from "lucide-react";

type AlgoBotGridProps = {
  config: AlgoLevelConfig;
  robotPos?: [number, number];
  robotDir?: number;
  className?: string;
};

const DIR_ROTATE = ["-rotate-90", "", "rotate-90", "rotate-180"];

export function AlgoBotGrid({
  config,
  robotPos,
  robotDir = config.startDir,
  className,
}: AlgoBotGridProps) {
  const obs = new Set(config.obstacles.map(([x, y]) => `${x},${y}`));
  const [rx, ry] = robotPos ?? config.start;

  const cells: React.ReactNode[] = [];
  for (let y = 0; y < config.gridHeight; y++) {
    for (let x = 0; x < config.gridWidth; x++) {
      const key = `${x},${y}`;
      const isObs = obs.has(key);
      const isGoal = x === config.goal[0] && y === config.goal[1];
      const isRobot = x === rx && y === ry;

      cells.push(
        <div
          key={key}
          className={cn(
            "relative flex aspect-square items-center justify-center rounded-md border text-xs",
            isObs && "border-stone-600 bg-stone-700",
            !isObs && !isGoal && "border-border bg-muted/40",
            isGoal && "border-emerald-500/60 bg-emerald-500/15"
          )}
        >
          {isObs && <Square className="h-4 w-4 text-stone-400" />}
          {isGoal && !isRobot && <Flag className="h-4 w-4 text-emerald-600" />}
          {isRobot && (
            <Bot
              className={cn(
                "h-5 w-5 text-primary transition-transform",
                DIR_ROTATE[robotDir] ?? ""
              )}
            />
          )}
        </div>
      );
    }
  }

  return (
    <div
      className={cn("grid gap-1", className)}
      style={{
        gridTemplateColumns: `repeat(${config.gridWidth}, minmax(0, 1fr))`,
      }}
    >
      {cells}
    </div>
  );
}
