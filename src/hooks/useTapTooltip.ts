import * as React from "react";

/**
 * Dentro de una fila o un botón manda el toque de fuera: abre la fila, no el globo. Salvo que el disparador sea un
 * botón de verdad (la «i» de una `MetricCard` que se abre): ese toque es suyo.
 */
const isInsideControl = (node: Element): boolean =>
  !node.matches("button") &&
  Boolean(node.parentElement?.closest("a, button, [role=button], [role=link], [role=option], [role=checkbox]"));

export interface TapTooltip {
  /** Van en `Tooltip`. */
  rootProps: { open: boolean; onOpenChange: (open: boolean) => void };
  /** Van en `TooltipTrigger`. */
  triggerProps: { onPointerDown: (event: React.PointerEvent) => void; onClick: (event: React.MouseEvent) => void };
}

/**
 * Un globo que también se abre con el dedo. Radix lo abre al pasar el puntero o con el foco, y con el dedo no hay
 * ninguno de los dos: lo que solo se cuenta ahí no se podía leer en un teléfono. Con esto, un toque lo abre y tocar
 * fuera lo cierra; con ratón y teclado sigue igual.
 *
 * Es para lo que se toca solo para leer (el «?» de una cifra, una celda). Si el toque ya hace otra cosa, no va.
 */
export function useTapTooltip(): TapTooltip {
  const [open, setOpen] = React.useState(false);
  const isTouch = React.useRef(false);
  return {
    rootProps: { open, onOpenChange: setOpen },
    triggerProps: {
      onPointerDown: (event) => {
        isTouch.current = event.pointerType === "touch" || event.pointerType === "pen";
      },
      onClick: (event) => {
        if (!isTouch.current || isInsideControl(event.currentTarget)) return;
        // Radix cierra el globo con cada clic: sin esto se abriría y se cerraría en el mismo toque.
        event.preventDefault();
        setOpen(true);
      },
    },
  };
}
