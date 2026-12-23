import { View } from "react-native";
import { GestureDetector, useTapGesture } from "react-native-gesture-handler";
import Svg, { Rect } from "react-native-svg";
import { scheduleOnRN } from "react-native-worklets";

import { haptic } from "~/vaho/haptics/haptics";

import { ChartEntrance } from "./ChartEntrance";
import { indexAt, waffleOwners, type RingSegment } from "./geometry";

export type WaffleSegment = RingSegment;

export interface WaffleChartProps {
  segments: readonly WaffleSegment[];
  /** Celdas por lado: 10 da cien, cada una el 1 %. */
  side?: number;
  size?: number;
  focusId?: string | null;
  onFocusChange?: (id: string | null) => void;
}

const GAP = 3;
const RADIUS = 3;
const DIMMED = 0.25;

/** WaffleChart: un reparto en cien celdas, para contarlo con los ojos. Entra fila por fila. Va oculto al lector: lo lee `ChartLegend`. */
export function WaffleChart({ segments, side = 10, size = 160, focusId = null, onFocusChange }: WaffleChartProps) {
  const cells = waffleOwners(segments, side);
  const cell = (size - GAP * (side - 1)) / side;
  const playKey = JSON.stringify(segments.map((segment) => segment.value));
  const rows = Array.from({ length: Math.ceil(cells.length / side) }, (_, row) => cells.slice(row * side, (row + 1) * side));
  const pick = (x: number, y: number) => {
    const owner = cells[indexAt(y, size, side) * side + indexAt(x, size, side)];
    if (!owner) return;
    haptic("selection");
    onFocusChange?.(owner.id === focusId ? null : owner.id);
  };
  const tap = useTapGesture({ testID: "chart-tap", enabled: Boolean(onFocusChange), onActivate: (event) => scheduleOnRN(pick, event.x, event.y) });
  return (
    <GestureDetector gesture={tap}>
      <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden testID="waffle">
        {rows.map((row, order) => (
          <ChartEntrance key={order} order={order} playKey={playKey} style={{ height: cell, marginBottom: order < side - 1 ? GAP : 0 }}>
            <Svg width={size} height={cell}>
              {row.map((segment, column) => (
                <Rect key={column} x={column * (cell + GAP)} width={cell} height={cell} rx={RADIUS} fill={segment.color} fillOpacity={focusId && focusId !== segment.id ? DIMMED : 1} />
              ))}
            </Svg>
          </ChartEntrance>
        ))}
      </View>
    </GestureDetector>
  );
}
