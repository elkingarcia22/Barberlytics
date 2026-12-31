import { haptic } from "~/vaho/haptics/haptics";
import { useMenuSheet, type MenuItem } from "~/vaho/overlays";

export interface RowMenu {
  items: readonly MenuItem[];
  onSelect: (id: string) => void;
}

/** Mantener una fila de la lista abre lo mismo que mantener su tarjeta en la agenda. Sin nada que ofrecer, no hay gesto. */
export function useRowMenu(menu: RowMenu | undefined): ((title: string) => void) | undefined {
  const open = useMenuSheet((id) => menu?.onSelect(id));
  if (!menu?.items.length) return undefined;
  return (title) => {
    haptic("press");
    open(menu.items, title);
  };
}
