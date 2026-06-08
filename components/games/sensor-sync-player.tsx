"use client";

import { useCallback, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { completeSensorSyncSession } from "@/app/actions/games";
import type { SensorSyncLevelView } from "@/app/actions/games";
import { SensorSyncGrid } from "@/components/games/sensor-sync-grid";
import { SensorSyncSensorEditor } from "@/components/games/sensor-sync-sensor-editor";
import {
  countSensors,
  createSensor,
  runSensorSync,
  sensorMatchesCell,
  type SensorNode,
} from "@/lib/games/sensor-sync";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { themeFromIconKey } from "@/lib/games/game-theme";
import { formatGameUi, type GameUiMessages } from "@/lib/i18n/game-ui-messages";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type SensorSyncPlayerProps = {
  sessionId: string;
  level: SensorSyncLevelView;
  ui: GameUiMessages;
  isRtl?: boolean;
};

type Phase = "build" | "running" | "results";

export function SensorSyncPlayer({ sessionId, level, ui, isRtl }: SensorSyncPlayerProps) {
  const theme = themeFromIconKey("sensor");
  const GameIcon = theme.Icon;
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [phase, setPhase] = useState<Phase>("build");
  const [sensors, setSensors] = useState<SensorNode[]>([]);
  const [robotPos, setRobotPos] = useState<[number, number]>(level.config.start);
  const [robotDir, setRobotDir] = useState(level.config.startDir);
  const [simRunAttempts, setSimRunAttempts] = useState(0);
  const [lastRunOk, setLastRunOk] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<{
    score: number;
    accuracyPct: number;
    xpEarned: number;
    totalXp: number;
    level: number;
    leveledUp: boolean;
    misconfigPct: number;
    routingEfficiencyPct: number;
    sensorsPlaced: number;
  } | null>(null);
  const startedAt = useRef(Date.now());

  const sensorCount = useMemo(() => countSensors(sensors), [sensors]);

  const handleCellClick = useCallback(
    (x: number, y: number) => {
      if (phase !== "build") return;
      if (sensorCount >= level.config.maxSensors) return;
      const obs = new Set(level.config.obstacles.map(([a, b]) => `${a},${b}`));
      if (obs.has(`${x},${y}`)) return;
      const cellColor = level.config.cellColors[`${x},${y}`];
      const cellDist = level.config.cellDistances[`${x},${y}`];
      setSensors((prev) => [
        ...prev,
        createSensor(x, y, {
          kind: cellDist != null && !cellColor ? "if_distance" : "if_color",
          matchColor: cellColor ?? "yellow",
          matchDistanceMax: cellDist != null ? Math.min(cellDist + 1, 6) : 3,
          outputDir: 1,
        }),
      ]);
    },
    [phase, sensorCount, level.config]
  );

  const runSimulation = useCallback(async () => {
    setSimRunAttempts((n) => n + 1);
    setPhase("running");
    setError(null);
    const run = runSensorSync(level.config, sensors);
    setLastRunOk(run.success);

    let x = level.config.start[0];
    let y = level.config.start[1];
    let dir = level.config.startDir;
    setRobotPos([x, y]);
    setRobotDir(dir);

    const delay = (ms: number) => new Promise((r) => setTimeout(r, ms));
    const obs = new Set(level.config.obstacles.map(([a, b]) => `${a},${b}`));
    const sensorsByCell = new Map<string, SensorNode[]>();
    for (const s of sensors) {
      const k = `${s.x},${s.y}`;
      const list = sensorsByCell.get(k) ?? [];
      list.push(s);
      sensorsByCell.set(k, list);
    }

    const bayAt = (px: number, py: number) =>
      level.config.cargoBays.find((b) => b.pos[0] === px && b.pos[1] === py);

    const DIR_DELTA: Record<number, [number, number]> = {
      0: [0, -1],
      1: [1, 0],
      2: [0, 1],
      3: [-1, 0],
    };

    for (let step = 0; step < level.config.maxSteps; step++) {
      const bay = bayAt(x, y);
      if (bay) break;

      const atKey = `${x},${y}`;
      const cellSensors = sensorsByCell.get(atKey) ?? [];
      for (const sensor of cellSensors) {
        if (sensorMatchesCell(level.config, sensor, x, y)) {
          dir = sensor.outputDir;
          break;
        }
      }

      await delay(320);
      const [dx, dy] = DIR_DELTA[dir];
      const nx = x + dx;
      const ny = y + dy;
      if (
        nx < 0 ||
        ny < 0 ||
        nx >= level.config.gridWidth ||
        ny >= level.config.gridHeight ||
        obs.has(`${nx},${ny}`)
      ) {
        break;
      }
      x = nx;
      y = ny;
      setRobotPos([x, y]);
      setRobotDir(dir);
      if (bayAt(x, y)) break;
    }

    await delay(400);
    setPhase("build");
    if (!run.success) {
      setError(
        run.reachedWrongBay
          ? "Wrong cargo bay — fix sensor logic and run again."
          : "Robot did not reach the target bay. Adjust sensors and run again."
      );
    }
  }, [level.config, sensors]);

  const submitSolution = () => {
    setError(null);
    startTransition(async () => {
      const res = await completeSensorSyncSession({
        sessionId,
        sensors,
        simRunAttempts: Math.max(1, simRunAttempts),
        durationMs: Date.now() - startedAt.current,
      });
      if (!res.success) {
        setError(res.error);
        return;
      }
      setResults({
        score: res.data.score,
        accuracyPct: res.data.accuracyPct,
        xpEarned: res.data.xpEarned,
        totalXp: res.data.totalXp,
        level: res.data.level,
        leveledUp: res.data.leveledUp,
        misconfigPct: res.data.misconfigPct,
        routingEfficiencyPct: res.data.routingEfficiencyPct,
        sensorsPlaced: res.data.sensorsPlaced,
      });
      setPhase("results");
    });
  };

  if (phase === "results" && results) {
    const passed = results.accuracyPct >= 60;
    return (
      <div className="mx-auto max-w-2xl space-y-6 text-center">
        {passed ? (
          <CheckCircle2 className="mx-auto h-16 w-16 text-emerald-500" />
        ) : (
          <XCircle className="mx-auto h-16 w-16 text-destructive" />
        )}
        <h2 className="text-2xl font-bold">
          {passed ? ui.sensorSync.complete : ui.sensorSync.keepTrying}
        </h2>
        <p className="text-muted-foreground">
          {results.score}/100 · {results.routingEfficiencyPct}% routing ·{" "}
          {results.misconfigPct}% misconfiguration · {results.sensorsPlaced} sensors
        </p>
        <p className="text-sm text-primary">+{results.xpEarned} XP</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button asChild>
            <Link href="/dashboard/games/sensor-sync">{ui.sensorSync.levelMap}</Link>
          </Button>
          <Button variant="outline" onClick={() => router.refresh()}>
            Play again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6" dir={isRtl ? "rtl" : undefined}>
      <div className="flex items-center justify-between gap-4">
        <Button variant="ghost" size="sm" className="gap-2" asChild>
          <Link href="/dashboard/games/sensor-sync">
            <ArrowLeft className={cn("h-4 w-4", isRtl && "rotate-180")} />
            {ui.sensorSync.title}
          </Link>
        </Button>
        <Badge variant="outline">
          {sensorCount}/{level.config.maxSensors} sensors · target{" "}
          <span className="capitalize">{level.config.targetBayColor}</span> bay
        </Badge>
      </div>

      <div>
        <h1 className="flex items-center gap-2 text-xl font-bold">
          <GameIcon className="h-5 w-5 text-amber-600" />
          {level.title}
        </h1>
        <p className="text-sm text-muted-foreground">{level.description}</p>
      </div>

      {error && (
        <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base">{ui.sensorSync.map}</CardTitle>
            <CardDescription>{ui.sensorSync.mapDesc}</CardDescription>
          </CardHeader>
          <CardContent>
            <SensorSyncGrid
              config={level.config}
              sensors={sensors}
              robotPos={robotPos}
              robotDir={robotDir}
              onCellClick={handleCellClick}
              disabled={phase === "running"}
            />
            {lastRunOk === true && (
              <p className="mt-3 text-sm font-medium text-emerald-600">
                {ui.sensorSync.routeOk}
              </p>
            )}
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">{ui.sensorSync.sensors}</CardTitle>
              <CardDescription>{ui.sensorSync.sensorsDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              <SensorSyncSensorEditor
                sensors={sensors}
                onChange={setSensors}
                maxSensors={level.config.maxSensors}
                disabled={phase === "running"}
                ui={ui.sensorSync}
                common={ui.common}
              />
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2">
            <Button
              className="gap-2 flex-1"
              disabled={sensors.length === 0 || phase === "running" || pending}
              onClick={() => void runSimulation()}
            >
              {phase === "running" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Play className="h-4 w-4" />
              )}
              {ui.sensorSync.runRoute}
            </Button>
            <Button
              variant="outline"
              size="icon"
              disabled={phase === "running"}
              onClick={() => {
                setSensors([]);
                setRobotPos(level.config.start);
                setRobotDir(level.config.startDir);
                setLastRunOk(null);
              }}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              className="gap-2 flex-1"
              disabled={!lastRunOk || pending || phase === "running"}
              onClick={submitSolution}
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : ui.common.submit}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
