"use client";

import type { SensorNode, SensorSyncLevelConfig } from "@/lib/games/sensor-sync";
import { cn } from "@/lib/utils";
import { Bot, Package, Radio, Square } from "lucide-react";

const COLOR_CLASS: Record<string, string> = {
  red: "bg-red-500/25 border-red-500/50 text-red-700 dark:text-red-300",
  blue: "bg-blue-500/25 border-blue-500/50 text-blue-700 dark:text-blue-300",
  green: "bg-emerald-500/25 border-emerald-500/50 text-emerald-700 dark:text-emerald-300",
  yellow: "bg-amber-500/25 border-amber-500/50 text-amber-800 dark:text-amber-200",
};

const DIR_ROTATE = ["-rotate-90", "", "rotate-90", "rotate-180"];

type SensorSyncGridProps = {
  config: SensorSyncLevelConfig;
  sensors?: SensorNode[];
  robotPos?: [number, number];
  robotDir?: number;
  selectedCell?: [number, number] | null;
  onCellClick?: (x: number, y: number) => void;
  disabled?: boolean;
  className?: string;
};

export function SensorSyncGrid({
  config,
  sensors = [],
  robotPos,
  robotDir = config.startDir,
  selectedCell,
  onCellClick,
  disabled,
  className,
}: SensorSyncGridProps) {
  const obs = new Set(config.obstacles.map(([x, y]) => `${x},${y}`));
  const [rx, ry] = robotPos ?? config.start;
  const sensorAt = new Map<string, SensorNode[]>();
  for (const s of sensors) {
    const k = `${s.x},${s.y}`;
    const list = sensorAt.get(k) ?? [];
    list.push(s);
    sensorAt.set(k, list);
  }

  const cells: React.ReactNode[] = [];
  for (let y = 0; y < config.gridHeight; y++) {
    for (let x = 0; x < config.gridWidth; x++) {
      const key = `${x},${y}`;
      const isObs = obs.has(key);
      const bay = config.cargoBays.find((b) => b.pos[0] === x && b.pos[1] === y);
      const isTargetBay =
        bay &&
        bay.color.toLowerCase() === config.targetBayColor.toLowerCase();
      const isRobot = x === rx && y === ry;
      const cellColor = config.cellColors[key];
      const dist = config.cellDistances[key];
      const cellSensors = sensorAt.get(key) ?? [];
      const isSelected =
        selectedCell && selectedCell[0] === x && selectedCell[1] === y;
      const clickable = !disabled && !isObs && onCellClick;

      cells.push(
        <button
          key={key}
          type="button"
          disabled={!clickable}
          onClick={() => onCellClick?.(x, y)}
          className={cn(
            "relative flex aspect-square flex-col items-center justify-center gap-0.5 rounded-md border p-0.5 text-[10px] transition-colors",
            isObs && "cursor-default border-stone-600 bg-stone-700",
            !isObs && "border-border bg-muted/30",
            cellColor && COLOR_CLASS[cellColor],
            isTargetBay && !isObs && "ring-2 ring-primary/60",
            isSelected && "ring-2 ring-primary",
            clickable && "hover:border-primary/50 hover:bg-primary/5 cursor-pointer"
          )}
        >
          {isObs && <Square className="h-4 w-4 text-stone-400" />}
          {bay && !isRobot && (
            <Package
              className={cn(
                "h-4 w-4",
                COLOR_CLASS[bay.color]?.split(" ").find((c) => c.startsWith("text-")) ??
                  "text-muted-foreground"
              )}
            />
          )}
          {!isObs && cellColor && (
            <span className="font-medium capitalize leading-none">{cellColor}</span>
          )}
          {!isObs && dist != null && (
            <span className="text-[9px] text-muted-foreground leading-none">d≤{dist}</span>
          )}
          {cellSensors.length > 0 && (
            <Radio className="h-3 w-3 text-primary absolute top-0.5 right-0.5" />
          )}
          {isRobot && (
            <Bot
              className={cn(
                "h-5 w-5 text-primary",
                DIR_ROTATE[robotDir] ?? ""
              )}
            />
          )}
        </button>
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
