import * as React from "react";

/** Lo que tarda la barra en recogerse al salir el puntero: el margen para volver a entrar sin que parpadee. */
const COLLAPSE_DELAY_MS = 150;

interface RailExpansionOptions {
  /** Sin auto-ocultar, o con algo elegido: abierta aunque el puntero no esté. */
  stayOpen: boolean;
  isBlocked: boolean;
  isDragging: boolean;
}

/**
 * Cuándo está abierta la barra flotante. La comparten la de las pantallas y la de los cajones.
 *
 * Los cambios de fuera (la preferencia, un bloqueo, un arrastre) la ajustan mientras se pinta y no en un efecto:
 * así no se ve un instante en el estado anterior. Mientras dura un arrastre sigue abierta, o el asa se quedaría
 * colgando sin nada debajo.
 */
export function useRailExpansion({ stayOpen, isBlocked, isDragging }: RailExpansionOptions) {
  const rest = isBlocked ? false : stayOpen;
  const [isExpanded, setIsExpanded] = React.useState(rest);
  const [seen, setSeen] = React.useState({ stayOpen, isBlocked, isDragging });
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  if (seen.stayOpen !== stayOpen || seen.isBlocked !== isBlocked || seen.isDragging !== isDragging) {
    setSeen({ stayOpen, isBlocked, isDragging });
    if (isDragging && !seen.isDragging) setIsExpanded(true);
    else if (seen.stayOpen !== stayOpen || seen.isBlocked !== isBlocked) setIsExpanded(rest);
  }

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
  };

  // Lo que quedara por recoger era de la situación anterior.
  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [stayOpen, isBlocked, isDragging]
  );

  const expand = () => {
    if (isBlocked) return;
    cancel();
    setIsExpanded(true);
  };

  const collapseSoon = () => {
    if (stayOpen || isBlocked || isDragging) return;
    cancel();
    timer.current = setTimeout(() => setIsExpanded(false), COLLAPSE_DELAY_MS);
  };

  return { isExpanded, expand, collapseSoon };
}
