import * as React from "react";
import { AccessibilityInfo } from "react-native";

/** Si VoiceOver o TalkBack están activos. */
export function useScreenReader(): boolean {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    let alive = true;
    // En la vista previa web no se puede saber: se sigue como si no hubiera lector.
    Promise.resolve(AccessibilityInfo.isScreenReaderEnabled())
      .then((value) => alive && setOn(Boolean(value)))
      .catch(() => undefined);
    const sub = AccessibilityInfo.addEventListener("screenReaderChanged", setOn);
    return () => {
      alive = false;
      sub?.remove?.();
    };
  }, []);
  return on;
}
