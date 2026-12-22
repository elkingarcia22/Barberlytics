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

/** WaffleChart: un reparto en cien celdas, para contarlo con los ojos. Va oculto al lector: lo lee `ChartLegend`. */
export function WaffleChart({ segments, side = 10, size = 160, focusId = null, onFocusChange }: WaffleChartProps) {
  const cells = waffleOwners(segments, side);
  const cell = (size - GAP * (side - 1)) / side;
  const pick = (x: number, y: number) => {
    const owner = cells[indexAt(y, size, side) * side + indexAt(x, size, side)];
    if (!owner) return;
    haptic("selection");
    onFocusChange?.(owner.id === focusId ? null : owner.id);
  };
  const tap = useTapGesture({ enabled: Boolean(onFocusChange), onActivate: (event) => scheduleOnRN(pick, event.x, event.y) });
  return (
    <GestureDetector gesture={tap}>
      <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden testID="waffle">
        <ChartEntrance>
          <Svg width={size} height={size}>
            {cells.map((segment, index) => (
              <Rect
                key={index}
                x={(index % side) * (cell + GAP)}
                y={Math.floor(index / side) * (cell + GAP)}
                width={cell}
                height={cell}
                rx={RADIUS}
                fill={segment.color}
                fillOpacity={focusId && focusId !== segment.id ? DIMMED : 1}
              />
            ))}
          </Svg>
        </ChartEntrance>
      </View>
    </GestureDetector>
  );
}
