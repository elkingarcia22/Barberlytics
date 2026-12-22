import type * as React from "react";


/**
 * Menu: las acciones secundarias de algo («⋯»). La misma lista en las tres plataformas; cada una
 * la presenta a su modo (ola A, `dropdown-menu`). Se van del de la web: atajos de teclado, `inset`,
 * `align`, `side` y el resaltado: en el teléfono no hay teclado ni hover.
 */
export interface MenuItem {
  id: string;
  /** El verbo de la acción («Reagendar», «Cancelar la cita»). */
  label: string;
  destructive?: boolean;
  disabled?: boolean;
  /** Una opción que se prende y se apaga, o la elegida de un grupo. */
  checked?: boolean;
  /** Un submenú, de un solo nivel. */
  children?: readonly MenuItem[];
}

export interface MenuProps {
  items: readonly MenuItem[];
  onSelect: (id: string) => void;
  /** El nombre del disparador para el lector. Por defecto «Más acciones». */
  accessibilityLabel?: string;
  /** Lo que se ve encima de las opciones (en iOS, el título del menú). */
  title?: string;
}

export const DEFAULT_MENU_LABEL = "Más acciones";
/** La marca de lo elegido donde el sistema no la dibuja (la hoja de acciones). */
export const CHECK_MARK = "✓";

export function itemLabel(item: MenuItem): string {
  return item.checked ? `${item.label}  ${CHECK_MARK}` : item.label;
}

/**
 * ContextMenu: mantener pulsado algo para actuar sin abrirlo (`context-menu`, `row-context-menu`).
 * Es un atajo: cada acción debe estar también a la vista (el «⋯», la ficha), como pide la HIG.
 */
export interface ContextMenuProps {
  items: readonly MenuItem[];
  onSelect: (id: string) => void;
  /** El título de la hoja en Android y en la web («Carlos Pérez»). */
  title?: string;
  /** Solo iOS: lo que se ve encima del menú. Sin él, el sistema agranda la propia fila. */
  preview?: React.ReactElement;
  /**
   * Un solo elemento que acepte `onLongPress` (una `ListItem`, un `VahoPressable`). En Android y en
   * la web, la pulsación larga se le pasa a él; en iOS lo envuelve el menú del sistema.
   */
  children: React.ReactElement<{ onLongPress?: () => void }>;
}
