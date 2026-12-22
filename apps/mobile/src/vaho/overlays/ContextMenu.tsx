import * as React from "react";

import { haptic } from "~/vaho/haptics/haptics";

import { useMenuSheet } from "./menuSheet";
import type { ContextMenuProps } from "./menuTypes";

/**
 * Android y web: la pulsación larga abre la hoja de acciones con el nombre de lo que se toca.
 * Android no tiene menú contextual con vista previa; Material usa la pulsación larga para seleccionar,
 * así que en una lista con selección (`DataList selectable`) no se envuelve la fila en esto.
 */
export function ContextMenu({ items, onSelect, title, children }: ContextMenuProps) {
  const open = useMenuSheet(onSelect);
  if (items.length === 0) return children;
  return React.cloneElement(children, {
    onLongPress: () => {
      haptic("selection");
      open(items, title);
    },
  });
}
