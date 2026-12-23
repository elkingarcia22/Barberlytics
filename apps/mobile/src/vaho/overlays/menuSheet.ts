import { useActionSheet } from "./ActionSheetProvider";
import type { MenuItem } from "./menuTypes";

/**
 * Android y web: abre una lista de `MenuItem` en la hoja de acciones. Un submenú abre una segunda
 * hoja con su nombre de título. Lo comparten el «⋯» (`Menu`) y la pulsación larga (`ContextMenu`).
 */
export function useMenuSheet(onSelect: (id: string) => void): (items: readonly MenuItem[], title?: string) => void {
  const { show } = useActionSheet();
  const open = (list: readonly MenuItem[], heading?: string): void =>
    show({
      title: heading,
      options: list.map((item) => ({
        label: item.label,
        checked: item.checked,
        opens: Boolean(item.children?.length),
        destructive: item.destructive,
        disabled: item.disabled,
        onPress: () => (item.children?.length ? open(item.children, item.label) : onSelect(item.id)),
      })),
    });
  return open;
}
