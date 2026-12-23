import * as React from "react";
import { View } from "react-native";

import type { DeltaTone } from "@/components/charts/chartMath";
import type { IconName } from "@/icons/iconTypes";
import type { ChartTone } from "@/lib/charts/spec";
import { Skeleton } from "~/vaho/feedback/Skeleton";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { notify } from "~/vaho/overlays/confirm";
import { TOUCH_TARGET, VahoPressable } from "~/vaho/primitives/VahoPressable";
import { LARGE_TEXT_SCALE, MAX_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { ChartHostContext, useChartHost } from "./ChartHost";
import { DeltaPill, deltaSpoken } from "./DeltaPill";
import { formatNumber } from "./geometry";
import { useChartColors } from "./useChartColors";

export interface MetricCardProps {
  /** Qué se mide. Corto: es el título de la tarjeta. */
  label: string;
  /** Un número se escribe con punto de miles; un texto, tal cual. `null` es sin medición: «Sin datos». */
  value: number | string | null;
  /** La variación frente al periodo anterior, en su propia unidad. */
  delta?: number;
  deltaLabel?: string;
  deltaTone?: DeltaTone;
  /** Sobre qué se calcula o con qué se compara. */
  caption?: string;
  /** Qué mide exactamente: se lee en un aviso al tocar la «i». */
  hint?: string;
  tone?: ChartTone;
  icon?: IconName;
  /** Una gráfica pequeña: `SparklineChart` o un anillo. Si la tarjeta no se abre, tocar la línea escribe aquí el dato de ese punto. */
  chart?: React.ReactNode;
  /** `side`, junto a la cifra; `bottom`, a sangre por el borde de abajo. */
  chartPlacement?: "side" | "bottom";
  loading?: boolean;
  /** Toda la tarjeta abre su detalle. */
  onOpen?: () => void;
  className?: string;
}

/** Lo que mide la cifra, de mayor a menor. */
const FIGURE_SIZES = [28, 22, 18, 15] as const;
/** Lo que ocupa cada carácter de una cifra en negrita, en partes de su tamaño. */
const DIGIT_SHARE = 0.6;
const LINE_SHARE = 1.2;

/** El tamaño más grande con el que la cifra cabe en su línea: una de dinero larga baja, no se corta. */
export function figureSize(text: string, width: number): number {
  if (width <= 0) return FIGURE_SIZES[0];
  return FIGURE_SIZES.find((size) => text.length * size * DIGIT_SHARE <= width) ?? FIGURE_SIZES[FIGURE_SIZES.length - 1];
}

/**
 * MetricCard: la misma tarjeta de cifra que la web. El número va neutro y el color solo donde dice algo.
 * El lector la oye de una vez: qué mide, cuánto, cómo va y con qué se compara.
 */
export function MetricCard({ label, value, delta, deltaLabel, deltaTone, caption, hint, tone = "brand", icon, chart, chartPlacement = "side", loading = false, onOpen, className }: MetricCardProps) {
  const colors = useChartColors();
  const [room, setRoom] = React.useState(0);
  // Si la tarjeta se abre, el toque es suyo: la gráfica no lo recibe.
  const { host, point, reader } = useChartHost(!onOpen);
  const largeText = useFontScale() >= LARGE_TEXT_SCALE;
  const text = value === null ? "Sin datos" : typeof value === "number" ? formatNumber(value) : value;
  const variation = value !== null && delta !== undefined ? { value: delta, label: deltaLabel, tone: deltaTone } : null;
  const opens = Boolean(onOpen) && !loading;
  const size = figureSize(text, room);
  const bleeds = chartPlacement === "bottom" && Boolean(chart);
  const spoken = loading ? `${label}, cargando` : [label, text, variation && deltaSpoken(variation), caption].filter(Boolean).join(", ");

  const plot = chart ? <ChartHostContext value={host}>{chart}</ChartHostContext> : null;
  const hasNotes = Boolean(variation || caption);
  const figure = point ? (hasNotes ? point.text : `${point.label}: ${point.text}`) : text;

  const body = (
    <>
      <View className="gap-2 p-4">
        <View className={cn("flex-row items-center gap-2", hint && "pr-7")}>
          <View className="h-4 w-[3px] rounded-full" style={{ backgroundColor: colors.tones[tone] }} />
          <Text size="sm" weight="semibold" numberOfLines={2} className="flex-1">
            {label}
          </Text>
          {icon && !hint && !opens ? <ThemaIcon name={icon} size="sm" color={colors.tones[tone]} /> : null}
          {/* Sin cursor no hay otra señal de que la tarjeta se abre: la flecha, como en las filas. */}
          {opens && !hint ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
        </View>
        {loading ? (
          <View className="gap-2">
            <Skeleton width="60%" height={28} />
            <Skeleton width="85%" />
          </View>
        ) : (
          <View className={cn("gap-3", !largeText && "flex-row items-end justify-between")}>
            <View className={cn("gap-1.5", !largeText && "flex-1")} onLayout={(event) => setRoom(event.nativeEvent.layout.width)}>
              <Text
                weight={value === null ? "medium" : "bold"}
                tone={value === null ? "muted" : "default"}
                tabular
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.6}
                maxScale={MAX_SCALE.h2}
                style={value === null ? undefined : { fontSize: size, lineHeight: Math.round(size * LINE_SHARE) }}
              >
                {figure}
              </Text>
              {hasNotes ? (
                <View>
                  {/* Las notas guardan su sitio mientras se lee un punto: la tarjeta no salta. */}
                  <View className="gap-1.5" style={{ opacity: point ? 0 : 1 }}>
                    {variation ? <DeltaPill {...variation} /> : null}
                    {caption ? <Text variant="caption">{caption}</Text> : null}
                  </View>
                  {point ? (
                    <Text variant="caption" numberOfLines={1} className="absolute inset-x-0 top-0">
                      {point.label}
                    </Text>
                  ) : null}
                </View>
              ) : null}
            </View>
            {chart && !bleeds ? <View>{plot}</View> : null}
          </View>
        )}
      </View>
      {bleeds && !loading ? <View className="mt-auto">{plot}</View> : null}
    </>
  );
  const box = "grow overflow-hidden rounded-2xl border border-border/60 bg-card";
  return (
    <View className={cn("grow", className)}>
      {opens ? (
        <VahoPressable role="button" accessibilityLabel={spoken} accessibilityHint="Abre el detalle" onPress={onOpen} className={box} pressedClassName="active:bg-muted">
          {body}
        </VahoPressable>
      ) : (
        <View accessible accessibilityLabel={spoken} {...reader} className={box}>
          {body}
        </View>
      )}
      {/* Fuera de la tarjeta que se toca: un botón dentro de otro no se alcanza con VoiceOver. */}
      {hint ? (
        <VahoPressable
          role="button"
          accessibilityLabel={`Qué mide ${label}`}
          onPress={() => notify(label, hint)}
          className="absolute right-0 top-0 items-center justify-center"
          style={{ width: TOUCH_TARGET, height: TOUCH_TARGET }}
          pressedClassName="active:opacity-60"
        >
          <ThemaIcon name="info" size="sm" tone="muted" />
        </VahoPressable>
      ) : null}
    </View>
  );
}
