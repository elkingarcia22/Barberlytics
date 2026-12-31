import * as React from "react";
import { View } from "react-native";
import { GestureDetector, useTapGesture } from "react-native-gesture-handler";
import { scheduleOnRN } from "react-native-worklets";

import type { ChartTone } from "@/lib/charts/spec";
import { haptic } from "~/vaho/haptics/haptics";
import { Heading, Text } from "~/vaho/typography";

import { ChartEntrance } from "./ChartEntrance";
import { ChartShell, type ChartStates } from "./ChartShell";
import { ChartLegend } from "./ChartLegend";
import { formatNumber, shareAt, shareText } from "./geometry";
import { useChartColors } from "./useChartColors";

export interface DistributionSegment {
  id: string;
  label: string;
  value: number;
  tone?: ChartTone;
  /** Junto al nombre: la franja horaria, la condición. */
  hint?: string;
}

export interface DistributionBarProps extends ChartStates {
  /** Con título es su propia tarjeta; sin él, la barra con su leyenda. */
  title?: string;
  description?: string;
  segments: readonly DistributionSegment[];
  formatValue?: (value: number) => string;
  /** «citas», «ventas». */
  unit?: string;
  actions?: React.ReactNode;
  emptyLabel?: string;
  /** Abre el detalle de un tramo. */
  onItemPress?: (id: string) => void;
}

/** Un tramo de 1 % se tiene que ver: esto es lo mínimo que mide. */
/** Lo que ocupa mientras carga: la barra y su leyenda. */
const LOADING_HEIGHT = 72;
const MIN_SEGMENT = 4;
const SEGMENT_GAP = 2;
const DIMMED = 0.4;
/** La barra mide 8 y no llega al dedo: responde también este aire. Abajo, solo hasta la leyenda, que ya se toca. */
const TOUCH_AIR = { top: 16, bottom: 8 };

/** DistributionBar: un total en pocos tramos que tienen orden (mañana, tarde, noche). La barra da la forma; la leyenda, los datos. Tocar un tramo destaca su fila. */
export function DistributionBar({ title, description, segments, formatValue = formatNumber, unit, actions, emptyLabel = "Sin datos en este periodo", onItemPress, loading, error, onRetry, staleLabel }: DistributionBarProps) {
  const colors = useChartColors();
  const [focus, setFocus] = React.useState<string | null>(null);
  const total = segments.reduce((sum, segment) => sum + segment.value, 0);
  const parts = segments.map((segment, index) => ({ ...segment, color: colors.forTone(segment.tone, index) }));
  const drawn = parts.filter((part) => part.value > 0);
  const [width, setWidth] = React.useState(0);
  const pick = (x: number) => {
    const part = drawn[shareAt(x, width, drawn.map((item) => item.value))];
    if (!part) return;
    haptic("selection");
    setFocus(part.id === focus ? null : part.id);
  };
  const tap = useTapGesture({ testID: "chart-tap", onActivate: (event) => scheduleOnRN(pick, event.x) });
  const content =
    total <= 0 ? (
      <Text size="sm" tone="muted">
        {emptyLabel}
      </Text>
    ) : (
      <View className="gap-2">
        <GestureDetector gesture={tap}>
          <View
            testID="distribution"
            style={{ paddingTop: TOUCH_AIR.top, marginTop: -TOUCH_AIR.top, paddingBottom: TOUCH_AIR.bottom, marginBottom: -TOUCH_AIR.bottom }}
            onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            aria-hidden
          >
            <View className="h-2 overflow-hidden rounded-full">
              <ChartEntrance kind="growX" playKey={JSON.stringify(drawn.map((part) => part.value))} style={{ height: "100%", flexDirection: "row", gap: SEGMENT_GAP }}>
                {drawn.map((part) => (
                  <View key={part.id} testID={`segment-${part.id}`} className="h-full" style={{ flexGrow: part.value, flexBasis: 0, minWidth: MIN_SEGMENT, backgroundColor: part.color, opacity: focus && focus !== part.id ? DIMMED : 1 }} />
                ))}
              </ChartEntrance>
            </View>
          </View>
        </GestureDetector>
        <ChartLegend
          aria-label={title}
          items={parts.map((part) => ({
            id: part.id,
            label: part.hint ? `${part.label} · ${part.hint}` : part.label,
            color: part.color,
            value: unit ? `${formatValue(part.value)} ${unit}` : formatValue(part.value),
            hint: shareText(part.value, total),
            disabled: part.value <= 0,
          }))}
          focusId={focus}
          onFocusChange={setFocus}
          onSelect={onItemPress}
        />
      </View>
    );
  const body = (
    <ChartShell loading={loading} loadingShape="line" height={LOADING_HEIGHT} error={error} onRetry={onRetry} staleLabel={staleLabel}>
      {content}
    </ChartShell>
  );
  if (!title) return body;
  return (
    <View role="group" accessibilityLabel={title} className="gap-3 rounded-2xl border border-border/60 bg-card p-4">
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-0.5">
          <Heading level={6}>{title}</Heading>
          {description ? <Text variant="muted">{description}</Text> : null}
        </View>
        {actions}
      </View>
      {body}
    </View>
  );
}
