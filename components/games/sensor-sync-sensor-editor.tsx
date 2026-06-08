"use client";

import {
  SENSOR_COLORS,
  createSensor,
  type SensorKind,
  type SensorNode,
} from "@/lib/games/sensor-sync";
import { SENSOR_KIND_STYLE, SCROLLABLE_STEPS_CLASS } from "@/lib/games/game-theme";
import type { GameUiCommon, SensorSyncUi } from "@/lib/i18n/game-ui-messages";
import { formatGameUi } from "@/lib/i18n/game-ui-messages";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronDown, ChevronUp, GripVertical, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

type SensorSyncSensorEditorProps = {
  sensors: SensorNode[];
  onChange: (sensors: SensorNode[]) => void;
  maxSensors: number;
  disabled?: boolean;
  ui: SensorSyncUi;
  common: Pick<GameUiCommon, "sensorLimit" | "reorderHint">;
};

function moveSensor(sensors: SensorNode[], id: string, dir: "up" | "down"): SensorNode[] {
  const idx = sensors.findIndex((s) => s.id === id);
  if (idx < 0) return sensors;
  const swap = dir === "up" ? idx - 1 : idx + 1;
  if (swap < 0 || swap >= sensors.length) return sensors;
  const next = [...sensors];
  [next[idx], next[swap]] = [next[swap], next[idx]];
  return next;
}

const DIR_KEYS = ["north", "east", "south", "west"] as const;

export function SensorSyncSensorEditor({
  sensors,
  onChange,
  maxSensors,
  disabled,
  ui,
  common,
}: SensorSyncSensorEditorProps) {
  const atMax = sensors.length >= maxSensors;
  const dirLabels = [ui.north, ui.east, ui.south, ui.west];

  return (
    <div className="space-y-2">
      {sensors.length === 0 && (
        <p className="text-sm text-muted-foreground">{ui.tapToPlace}</p>
      )}
      <div className={SCROLLABLE_STEPS_CLASS} aria-label={ui.sensors} role="list">
        <ul className="space-y-2">
          {sensors.map((sensor, idx) => {
            const style = SENSOR_KIND_STYLE[sensor.kind];
            const Icon = style.Icon;
            return (
              <li
                key={sensor.id}
                role="listitem"
                className={cn("rounded-lg p-2 text-sm shadow-sm", style.card)}
              >
                <div className="flex items-center gap-1">
                  <GripVertical className="h-4 w-4 shrink-0 text-muted-foreground" />
                  <Badge className={cn("gap-1 text-[10px]", style.chip)}>
                    <Icon className="h-3 w-3" />
                    {ui.kinds[sensor.kind]}
                  </Badge>
                  <span className="flex-1 truncate font-medium text-xs">
                    ({sensor.x},{sensor.y}) · #{idx + 1}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={disabled || idx === 0}
                    onClick={() => onChange(moveSensor(sensors, sensor.id, "up"))}
                  >
                    <ChevronUp className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    disabled={disabled || idx === sensors.length - 1}
                    onClick={() => onChange(moveSensor(sensors, sensor.id, "down"))}
                  >
                    <ChevronDown className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-destructive"
                    disabled={disabled}
                    onClick={() => onChange(sensors.filter((s) => s.id !== sensor.id))}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <select
                    className="h-8 rounded border bg-background px-2 text-xs"
                    value={sensor.kind}
                    disabled={disabled}
                    onChange={(e) => {
                      const kind = e.target.value as SensorKind;
                      onChange(
                        sensors.map((s) =>
                          s.id === sensor.id
                            ? createSensor(s.x, s.y, {
                                ...s,
                                kind,
                                matchColor: kind === "if_color" ? "blue" : undefined,
                                matchDistanceMax: kind === "if_distance" ? 2 : undefined,
                              })
                            : s
                        )
                      );
                    }}
                  >
                    <option value="if_color">{ui.kinds.if_color}</option>
                    <option value="if_distance">{ui.kinds.if_distance}</option>
                  </select>
                  <select
                    className="h-8 rounded border bg-background px-2 text-xs"
                    value={sensor.outputDir}
                    disabled={disabled}
                    onChange={(e) =>
                      onChange(
                        sensors.map((s) =>
                          s.id === sensor.id
                            ? { ...s, outputDir: Number(e.target.value) as 0 | 1 | 2 | 3 }
                            : s
                        )
                      )
                    }
                  >
                    {dirLabels.map((label, i) => (
                      <option key={DIR_KEYS[i]} value={i}>
                        → {label}
                      </option>
                    ))}
                  </select>
                  {sensor.kind === "if_color" ? (
                    <select
                      className="h-8 rounded border bg-background px-2 text-xs sm:col-span-2"
                      value={sensor.matchColor ?? "blue"}
                      disabled={disabled}
                      onChange={(e) =>
                        onChange(
                          sensors.map((s) =>
                            s.id === sensor.id ? { ...s, matchColor: e.target.value } : s
                          )
                        )
                      }
                    >
                      {SENSOR_COLORS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <select
                      className="h-8 rounded border bg-background px-2 text-xs sm:col-span-2"
                      value={sensor.matchDistanceMax ?? 2}
                      disabled={disabled}
                      onChange={(e) =>
                        onChange(
                          sensors.map((s) =>
                            s.id === sensor.id
                              ? { ...s, matchDistanceMax: Number(e.target.value) }
                              : s
                          )
                        )
                      }
                    >
                      {[1, 2, 3, 4, 5, 6].map((n) => (
                        <option key={n} value={n}>
                          ≤ {n}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      {atMax && (
        <p className="text-xs text-amber-600">
          {formatGameUi(common.sensorLimit, { n: maxSensors })}
        </p>
      )}
      <p className="text-xs text-muted-foreground">{common.reorderHint}</p>
    </div>
  );
}
