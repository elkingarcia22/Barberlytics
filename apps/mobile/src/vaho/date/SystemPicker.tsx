import { vars } from "nativewind";
import * as React from "react";
import { Modal, Pressable, useWindowDimensions, View } from "react-native";

import { useVahoTheme } from "~/vaho/theme";

import { MonthGrid } from "./MonthGrid";
import { PickButton } from "./PickButton";
import type { SystemPickerProps } from "./pickerTypes";

interface Anchor {
  bottom: number;
  right: number;
}

const GAP = 8;
/** Lo que mide el calendario con seis semanas: para saber si cabe debajo de la pastilla. */
const PANEL = { width: 306, height: 346 };

/** Web (Expo web y la doc): la pastilla abre el mes de Vaho debajo, como el globo compacto de iOS. */
export function SystemPicker(props: SystemPickerProps) {
  const { value, initial, min, max, onPick, label } = props;
  const { theme } = useVahoTheme();
  const { height, width } = useWindowDimensions();
  const trigger = React.useRef<React.ComponentRef<typeof View>>(null);
  const [anchor, setAnchor] = React.useState<Anchor | null>(null);
  const open = () => trigger.current?.measureInWindow((x, y, w, h) => setAnchor({ bottom: y + h, right: x + w }));
  const close = () => setAnchor(null);
  return (
    <View ref={trigger}>
      <PickButton {...props} onPress={open} />
      {anchor ? (
        <Modal transparent visible animationType="fade" onRequestClose={close} aria-label={label}>
          {/* El Modal sale de la raíz, donde están las variables del tema: aquí se vuelven a poner. */}
          <View style={[{ flex: 1 }, vars(theme.nativewindVars)]}>
            <Pressable accessibilityLabel="Cerrar el calendario" className="absolute inset-0" onPress={close} />
            <View
              className="absolute rounded-2xl border border-border bg-popover p-3 shadow-lg"
              style={{ top: Math.max(GAP, Math.min(anchor.bottom + GAP, height - PANEL.height - GAP)), left: Math.max(GAP, Math.min(anchor.right, width - GAP) - PANEL.width) }}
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
