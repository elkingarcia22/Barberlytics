import { useField } from "~/vaho/forms/Field";
import { haptic } from "~/vaho/haptics/haptics";
import { openSelection } from "./selectionStore";
import { usesMenu, type SelectOption, type SelectPresentation } from "./selectTypes";

/**
 * Select: elegir una opción (ola C). En móvil `select` y `single-select` son una sola pieza: en el
 * teléfono acaban en el mismo menú. Hasta 7 opciones de solo texto, el menú; desde 8 (o con foto o
 * detalle), la pantalla de selección, con buscador si pasan de 10. Android y web: la hoja de acciones
 * hace de menú; iOS tiene su archivo con el menú del sistema.
 */
export interface SelectProps<T extends string = string> {
  options: readonly SelectOption<T>[];
  value?: T | null;
  onValueChange?: (value: T) => void;
  placeholder?: string;
  /** El título de la pantalla de selección; si no, la etiqueta del Field. */
  title?: string;
  disabled?: boolean;
  readOnly?: boolean;
  "aria-invalid"?: boolean;
  "aria-label"?: string;
  searchPlaceholder?: string;
  emptyMessage?: string;
  /** Forzar el buscador (searchable-select). */
  searchable?: boolean;
  presentation?: SelectPresentation;
  /** Si ya se está dentro de una hoja, la pantalla sale como hoja grande. */
  inSheet?: boolean;
  className?: string;
}

export const DEFAULT_SELECT_PLACEHOLDER = "Elige una opción";

export function useSelectModel<T extends string>(props: SelectProps<T>) {
  const field = useField();
  const selected = props.options.find((o) => o.value === props.value);
  const title = props.title ?? field?.label?.replace(/, obligatorio$/, "") ?? props["aria-label"] ?? DEFAULT_SELECT_PLACEHOLDER;
  const choose = (value: string) => {
    if (value === props.value) return;
    haptic("selection");
    props.onValueChange?.(value as T);
  };
  const openScreen = () =>
    openSelection(
      {
        title,
        mode: "single",
        options: props.options,
        value: props.value ?? null,
        onValueChange: (v) => choose(v as string),
        searchPlaceholder: props.searchPlaceholder,
        emptyMessage: props.emptyMessage,
        search: props.searchable,
      },
      props.inSheet ? "sheet" : "push",
    );
  const asMenu = !props.searchable && usesMenu(props.options, props.presentation);
  return { selected, title, choose, openScreen, asMenu };
}

