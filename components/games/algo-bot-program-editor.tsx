"use client";

import { useCallback, useState } from "react";
import {
  countBlocks,
  createBlock,
  moveBlockInProgram,
  removeBlockFromProgram,
  reorderBlocksInProgram,
  updateBlockInProgram,
  type AlgoBlockKind,
  type AlgoProgramBlock,
} from "@/lib/games/algo-bot";
import { ALGO_BLOCK_STYLE, SCROLLABLE_STEPS_CLASS } from "@/lib/games/game-theme";
import type { AlgoBotUi, GameUiCommon } from "@/lib/i18n/game-ui-messages";
import { formatGameUi } from "@/lib/i18n/game-ui-messages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ChevronDown,
  ChevronUp,
  GripVertical,
  Plus,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NESTABLE_KINDS: AlgoBlockKind[] = [
  "forward",
  "turn_left",
  "turn_right",
];

type AlgoBotProgramEditorProps = {
  program: AlgoProgramBlock[];
  onChange: (program: AlgoProgramBlock[]) => void;
  maxBlocks: number;
  disabled?: boolean;
  ui: AlgoBotUi;
  common: Pick<GameUiCommon, "noStepsYet" | "blockLimit" | "reorderHint">;
};

function AddStepButtons({
  onAdd,
  disabled,
  atMax,
  ui,
}: {
  onAdd: (kind: AlgoBlockKind) => void;
  disabled?: boolean;
  atMax: boolean;
  ui: AlgoBotUi;
}) {
  return (
    <div className="flex flex-wrap gap-1">
      {NESTABLE_KINDS.map((kind) => {
        const style = ALGO_BLOCK_STYLE[kind];
        const Icon = style.Icon;
        return (
          <Button
            key={kind}
            type="button"
            size="sm"
            disabled={disabled || atMax}
            onClick={() => onAdd(kind)}
            className={cn("h-7 gap-1 border text-xs text-white", style.chip)}
          >
            <Plus className="h-3 w-3" />
            <Icon className="h-3 w-3" />
            {ui.blocks[kind] ?? kind}
          </Button>
        );
      })}
    </div>
  );
};

type BlockListProps = {
  blocks: AlgoProgramBlock[];
  fullProgram: AlgoProgramBlock[];
  onProgramChange: (program: AlgoProgramBlock[]) => void;
  maxBlocks: number;
  disabled?: boolean;
  ui: AlgoBotUi;
  common: Pick<GameUiCommon, "noStepsYet">;
};

function BlockList({
  blocks,
  fullProgram,
  onProgramChange,
  maxBlocks,
  disabled,
  ui,
  common,
}: BlockListProps) {
  const total = countBlocks(fullProgram);
  const atMax = total >= maxBlocks;
  const [dragId, setDragId] = useState<string | null>(null);

  const updateBlock = useCallback(
    (blockId: string, updater: (b: AlgoProgramBlock) => AlgoProgramBlock) => {
      onProgramChange(updateBlockInProgram(fullProgram, blockId, updater));
    },
    [fullProgram, onProgramChange]
  );

  const removeBlock = useCallback(
    (blockId: string) => {
      onProgramChange(removeBlockFromProgram(fullProgram, blockId));
    },
    [fullProgram, onProgramChange]
  );

  const moveBlock = useCallback(
    (blockId: string, direction: "up" | "down") => {
      onProgramChange(moveBlockInProgram(fullProgram, blockId, direction));
    },
    [fullProgram, onProgramChange]
  );

  const handleDrop = useCallback(
    (overId: string) => {
      if (!dragId || dragId === overId) return;
      onProgramChange(reorderBlocksInProgram(fullProgram, dragId, overId));
      setDragId(null);
    },
    [dragId, fullProgram, onProgramChange]
  );

  if (blocks.length === 0) {
    return (
      <div className="py-2 text-xs italic text-muted-foreground">{common.noStepsYet}</div>
    );
  }

  return (
    <ul className="space-y-2">
      {blocks.map((block, idx) => {
        const style = ALGO_BLOCK_STYLE[block.kind];
        const Icon = style.Icon;
        return (
          <li
            key={block.id}
            draggable={!disabled}
            onDragStart={() => setDragId(block.id)}
            onDragEnd={() => setDragId(null)}
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
            }}
            onDrop={(e) => {
              e.preventDefault();
              handleDrop(block.id);
            }}
            className={cn(
              "rounded-lg p-2 text-sm shadow-sm",
              style.card,
              dragId === block.id && "opacity-50 ring-2 ring-primary/40"
            )}
          >
            <div className="flex items-center gap-1">
              <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-muted-foreground active:cursor-grabbing" />
              <Badge className={cn("gap-1 text-[10px]", style.chip)}>
                <Icon className="h-3 w-3" />
                {ui.blocks[block.kind] ?? block.kind}
              </Badge>
              <span className="min-w-0 flex-1 truncate text-[10px] text-muted-foreground">
                #{idx + 1}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                disabled={disabled || idx === 0}
                onClick={() => moveBlock(block.id, "up")}
              >
                <ChevronUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0"
                disabled={disabled || idx === blocks.length - 1}
                onClick={() => moveBlock(block.id, "down")}
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 text-destructive"
                disabled={disabled}
                onClick={() => removeBlock(block.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>

            {block.kind === "repeat" && (
              <div className="mt-2 space-y-2 border-l-2 border-violet-500/60 pl-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-violet-700 dark:text-violet-300">
                    {ui.repeat}
                  </span>
                  <select
                    className="h-8 rounded border bg-background px-2 text-xs"
                    value={block.times ?? 2}
                    disabled={disabled}
                    onChange={(e) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        times: Number(e.target.value),
                      }))
                    }
                  >
                    {[2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}×
                      </option>
                    ))}
                  </select>
                </div>
                <p className="text-xs font-medium text-muted-foreground">{ui.insideLoop}</p>
                <BlockList
                  blocks={block.body ?? []}
                  fullProgram={fullProgram}
                  onProgramChange={onProgramChange}
                  maxBlocks={maxBlocks}
                  disabled={disabled}
                  ui={ui}
                  common={common}
                />
                <AddStepButtons
                  disabled={disabled}
                  atMax={atMax}
                  ui={ui}
                  onAdd={(kind) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      body: [...(b.body ?? []), createBlock(kind)],
                    }))
                  }
                />
              </div>
            )}

            {block.kind === "if_else" && (
              <div className="mt-2 space-y-3">
                <select
                  className="h-8 w-full rounded border bg-background px-2 text-xs"
                  value={block.condition ?? "front_clear"}
                  disabled={disabled}
                  onChange={(e) =>
                    updateBlock(block.id, (b) => ({
                      ...b,
                      condition: e.target.value as "front_clear" | "front_blocked",
                    }))
                  }
                >
                  <option value="front_clear">{ui.ifClear}</option>
                  <option value="front_blocked">{ui.ifBlocked}</option>
                </select>

                <div className="space-y-2 border-l-2 border-emerald-500/60 pl-3">
                  <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                    {ui.then}
                  </p>
                  <BlockList
                    blocks={block.thenBranch ?? []}
                    fullProgram={fullProgram}
                    onProgramChange={onProgramChange}
                    maxBlocks={maxBlocks}
                    disabled={disabled}
                    ui={ui}
                    common={common}
                  />
                  <AddStepButtons
                    disabled={disabled}
                    atMax={atMax}
                    ui={ui}
                    onAdd={(kind) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        thenBranch: [...(b.thenBranch ?? []), createBlock(kind)],
                      }))
                    }
                  />
                </div>

                <div className="space-y-2 border-l-2 border-amber-500/60 pl-3">
                  <p className="text-xs font-semibold text-amber-700 dark:text-amber-400">
                    {ui.else}
                  </p>
                  <BlockList
                    blocks={block.elseBranch ?? []}
                    fullProgram={fullProgram}
                    onProgramChange={onProgramChange}
                    maxBlocks={maxBlocks}
                    disabled={disabled}
                    ui={ui}
                    common={common}
                  />
                  <AddStepButtons
                    disabled={disabled}
                    atMax={atMax}
                    ui={ui}
                    onAdd={(kind) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        elseBranch: [...(b.elseBranch ?? []), createBlock(kind)],
                      }))
                    }
                  />
                </div>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function AlgoBotProgramEditor({
  program,
  onChange,
  maxBlocks,
  disabled,
  ui,
  common,
}: AlgoBotProgramEditorProps) {
  const atMax = countBlocks(program) >= maxBlocks;

  return (
    <div className="space-y-3">
      {program.length === 0 && (
        <p className="text-sm text-muted-foreground">{ui.addBlocks}</p>
      )}
      <div className={SCROLLABLE_STEPS_CLASS} aria-label={ui.program}>
        <BlockList
          blocks={program}
          fullProgram={program}
          onProgramChange={onChange}
          maxBlocks={maxBlocks}
          disabled={disabled}
          ui={ui}
          common={common}
        />
      </div>
      {program.length > 0 && (
        <p className="text-xs text-muted-foreground">{common.reorderHint}</p>
      )}
      {atMax && (
        <p className="text-xs text-amber-600">
          {formatGameUi(common.blockLimit, { n: maxBlocks })}
        </p>
      )}
    </div>
  );
}
