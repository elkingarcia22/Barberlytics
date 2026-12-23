import { router } from "expo-router";
import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { IconTile, type IconTileProps } from "~/vaho/data-display/IconTile";
import { useOnline } from "~/vaho/device/network";
import { EmptyState } from "~/vaho/feedback/EmptyState";
import { Progress } from "~/vaho/feedback/Progress";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { processState, useShellProcesses, type ShellProcess, type ShellProcessState } from "./processStore";

/**
 * ProcessCenter (ola I): lo que sigue trabajando aunque se cambie de pantalla. `ProcessCenterButton` va en
 * la cabecera, con un punto mientras algo corre, y abre la hoja `/procesos` con `ProcessList`.
 */
export function ProcessCenterButton() {
  const running = useShellProcesses().filter((process) => processState(process) === "running").length;
  return (
    <Button variant="ghost" size="icon" aria-label={running > 0 ? `Procesos, ${running} en curso` : "Procesos"} onPress={() => router.push("/procesos")}>
      <View>
        <ThemaIcon name="queue" />
        {running > 0 ? <View className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-background bg-primary" /> : null}
      </View>
    </Button>
  );
}

const TILE: Record<ShellProcessState, NonNullable<IconTileProps["tone"]>> = { running: "primary", waiting: "neutral", done: "positive", failed: "negative" };
const STATE_ICON: Partial<Record<ShellProcessState, IconName>> = { done: "success", failed: "error" };

export interface ProcessListProps {
  processes: readonly ShellProcess[];
  /** Sin conexión, lo que corría queda en pausa: no ha fallado. */
  paused?: boolean;
  /** Antes de la acción de una fila: cerrar la hoja. */
  onBeforeAction?: () => void;
}

export function ProcessList({ processes, paused = false, onBeforeAction }: ProcessListProps) {
  if (processes.length === 0) {
    return <EmptyState icon="queue" title="Nada en marcha" description="Aquí ves cómo van las subidas y las importaciones, aunque cambies de pantalla." />;
  }
  return (
    <View role="list" className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      {processes.map((process, index) => (
        <ProcessRow key={process.id} process={process} paused={paused} first={index === 0} onBeforeAction={onBeforeAction} />
      ))}
    </View>
  );
}

function ProcessRow({ process, paused, first, onBeforeAction }: { process: ShellProcess; paused: boolean; first: boolean; onBeforeAction?: () => void }) {
  const state = processState(process);
  const running = state === "running";
  const progress = Math.round(process.progress ?? 0);
  const meta = running && paused ? "En pausa, sin conexión" : process.meta;
  const action = process.actionLabel ? (
    <Button
      variant="outline"
      size="sm"
      accessibilityLabel={`${process.actionLabel}: ${process.title}`}
      onPress={() => {
        onBeforeAction?.();
        process.onAction?.();
      }}
    >
      {process.actionLabel}
    </Button>
  ) : null;
  return (
    <View role="listitem" className="flex-row items-center gap-3 pl-card">
      <IconTile icon={STATE_ICON[state] ?? process.icon ?? "queue"} tone={TILE[state]} />
      <View className={cn("min-h-14 flex-1 flex-row items-center gap-3 py-2.5 pr-card", !first && "border-t border-border/60")}>
      <View className="flex-1">
        <View accessible accessibilityLabel={[process.title, meta, running ? `${progress} %` : ""].filter(Boolean).join(", ")} className="gap-0.5">
          <Text weight="medium" numberOfLines={1}>
            {process.title}
          </Text>
          <View className="flex-row items-baseline justify-between gap-2">
            <Text size="sm" tone={state === "failed" ? "negative" : "muted"} numberOfLines={2} className="shrink">
              {meta}
            </Text>
            {running ? (
              <Text size="sm" tone="secondary" tabular>
                {progress} %
              </Text>
            ) : null}
          </View>
          {running ? <Progress value={progress} label={`Avance de ${process.title}`} className="mt-1 h-1" /> : null}
        </View>
        {/* Un fallo lleva motivo y un botón largo: al lado, taparía el título. */}
        {state === "failed" && action ? <View className="flex-row pt-1.5">{action}</View> : null}
      </View>
      {state === "failed" ? null : action}
      </View>
    </View>
  );
}

/** La lista con los procesos de la app: el contenido de la hoja. */
export function ProcessCenter({ onBeforeAction }: Pick<ProcessListProps, "onBeforeAction">) {
  const processes = useShellProcesses();
  return <ProcessList processes={processes} paused={useOnline() === false} onBeforeAction={onBeforeAction} />;
}
