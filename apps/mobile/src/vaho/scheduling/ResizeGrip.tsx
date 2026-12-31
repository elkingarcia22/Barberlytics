import { View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

export interface ResizeGripProps {
  edge: "start" | "end";
  onStart: () => void;
  /** Lo que lleva el dedo desde que tocó y dónde está en la pantalla. */
  onDrag: (y: number, absoluteX: number, absoluteY: number) => void;
  onEnd: (canceled: boolean) => void;
}

/** Lo que se toca es más alto que lo que se ve: el tirador mide 5 pt y el dedo necesita 32 sin tapar la tarjeta. */
const TOUCH_HEIGHT = 32;
const MIN_STEP = 3;

/** El tirador de un borde, para estirar una cita con el dedo. El lector tiene lo mismo en «Cambiar duración». */
export function ResizeGrip({ edge, onStart, onDrag, onEnd }: ResizeGripProps) {
  const last = useSharedValue(0);
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      last.value = 0;
      scheduleOnRN(onStart);
    },
    onUpdate: (gesture) => {
      if (Math.abs(gesture.translationY - last.value) < MIN_STEP) return;
      last.value = gesture.translationY;
      scheduleOnRN(onDrag, gesture.translationY, gesture.absoluteX, gesture.absoluteY);
    },
    onDeactivate: (gesture) => {
      scheduleOnRN(onEnd, Boolean(gesture.canceled));
    },
  });
  return (
    <GestureDetector gesture={pan}>
      <View
        testID={`tirador-${edge}`}
        aria-hidden
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={{ position: "absolute", left: 0, right: 0, height: TOUCH_HEIGHT, [edge === "start" ? "top" : "bottom"]: -TOUCH_HEIGHT / 2, zIndex: 2 }}
        className="items-center justify-center"
      >
        <View className="h-[5px] w-10 rounded-full border border-background bg-primary" />
      </View>
    </GestureDetector>
  );
}
