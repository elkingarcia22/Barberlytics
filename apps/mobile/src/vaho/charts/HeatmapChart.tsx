import * as React from "react";
import { View } from "react-native";
import { GestureDetector, useTapGesture } from "react-native-gesture-handler";
import Svg, { Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { haptic } from "~/vaho/haptics/haptics";
import { Text } from "~/vaho/typography";

import { ChartCard, type ChartCardProps } from "./ChartCard";
import { ChartEntrance } from "./ChartEntrance";
import { ChartReadout } from "./ChartReadout";
import { ChartReader } from "./ChartReader";
import { formatNumber, indexAt } from "./geometry";
import { useChartColors } from "./useChartColors";

export interface HeatmapDatum {
  x: string;
  y: string;
  /** Una celda que no viene es sin dato, no cero. */
  value: number;
}

export interface HeatmapChartProps extends Omit<ChartCardProps, "spec" | "children" | "loadingShape"> {
  xLabels: readonly string[];
  yLabels: readonly string[];
  data: readonly HeatmapDatum[];
  /** Qué se cuenta: «Citas». */
  seriesName?: string;
  /** El titular: «El sábado por la tarde es lo más lleno». Sin él, dice la celda más alta. */
  summary?: string;
  min?: number;
  max?: number;
  formatValue?: (value: number) => string;
}

/** Con más columnas, a 375 no se tocan ni se leen: la rejilla se gira. */
const MAX_COLUMNS = 7;
const ROW = 40;
const GAP = 3;
const RADIUS = 6;
const LABEL_WIDTH = 56;
const HEADER = 24;
/** Con una casilla marcada, las demás se apagan un poco: el color todavía se compara. */
const DIMMED = 0.45;

interface GridProps extends Pick<HeatmapChartProps, "xLabels" | "yLabels" | "data" | "seriesName" | "min" | "max"> {
  summary: string;
  formatValue: (value: number) => string;
}

function HeatmapGrid({ xLabels, yLabels, data, seriesName, summary, min, max, formatValue }: GridProps) {
  const colors = useChartColors();
  const [width, setWidth] = React.useState(0);
  const [picked, setPicked] = React.useState<number | null>(null);
  const turned = xLabels.length > MAX_COLUMNS && yLabels.length < xLabels.length;
  const columns = turned ? yLabels : xLabels;
  const rows = turned ? xLabels : yLabels;
  const count = columns.length * rows.length;
  const active = picked !== null && picked < count ? picked : null;
  const byCell = new Map(data.map((item) => [JSON.stringify([item.x, item.y]), item.value]));
  const nameAt = (index: number) => {
    const column = columns[index % columns.length];
    const row = rows[Math.floor(index / columns.length)];
    return turned ? { x: row, y: column } : { x: column, y: row };
  };
  const valueAt = (index: number) => {
    const { x, y } = nameAt(index);
    return byCell.get(JSON.stringify([x, y]));
  };
  const values = data.map((item) => item.value);
  const low = min ?? Math.min(...values);
  const high = max ?? Math.max(...values);
  const colorOf = (value: number) => {
    const share = high > low ? (value - low) / (high - low) : 1;
    return colors.heat[Math.max(0, Math.min(colors.heat.length - 1, Math.floor(share * colors.heat.length)))];
  };
  const playKey = JSON.stringify(data.map((item) => item.value));
  const speak = (index: number) => {
    const { x, y } = nameAt(index);
    const value = valueAt(index);
    return [`${x}, ${y}`, [seriesName, value === undefined ? "sin datos" : formatValue(value)].filter(Boolean).join(": ")].join(" · ");
  };
  const plot = Math.max(0, width - LABEL_WIDTH);
  const column = plot / columns.length;
  const pick = (x: number, y: number) => {
    const index = indexAt(y, rows.length * ROW, rows.length) * columns.length + indexAt(x, plot, columns.length);
    haptic("selection");
    setPicked(index === active ? null : index);
  };
  // Con el lector se salta de una casilla con dato a la siguiente: las vacías no dicen nada.
  const filled = Array.from({ length: count }, (_, index) => index).filter((index) => valueAt(index) !== undefined);
  const step = (current: number | null, direction: 1 | -1) => {
    const next = direction === 1 ? filled.find((index) => index > (current ?? -1)) : filled.findLast((index) => index < (current ?? count));
    return next ?? current;
  };
  const tap = useTapGesture({ testID: "chart-tap", onActivate: (event) => scheduleOnRN(pick, event.x, event.y) });
  return (
    <View className="gap-3">
      <ChartReader label={summary} value={active === null ? `${filled.length} casillas con datos` : speak(active)} onStep={(direction) => setPicked((current) => step(current, direction))}>
        <ChartReadout point={active === null ? null : speak(active)} summary={summary} />
        <View className="mt-2" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
          <View className="flex-row" style={{ height: HEADER, paddingLeft: LABEL_WIDTH }}>
            {columns.map((label) => (
              <Text key={label} size="xs" tone="muted" numberOfLines={1} maxScale={1.1} className="flex-1 text-center">
                {label}
              </Text>
            ))}
          </View>
          <View className="flex-row">
            <View style={{ width: LABEL_WIDTH }}>
              {rows.map((label) => (
                <View key={label} className="justify-center" style={{ height: ROW }}>
                  <Text size="xs" tone="muted" numberOfLines={1} maxScale={1.1}>
                    {label}
                  </Text>
                </View>
              ))}
            </View>
            {plot > 0 ? (
              <GestureDetector gesture={tap}>
                <View style={{ width: plot, height: rows.length * ROW }} testID="heatmap">
                  {rows.map((label, row) => (
                    <ChartEntrance key={label} order={row} playKey={playKey} style={{ height: ROW }}>
                      <Svg width={plot} height={ROW}>
                        {columns.map((_, place) => {
                          const index = row * columns.length + place;
                          const value = valueAt(index);
                          const on = index === active;
                          return (
                            <Rect
                              key={index}
                              x={place * column + GAP / 2}
                              y={GAP / 2}
                              width={column - GAP}
                              height={ROW - GAP}
                              rx={RADIUS}
                              fill={value === undefined ? "none" : colorOf(value)}
                              fillOpacity={active === null || on ? 1 : DIMMED}
                              stroke={on ? colors.text : value === undefined ? colors.grid : "none"}
                              strokeWidth={on ? 2 : 1}
                              strokeDasharray={value === undefined && !on ? "3 3" : undefined}
                            />
                          );
                        })}
                      </Svg>
                    </ChartEntrance>
                  ))}
                </View>
              </GestureDetector>
            ) : null}
          </View>
        </View>
      </ChartReader>
      <View className="flex-row items-center justify-end gap-1.5" accessible accessibilityLabel={`La escala va de ${formatValue(low)} a ${formatValue(high)}`}>
        <Text size="xs" tone="muted" tabular>
          {formatValue(low)}
        </Text>
        {colors.heat.map((color) => (
          <View key={color} className="h-3 w-3 rounded-[3px]" style={{ backgroundColor: color }} />
        ))}
        <Text size="xs" tone="muted" tabular>
          {formatValue(high)}
        </Text>
      </View>
    </View>
  );
}

/** HeatmapChart: cuándo pasa más, en dos dimensiones (día y franja). Tocar una celda escribe su valor arriba. */
export function HeatmapChart({ xLabels, yLabels, data, seriesName, summary, min, max, formatValue = formatNumber, empty, ...card }: HeatmapChartProps) {
  const top = data.reduce<HeatmapDatum | undefined>((best, item) => (best && best.value >= item.value ? best : item), undefined);
  const headline = summary ?? (top ? `Lo más alto: ${top.x}, ${top.y}` : "");
  const isEmpty = empty ?? data.length === 0;
  return (
    <ChartCard {...card} loadingShape="grid" empty={isEmpty}>
      {isEmpty ? null : <HeatmapGrid xLabels={xLabels} yLabels={yLabels} data={data} seriesName={seriesName} summary={headline} min={min} max={max} formatValue={formatValue} />}
    </ChartCard>
  );
}
