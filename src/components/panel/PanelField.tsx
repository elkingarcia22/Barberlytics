import * as React from "react";
import { Text } from "@/components/typography";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";
import { InsidePanelField } from "./InlineList";

/**
 * El campo del panel: se lee como un select con foto —el nombre del campo, lo elegido y un detalle— y al tocarlo abre
 * su lista en la misma tarjeta (`InlineList` como `children`). Es la pieza de «Crear cita» y del panel de la cita; también de la ficha del
 * cliente, para que todo se lea igual.
 */

/** La tarjeta: el campo arriba y, abierta, su lista debajo. `overflow-clip` recorta sin crear otro scroll. */
const CARD = "w-full scroll-mt-12 overflow-clip rounded-xl border border-input bg-surface shadow-sm transition-colors duration-fast hover:border-primary/50";
/** Solo la que está abierta lleva el filo de marca: en reposo, todas neutras. */
const CARD_OPEN = "border-primary/60";
/** Parte de la ventana a partir de la que una tarjeta abierta ya no cabe con lo que la rodea. */
const TALL_SHARE = 0.5;
const TRIGGER =
  "group flex min-h-16 w-full items-center gap-3 rounded-[inherit] px-3 py-2.5 text-left outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50 aria-expanded:rounded-b-none aria-expanded:bg-[linear-gradient(hsl(var(--primary)/0.06),hsl(var(--primary)/0.06))]";

export interface PanelFieldProps {
  /** El nombre del campo, encima de lo elegido: «Servicios». */
  eyebrow: string;
  value: string;
  /** Lo que se lee mientras no hay nada elegido (`value` vacío): «Elige el cliente». */
  placeholder?: string;
  detail?: string;
  imageUrl?: string | null;
  icon?: IconName;
  leading?: React.ReactNode;
  /** Foto redonda: es una persona. */
  round?: boolean;
  open?: boolean;
  onOpen?: () => void;
  /** Ya no se puede cambiar (la cita ya ingresó): sin flecha, con candado y su porqué. */
  locked?: boolean;
  lockedHint?: string;
  /**
   * Una acción a la derecha del campo cuando no se abre (sin `onOpen`): lo que se hace con ese dato —«Ver historial»,
   * «Agregar»—. Va aparte del campo, así el campo sigue leyéndose como dato y no como botón.
   */
  action?: React.ReactNode;
  /** Lo que se abre, dentro de la misma tarjeta. Solo se pinta con `open`. */
  children?: React.ReactNode;
  testId?: string;
}

/** El campo de la reserva: foto, nombre del campo, lo elegido y un detalle; abre su lista. */
export function PanelField({ eyebrow, value, placeholder, detail, imageUrl, icon = "scissors", leading, round = false, open = false, onOpen, locked = false, lockedHint, action, children, testId }: PanelFieldProps) {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const isExpanded = open && Boolean(children) && !locked;
  // Al abrirse, la tarjeta entera se lleva a la vista: lo que se elige queda bajo su campo.
  React.useEffect(() => {
    const card = cardRef.current;
    if (!isExpanded || !card) return;
    // Si no cabe entera, manda su cabecera: con `nearest` una lista larga podía quedar abierta por la mitad.
    const isTall = card.offsetHeight > window.innerHeight * TALL_SHARE;
    card.scrollIntoView({ block: isTall ? "start" : "nearest", behavior: "smooth" });
  }, [isExpanded]);
  const empty = !value && Boolean(placeholder);
  // Si no se abre, lo que se corta no se puede leer en otro sitio (una dirección, un correo): baja de línea.
  const isReadOnly = locked || !onOpen;
  const body = (
    <>
      {leading ?? <IconTile size="md" shape={round ? "circle" : "rounded"} src={imageUrl ?? undefined} icon={<ThemaIcon name={icon} />} tone={empty ? "neutral" : "primary"} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <Text as="span" size="ui" tone="muted" truncate>
          {eyebrow}
        </Text>
        <Text as="span" weight={empty ? undefined : "medium"} tone={empty ? "muted" : undefined} truncate={!isReadOnly} className={isReadOnly ? "break-words" : undefined}>
          {empty ? placeholder : value}
        </Text>
        {(locked ? lockedHint : detail) && (
          <Text as="span" size="ui" tone="muted" tabular truncate={!isReadOnly} className={isReadOnly ? "break-words" : undefined}>
            {locked ? lockedHint : detail}
          </Text>
        )}
      </span>
    </>
  );
  if (isReadOnly) {
    return (
      <div className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-input bg-surface px-3 py-2.5" data-testid={testId} data-locked={locked || undefined}>
        {body}
        {locked && <ThemaIcon name="lock" size="sm" tone="muted" className="shrink-0" />}
        {!locked && action}
      </div>
    );
  }
  return (
    <div ref={cardRef} className={cn(CARD, open && CARD_OPEN)}>
      <button type="button" aria-expanded={open} onClick={onOpen} data-testid={testId} className={TRIGGER}>
        {body}
        <ThemaIcon name="chevronDown" size="sm" tone="muted" className="shrink-0 transition-transform duration-fast group-aria-expanded:rotate-180" />
      </button>
      {isExpanded && (
        <div className="border-t border-border motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-moderate">
          <InsidePanelField.Provider value>{children}</InsidePanelField.Provider>
        </div>
      )}
    </div>
  );
}

