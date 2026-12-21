import * as React from "react";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";

import { useActionSheet } from "./ActionSheetProvider";
import { DEFAULT_MENU_LABEL, itemLabel, type MenuItem, type MenuProps } from "./menuTypes";

/**
 * Android y web: el «⋯» de Vaho abre la hoja de acciones (en Android, la hoja inferior de Material,
 * que Material 3 admite para una lista de acciones). Un submenú abre una segunda hoja con su nombre.
 * iOS tiene su archivo: el menú del sistema anclado al botón.
 */
export function Menu({ items, onSelect, accessibilityLabel = DEFAULT_MENU_LABEL, title }: MenuProps) {
  const { show } = useActionSheet();
  const open = (list: readonly MenuItem[], heading?: string) =>
    show({
      title: heading,
      options: list.map((item) => ({
        label: item.children?.length ? `${item.label}…` : itemLabel(item),
        destructive: item.destructive,
        disabled: item.disabled,
        onPress: () => (item.children?.length ? open(item.children, item.label) : onSelect(item.id)),
      })),
    });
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
