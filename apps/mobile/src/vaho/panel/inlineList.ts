import { openSelection, type SelectionRequest } from "~/vaho/selection";

/**
 * InlineList: la lista de un `PanelField` (ola G). En la web se abre debajo de su campo; aquí es la
 * pantalla de selección de Vaho. En la simple, tocar elige y vuelve; en la múltiple, cada toque guarda.
 */
export interface InlineListProps extends Omit<SelectionRequest, "mode"> {
  multiple?: boolean;
  /** Si ya se está dentro de una hoja o un modal, la lista sale como hoja. */
  inSheet?: boolean;
}

export function openInlineList({ multiple = false, inSheet = false, ...request }: InlineListProps): void {
  openSelection({ ...request, mode: multiple ? "multiple" : "single" }, inSheet ? "sheet" : "push");
}
