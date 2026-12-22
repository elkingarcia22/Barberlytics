import { vars } from "nativewind";
import * as React from "react";
import { Modal, Pressable, useWindowDimensions, View } from "react-native";

import { BACKDROP_ID, FLOATING_ID } from "~/embed/embed";
import { useVahoTheme } from "~/vaho/theme";

import { MonthGrid } from "./MonthGrid";
import { PickButton } from "./PickButton";
import type { SystemPickerProps } from "./pickerTypes";

interface Anchor {
  top: number;
  bottom: number;
  right: number;
}

const GAP = 8;
/** Lo que mide el calendario con seis semanas: para saber si cabe debajo de la pastilla. */
const PANEL = { width: 306, height: 346 };

/** Debajo de la pastilla; si no cabe, encima; y si tampoco, donde quepa. */
function panelPlace({ top, bottom }: Anchor, height: number): { top: number } | { bottom: number } {
  if (bottom + GAP * 2 + PANEL.height <= height) return { top: bottom + GAP };
  if (top - GAP * 2 - PANEL.height >= 0) return { bottom: height - top + GAP };
  return { top: Math.max(GAP, height - PANEL.height - GAP) };
}

/** Web (Expo web y la doc): la pastilla abre el mes de Vaho debajo, como el globo compacto de iOS. */
export function SystemPicker(props: SystemPickerProps) {
  const { value, initial, min, max, onPick, label } = props;
  const { theme } = useVahoTheme();
  const { height, width } = useWindowDimensions();
  const trigger = React.useRef<React.ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = React.useState<Anchor | null>(null);
  const measure = React.useCallback(() => trigger.current?.measureInWindow((x, y, w, h) => setAnchor({ top: y, bottom: y + h, right: x + w })), []);
  const isOpen = anchor !== null;
  // La ventana puede cambiar al abrir: la doc le da más sitio al marco.
  React.useEffect(() => {
    if (isOpen) measure();
  }, [isOpen, height, width, measure]);
  const close = () => setAnchor(null);
  return (
    <View ref={trigger}>
      <PickButton {...props} onPress={measure} />
      {anchor ? (
        <Modal transparent visible animationType="fade" onRequestClose={close} aria-label={label}>
          {/* El Modal sale de la raíz, donde están las variables del tema: aquí se vuelven a poner. */}
          <View style={[{ flex: 1 }, vars(theme.nativewindVars)]}>
            <Pressable testID={BACKDROP_ID} accessibilityLabel="Cerrar el calendario" className="absolute inset-0" onPress={close} />
            <View
              testID={FLOATING_ID}
              className="absolute rounded-2xl border border-border bg-popover p-3 shadow-lg"
              style={{ ...panelPlace(anchor, height), left: Math.max(GAP, Math.min(anchor.right, width - GAP) - PANEL.width) }}
            >
              <MonthGrid
                value={value}
                initial={initial}
                min={min}
                max={max}
                onPick={(date) => {
                  close();
                  onPick(date);
                }}
              />
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}
