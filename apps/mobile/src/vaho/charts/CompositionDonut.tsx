import * as React from "react";
import { View } from "react-native";

import type { ChartTone } from "@/lib/charts/spec";
import { MAX_SCALE, Heading, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { ChartShell, type ChartStates } from "./ChartShell";
import { ChartLegend } from "./ChartLegend";
import { formatNumber, shareText } from "./geometry";
import { SegmentDonut } from "./SegmentDonut";
import { useChartColors } from "./useChartColors";

export interface CompositionSlice {
  id: string;
  label: string;
  value: number;
  tone?: ChartTone;
}

export interface CompositionDonutProps extends ChartStates {
  title: string;
  description?: string;
  slices: readonly CompositionSlice[];
  /** El centro del anillo; por defecto, la suma de las partes. */
  center?: { value: string; label?: string };
  formatValue?: (value: number) => string;
  showShare?: boolean;
  size?: number;
  actions?: React.ReactNode;
  emptyLabel?: string;
  /** `inset`: sin su tarjeta, para varios repartos en un mismo panel. */
  variant?: "card" | "inset";
  /** Abre lo que hay detrás de una parte: el primer toque la destaca, el segundo la abre. */
  onItemPress?: (id: string) => void;
}

const SIZE = 120;
const THICKNESS = 14;
/** Una cifra más larga que esto no cabe a 28 dentro del anillo. */
const LARGE_CENTER = 5;

/** CompositionDonut: de qué está hecho un total. El anillo da la forma y la leyenda, debajo, los datos. */
export function CompositionDonut({ title, description, slices, center, formatValue = formatNumber, showShare = false, size = SIZE, actions, emptyLabel = "Sin datos en este periodo", variant = "card", onItemPress, loading, error, onRetry, staleLabel }: CompositionDonutProps) {
  const colors = useChartColors();
  const [focus, setFocus] = React.useState<string | null>(null);
  const total = slices.reduce((sum, slice) => sum + slice.value, 0);
  // El color va por el lugar en la lista completa: una parte en cero no corre los demás.
  const parts = slices.map((slice, index) => ({ ...slice, color: colors.forTone(slice.tone, index) }));
  const focused = parts.find((part) => part.id === focus);
  const middle = focused ? { value: formatValue(focused.value), label: shareText(focused.value, total) } : (center ?? { value: formatValue(total), label: undefined });
  return (
    <View role="group" accessibilityLabel={title} className={cn("gap-4", variant === "card" && "rounded-2xl border border-border/60 bg-card p-4")}>
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-0.5">
          <Heading level={6}>{title}</Heading>
          {description ? <Text variant="muted">{description}</Text> : null}
        </View>
        {actions}
      </View>
      <ChartShell loading={loading} loadingShape="donut" height={size} error={error} onRetry={onRetry} staleLabel={staleLabel}>
        {total <= 0 ? (
          <Text size="sm" tone="muted">
            {emptyLabel}
          </Text>
        ) : (
          <>
            <View className="items-center">
              <SegmentDonut segments={parts} size={size} thickness={THICKNESS} focusId={focus} onFocusChange={setFocus}>
                <Text weight="bold" tabular numberOfLines={1} adjustsFontSizeToFit maxScale={MAX_SCALE.chrome} className={middle.value.length <= LARGE_CENTER ? "text-[28px] leading-[32px]" : "text-[17px] leading-[22px]"}>
                  {middle.value}
                </Text>
                {middle.label ? (
                  <Text tone="muted" numberOfLines={1} maxScale={1.2} className="text-[12px] leading-[16px]">
                    {middle.label}
                  </Text>
                ) : null}
              </SegmentDonut>
            </View>
            <ChartLegend
              aria-label={title}
              items={parts.map((part) => ({ id: part.id, label: part.label, color: part.color, value: formatValue(part.value), hint: showShare ? shareText(part.value, total) : undefined, disabled: part.value <= 0 }))}
              focusId={focus}
              onFocusChange={setFocus}
              onSelect={onItemPress}
            />
          </>
        )}
      </ChartShell>
    </View>
  );
}
