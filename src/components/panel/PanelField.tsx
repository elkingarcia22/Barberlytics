import { Text } from "@/components/typography";
import { IconTile } from "@/components/utility/IconTile";
import { ThemaIcon, type IconName } from "@/icons";
import { cn } from "@/lib/utils";

/**
 * El campo del panel: se lee como un select con foto —el nombre del campo, lo elegido y un detalle— y al tocarlo abre
 * su lista en su sitio (`InlineList`). Es la pieza de «Crear cita» y del panel de la cita; también de la ficha del
 * cliente, para que todo se lea igual.
 */

const FIELD_BASE =
  "group w-full rounded-xl border border-input bg-surface text-left shadow-xs outline-none transition-[border-color,box-shadow,background-color] duration-fast hover:border-primary/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";
/** Solo la que está abierta lleva el filo y el tinte de marca: en reposo, todas neutras. */
const FIELD_OPEN = "aria-expanded:border-primary/60 aria-expanded:bg-[linear-gradient(hsl(var(--primary)/0.06),hsl(var(--primary)/0.06))]";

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
  testId?: string;
}

/** El campo de la reserva: foto, nombre del campo, lo elegido y un detalle; abre su lista. */
export function PanelField({ eyebrow, value, placeholder, detail, imageUrl, icon = "scissors", leading, round = false, open = false, onOpen, locked = false, lockedHint, action, testId }: PanelFieldProps) {
  const empty = !value && Boolean(placeholder);
  const body = (
    <>
      {leading ?? <IconTile size="md" shape={round ? "circle" : "rounded"} src={imageUrl ?? undefined} icon={<ThemaIcon name={icon} />} tone={empty ? "neutral" : "primary"} />}
      <span className="flex min-w-0 flex-1 flex-col">
        <Text as="span" size="xs" tone="muted" truncate>
          {eyebrow}
        </Text>
        <Text as="span" weight={empty ? undefined : "medium"} tone={empty ? "muted" : undefined} truncate>
          {empty ? placeholder : value}
        </Text>
        {(locked ? lockedHint : detail) && (
          <Text as="span" size="xs" tone="muted" tabular truncate>
            {locked ? lockedHint : detail}
          </Text>
        )}
      </span>
    </>
  );
  if (locked || !onOpen) {
    return (
      <div className="flex min-h-16 w-full items-center gap-3 rounded-xl border border-input bg-surface px-3 py-2.5" data-testid={testId} data-locked={locked || undefined}>
        {body}
        {locked && <ThemaIcon name="lock" size="sm" tone="muted" className="shrink-0" />}
        {!locked && action}
      </div>
    );
  }
  return (
    <button type="button" aria-expanded={open} onClick={onOpen} data-testid={testId} className={cn(FIELD_BASE, FIELD_OPEN, "flex min-h-16 items-center gap-3 px-3 py-2.5")}>
      {body}
      <ThemaIcon name="chevronDown" size="sm" tone="muted" className="shrink-0 transition-transform duration-fast group-aria-expanded:rotate-180" />
    </button>
  );
}

