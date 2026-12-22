import * as React from "react";

import { openInlineList, type InlineListProps } from "./inlineList";
import { PanelField, type PanelFieldProps } from "./PanelField";

/**
 * PickerField: elegir una o varias opciones desde un panel (ola C). La fila es un `PanelField` y la lista,
 * la pantalla de selección: debajo del campo, con el teclado abierto, solo se verían dos opciones. En la
 * simple, `next` abre el campo que sigue; el `ref` trae `open()` para encadenarlos.
 */
export interface PickerFieldProps {
  field: Omit<PanelFieldProps, "onOpen">;
  /** La lista que se abre: opciones, lo elegido, el buscador y el pie con lo que suma. */
  list: Omit<InlineListProps, "next">;
  /** Lo que sigue al elegir: `() => barbero.current?.open()`. */
  next?: () => void;
}

export interface PickerFieldHandle {
  open: () => void;
}

export const PickerField = React.forwardRef<PickerFieldHandle, PickerFieldProps>(function PickerField({ field, list, next }, ref) {
  const open = () => {
    if (!field.locked) openInlineList({ ...list, next });
  };
  React.useImperativeHandle(ref, () => ({ open }));
  return <PanelField {...field} onOpen={open} />;
});
