import * as React from "react";
import { View } from "react-native";

import { Avatar } from "~/vaho/data-display";
import { ListItem, ListSection } from "~/vaho/lists";
import type { MenuItem } from "~/vaho/overlays";
import { ActionSheetPanel } from "~/vaho/overlays/ActionSheetPanel";

const noop = () => undefined;

/** Lo mínimo que mide: así el teléfono no cambia de alto al pasar de una muestra a otra. */
const PHONE_MIN_HEIGHT = 480;

interface SheetPhoneProps {
  title: string;
  items: readonly MenuItem[];
  /** Lo que hay en la pantalla detrás de la hoja. Sin él, la fila de una cita. */
  children?: React.ReactNode;
}

/**
 * Un teléfono con la hoja ya arriba, para las muestras de la doc. Está quieta: no se cierra ni avisa de que hay algo
 * abierto, así que se queda dentro de su tarjeta.
 */
export function SheetPhone({ title, items, children }: SheetPhoneProps) {
  const options = items.map((item) => ({ label: item.label, checked: item.checked, opens: Boolean(item.children?.length), destructive: item.destructive, disabled: item.disabled, onPress: noop }));
  return (
    <View className="justify-between overflow-hidden rounded-[36px] border border-border-strong bg-background" style={{ minHeight: PHONE_MIN_HEIGHT }}>
      <View className="p-4 pb-8 pt-9">
        {children ?? (
          <ListSection>
            <ListItem leading={<Avatar name="Andrés Gómez" />} title="Andrés Gómez" description="Corte y barba · 10:30" separator={false} />
          </ListSection>
        )}
      </View>
      <View pointerEvents="none" className="absolute inset-0 bg-black/40" />
      <View className="absolute left-0 right-0 top-3 items-center" pointerEvents="none">
        <View className="h-1.5 w-20 rounded-full bg-border-strong" />
      </View>
      <ActionSheetPanel request={{ title, options }} onClose={noop} />
    </View>
  );
}
