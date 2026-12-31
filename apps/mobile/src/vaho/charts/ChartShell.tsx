import * as React from "react";
import { AccessibilityInfo, Platform, View } from "react-native";

import { Skeleton } from "~/vaho/feedback/Skeleton";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";

export type ChartLoadingShape = "bar" | "line" | "donut" | "grid";

export interface ChartShellProps {
  /** El alto del lienzo. */
  height?: number;
  loading?: boolean;
  /** La silueta mientras carga: la de la gráfica que viene. */
  loadingShape?: ChartLoadingShape;
  empty?: boolean;
  /** Por qué no hay nada: «Este mes la sucursal estuvo cerrada». */
  emptyLabel?: string;
  /** Qué falló, en palabras. */
  error?: string | null;
  onRetry?: () => void;
  /** Sin conexión: desde cuándo es la cifra («Cifras de hace 2 h»). */
  staleLabel?: string;
  /** Debajo de la gráfica: de dónde salen los datos. */
  footer?: string;
  children?: React.ReactNode;
}

/** Los estados que tiene toda gráfica, con los mismos nombres. */
export type ChartStates = Pick<ChartShellProps, "loading" | "error" | "onRetry" | "staleLabel">;

export const CHART_HEIGHT = 200;
const GRID_ROWS = [0, 1, 2, 3, 4];
const GRID_COLUMNS = [0, 1, 2, 3, 4, 5];
const GRID_GAP = 6;
const SKELETON_BARS = [0.45, 0.7, 0.55, 0.9, 0.65, 1, 0.4];

/** Lo que aparece solo se dice en voz alta: en iOS no hay regiones vivas. */
function useAnnounce(message: string | null): void {
  React.useEffect(() => {
    if (message && Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(message);
  }, [message]);
}

function LoadingShape({ shape, height }: { shape: ChartLoadingShape; height: number }) {
  if (shape === "donut") {
    return (
      <View className="items-center justify-center" style={{ height }}>
        <Skeleton circle height={Math.min(height, 160)} />
      </View>
    );
  }
  if (shape === "grid") {
    return (
      <View className="gap-1.5" style={{ height }}>
        {GRID_ROWS.map((row) => (
          <View key={row} className="flex-1 flex-row gap-1.5">
            {GRID_COLUMNS.map((column) => (
              <View key={column} className="flex-1">
                <Skeleton height={(height - GRID_GAP * (GRID_ROWS.length - 1)) / GRID_ROWS.length} />
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  }
  if (shape === "line") return <Skeleton height={height} className="rounded-xl" />;
  return (
    <View className="flex-row items-end gap-2" style={{ height }}>
      {SKELETON_BARS.map((share, index) => (
        <View key={index} className="flex-1">
          <Skeleton height={height * share} />
        </View>
      ))}
    </View>
  );
}

/** ChartShell: los estados de una gráfica, en el orden de la web: error, cargando, vacío y datos. Mide siempre lo mismo. */
export function ChartShell({ height = CHART_HEIGHT, loading = false, loadingShape = "bar", empty = false, emptyLabel = "Sin datos en este periodo", error = null, onRetry, staleLabel, footer, children }: ChartShellProps) {
  useAnnounce(error ?? (!loading && empty ? emptyLabel : null));
  const content = error ? (
    <View className="items-center justify-center gap-2 rounded-xl bg-status-negative/10 p-4" style={{ minHeight: height }} accessibilityLiveRegion="polite">
      <Text weight="semibold" className="text-center text-destructive-text">
        No se pudo cargar la gráfica
      </Text>
      <Text size="sm" tone="secondary" className="text-center">
        {error}
      </Text>
      {onRetry ? (
        <Button variant="outline" onPress={onRetry}>
          Intentar de nuevo
        </Button>
      ) : null}
    </View>
  ) : loading ? (
    <View accessible accessibilityLabel="Cargando la gráfica" accessibilityState={{ busy: true }}>
      <LoadingShape shape={loadingShape} height={height} />
    </View>
  ) : empty ? (
    <View className="items-center justify-center px-card" style={{ minHeight: height }} accessibilityLiveRegion="polite">
      <Text size="sm" tone="muted" className="text-center">
        {emptyLabel}
      </Text>
    </View>
  ) : (
    children
  );
  return (
    <View className="gap-3">
      {content}
      {staleLabel && !error && !loading ? (
        <View className="flex-row items-center gap-1.5">
          <ThemaIcon name="clock" size="xs" tone="muted" />
          <Text variant="caption">{staleLabel}</Text>
        </View>
      ) : null}
      {footer ? <Text variant="caption">{footer}</Text> : null}
    </View>
  );
}
