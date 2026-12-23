import * as React from "react";

import { Avatar } from "~/vaho/data-display";
import { ListItem, ListSection } from "~/vaho/lists";
import type { MenuItem } from "~/vaho/overlays";
import { ActionSheetPanel } from "~/vaho/overlays/ActionSheetPanel";

import { PhoneFrame } from "./PhoneFrame";

const noop = () => undefined;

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
    <PhoneFrame
      behind={
        children ?? (
          <ListSection>
            <ListItem leading={<Avatar name="Andrés Gómez" />} title="Andrés Gómez" description="Corte y barba · 10:30" separator={false} />
          </ListSection>
        )
      }
    >
      <ActionSheetPanel request={{ title, options }} onClose={noop} />
    </PhoneFrame>
  );
}
