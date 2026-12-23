import * as React from "react";
import { AccessibilityInfo, Animated, Easing } from "react-native";

const ENTER_MS = 320;
const LEAVE_MS = 200;

/**
 * La entrada y la salida de lo que se abre en la vista previa web (en el teléfono las anima el sistema). Lo pedido
 * se conserva hasta que termina de irse; `progress` va de 0 (fuera) a 1 (puesto).
 */
export function usePresence<T>(request: T | null): { shown: T | null; progress: Animated.Value } {
  const [shown, setShown] = React.useState(request);
  if (request && request !== shown) setShown(request);
  const [progress] = React.useState(() => new Animated.Value(0));
  const isOpen = request !== null;
  React.useEffect(() => {
    let isCurrent = true;
    const move = (duration: number) =>
      Animated.timing(progress, {
        toValue: isOpen ? 1 : 0,
        duration,
        easing: isOpen ? Easing.bezier(0.16, 1, 0.3, 1) : Easing.in(Easing.cubic),
        useNativeDriver: false,
      }).start(({ finished }) => {
        if (finished && isCurrent && !isOpen) setShown(null);
      });
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((isReduced) => {
        if (isCurrent) move(isReduced ? 0 : isOpen ? ENTER_MS : LEAVE_MS);
      });
    return () => {
      isCurrent = false;
    };
  }, [isOpen, progress]);
  return { shown, progress };
}
