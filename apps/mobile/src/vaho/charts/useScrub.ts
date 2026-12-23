import { useExclusiveGestures, usePanGesture, useTapGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import { haptic } from "~/vaho/haptics/haptics";

import { indexAt } from "./geometry";

/** Lo que hay que mover de lado antes de leer la gráfica, y en vertical para dejarle el gesto a la pantalla. */
const TAKE_X = 8;
const GIVE_UP_Y = 12;

/** Tocar o arrastrar de lado sobre un lienzo: vibra en cada punto nuevo, y tocar el mismo lo suelta. */
export function useScrub({ width, count, active, onChange }: { width: number; count: number; active: number | null; onChange: (index: number | null) => void }) {
  // El último punto del arrastre: solo se avisa a React cuando cambia, no en cada cuadro.
  const last = useSharedValue(-1);
  const select = (index: number | null) => {
    haptic("selection");
    onChange(index);
  };
  const pan = usePanGesture({
    testID: "chart-pan",
    activeOffsetX: [-TAKE_X, TAKE_X],
    failOffsetY: [-GIVE_UP_Y, GIVE_UP_Y],
    onActivate: () => {
      last.value = -1;
    },
    onUpdate: (event) => {
      const index = indexAt(event.x, width, count);
      if (index < 0 || index === last.value) return;
      last.value = index;
      scheduleOnRN(select, index);
    },
  });
  const tap = useTapGesture({
    testID: "chart-tap",
    onActivate: (event) => {
      const index = indexAt(event.x, width, count);
      if (index < 0) return;
      scheduleOnRN(select, index === active ? null : index);
    },
  });
  return useExclusiveGestures(pan, tap);
}
