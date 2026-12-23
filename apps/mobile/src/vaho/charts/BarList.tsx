import * as React from "react";
import { View } from "react-native";

import type { ChartTone } from "@/lib/charts/spec";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, VahoPressable } from "~/vaho/primitives";
import { Heading, LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { GrowFill } from "~/vaho/feedback/GrowFill";
import { haptic } from "~/vaho/haptics/haptics";

import { formatNumber } from "./geometry";
import { useChartColors } from "./useChartColors";

export interface BarListItem {
  id: string;
  label: string;
  value: number;
  tone?: ChartTone;
  /** Un segundo dato, apagado: «US$ 1.240», «12 %». */
  meta?: string;
}

export interface BarListProps {
  /** Con título es su propia tarjeta; sin él, solo la lista. */
  title?: string;
  description?: string;
  count?: number | string;
  items: readonly BarListItem[];
  formatValue?: (value: number) => string;
  tone?: ChartTone;
  sorted?: boolean;
  /** Las que se ven al abrir; el resto, con «Ver todos». */
  limit?: number;
  /** Con él, cada fila abre su detalle. */
  onItemClick?: (id: string) => void;
  /** Qué hace «Ver todos»: abrir una hoja. Sin él, las filas que faltan aparecen aquí mismo. */
  onShowAll?: () => void;
  /** Qué se cuenta, para el lector: «ventas». */
  unit?: string;
  actions?: React.ReactNode;
  emptyLabel?: string;
}

/** Un nombre más largo no cabe al lado de su barra: en ese caso todos van encima, para que las barras empiecen igual. */
const INLINE_LABEL_MAX = 12;
/** Lo que se apagan las demás filas con una destacada: su cifra se sigue leyendo. */
const DIMMED = 0.45;

/** BarList: un ranking. La barra compara y el número informa; el nombre va encima de la barra si no cabe al lado. Sin `onItemClick`, tocar una fila la destaca. */
export function BarList({ title, description, count, items, formatValue = formatNumber, tone = "brand", sorted = true, limit, onItemClick, onShowAll, unit, actions, emptyLabel = "Sin datos en este periodo" }: BarListProps) {
  const colors = useChartColors();
  const largeText = useFontScale() >= LARGE_TEXT_SCALE;
  const [expanded, setExpanded] = React.useState(false);
  const [picked, setPicked] = React.useState<string | null>(null);
  const ordered = sorted ? [...items].sort((a, b) => b.value - a.value) : items;
  const cut = limit !== undefined && !expanded && ordered.length > limit;
  const rows = cut ? ordered.slice(0, limit) : ordered;
  const max = Math.max(0, ...rows.map((row) => row.value));
  // Al cambiar los datos, la fila destacada puede no estar.
  const focus = rows.some((row) => row.id === picked) ? picked : null;
  const pick = (id: string) => {
    haptic("selection");
    setPicked(id === focus ? null : id);
  };
  const above = largeText || rows.some((row) => row.label.length > INLINE_LABEL_MAX);

  const list =
    rows.length === 0 ? (
      <Text size="sm" tone="muted">
        {emptyLabel}
      </Text>
    ) : (
      <View role="list">
        {rows.map((row, index) => {
          const spoken = [row.label, unit ? `${formatValue(row.value)} ${unit}` : formatValue(row.value), row.meta, sorted && `${index + 1}.º de ${ordered.length}`].filter(Boolean).join(", ");
          const bar = (
            <View className={cn("h-1.5 overflow-hidden rounded-full bg-muted", !above && "flex-1")}>
              <GrowFill share={max > 0 ? Math.max(0, row.value / max) : 0} color={colors.tones[row.tone ?? tone]} />
            </View>
          );
          const figures = (
            <View className={cn("flex-row gap-1.5", onItemClick ? "items-center" : "items-baseline")}>
              <Text size="sm" weight="semibold" tabular>
                {formatValue(row.value)}
              </Text>
              {row.meta ? (
                <Text variant="caption" tabular>
                  {row.meta}
                </Text>
              ) : null}
              {/* Sin cursor no hay otra señal de que la fila se abre. */}
              {onItemClick ? <ThemaIcon name="chevronRight" size="xs" tone="muted" /> : null}
            </View>
          );
          const name = (
            <Text size="sm" tone="secondary" numberOfLines={2} className={above ? "flex-1" : "w-[34%]"}>
              {row.label}
            </Text>
          );
          const body = above ? (
            <View className="gap-1.5">
              <View className="flex-row items-baseline justify-between gap-3">
                {name}
                {figures}
              </View>
              {bar}
            </View>
          ) : (
            <View className="flex-row items-center gap-3">
              {name}
              {bar}
              {figures}
            </View>
          );
          return onItemClick ? (
            <VahoPressable key={row.id} role="button" accessibilityLabel={spoken} accessibilityHint="Abre su detalle" onPress={() => onItemClick(row.id)} className="-mx-2 min-h-12 justify-center rounded-lg px-2 py-2" pressedClassName="active:bg-muted">
              {body}
            </VahoPressable>
          ) : (
            <VahoPressable
              key={row.id}
              role="button"
              accessibilityLabel={spoken}
              accessibilityHint="La destaca en la lista"
              aria-selected={row.id === focus}
              onPress={() => pick(row.id)}
              className={cn("-mx-2 min-h-8 justify-center rounded-lg px-2 py-1.5", row.id === focus && "bg-primary/10")}
              style={{ opacity: focus && row.id !== focus ? DIMMED : 1 }}
            >
              {body}
            </VahoPressable>
          );
        })}
      </View>
    );
  const more = cut ? (
    <Button variant="ghost" fullWidth onPress={onShowAll ?? (() => setExpanded(true))}>
      {`Ver todos (${ordered.length})`}
    </Button>
  ) : null;

  if (!title)
    return (
      <View className="gap-1">
        {list}
        {more}
      </View>
    );
  return (
    <View role="group" accessibilityLabel={title} className="gap-3 rounded-2xl border border-border/60 bg-card p-4">
      <View className="flex-row items-start gap-3">
        <View className="flex-1 gap-0.5">
          <View className="flex-row flex-wrap items-baseline gap-x-2">
            <Heading level={6}>{title}</Heading>
            {count !== undefined ? (
              <Text tone="muted" tabular numberOfLines={1}>
                {typeof count === "number" ? formatNumber(count) : count}
              </Text>
            ) : null}
          </View>
          {description ? <Text variant="muted">{description}</Text> : null}
        </View>
        {actions}
      </View>
      {list}
      {more}
    </View>
  );
}
