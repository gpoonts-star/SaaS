"use client";

import { maskToCells } from "@/lib/games/spatial-rotation";
import { cn } from "@/lib/utils";

type SpatialGridProps = {
  mask: number;
  size: number;
  className?: string;
  cellClassName?: string;
  filledClassName?: string;
};

export function SpatialGrid({
  mask,
  size,
  className,
  cellClassName,
  filledClassName = "bg-indigo-600 shadow-sm",
}: SpatialGridProps) {
  const cells = maskToCells(mask, size);

  return (
    <div
      className={cn("inline-grid gap-1", className)}
      style={{
        gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`,
      }}
    >
      {cells.map((filled, i) => (
        <div
          key={i}
          className={cn(
            "aspect-square w-8 rounded-sm border border-border/60 sm:w-10",
            filled ? filledClassName : "bg-muted/40",
            cellClassName
          )}
        />
      ))}
    </div>
  );
}
