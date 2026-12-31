import * as React from "react";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";

import { useMenuSheet } from "./menuSheet";
import { DEFAULT_MENU_LABEL, type MenuProps } from "./menuTypes";

/**
 * Android y web: el «⋯» de Vaho abre la hoja de acciones (en Android, la hoja inferior de Material,
 * que Material 3 admite para una lista de acciones). Un submenú abre una segunda hoja con su nombre.
 * iOS tiene su archivo: el menú del sistema anclado al botón.
 */
export function Menu({ items, onSelect, "aria-label": accessibilityLabel = DEFAULT_MENU_LABEL, title }: MenuProps) {
  const open = useMenuSheet(onSelect);
  return (
    <VahoPressable
      role="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => open(items, title)}
      visualSize={{ height: 36 }}
      className="h-9 w-9 items-center justify-center rounded-full"
      pressedClassName="active:bg-muted"
    >
      <ThemaIcon name="more" size="sm" />
    </VahoPressable>
  );
}
