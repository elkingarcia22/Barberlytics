import * as React from "react";
import { useCompactViewport } from "@/lib/viewport";
import { cn } from "@/lib/utils";

/** El bloque en pantalla chica: recorta la línea de la primera fila, que cae justo fuera. */
const COMPACT_BLOCK = "overflow-hidden rounded-2xl border border-border/60 bg-surface";
/**
 * La línea entre filas, en pantalla chica: cuelga del texto y sin `left`, así empieza donde empieza él
 * aunque la fila lleve avatar, casilla o nada. Va un píxel por encima de su fila.
 */
const COMPACT_LINE = "before:absolute before:-top-px before:h-px before:w-screen before:bg-border/60 before:content-['']";

const ListItemGroupContext = React.createContext<"cards" | "plain" | null>(null);

export interface ListItemGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  /** En escritorio, filas sin borde: para listas dentro de una tarjeta o un panel. En pantalla chica no cambia nada. */
  plain?: boolean;
}

/**
 * ListItemGroup
 *
 * Contenedor de filas. En escritorio cada fila es su propia tarjeta (borde + radio), separadas por
 * espacio. Por debajo de 1024 px, como en la app: un solo bloque con borde y líneas entre filas, y la
 * línea empieza donde empieza el texto (docs/movil/REGLAS.md, regla 2).
 *
 * El grupo no pone margen lateral: llega hasta donde llegue su contenedor. El margen es de la pantalla.
 */
export function ListItemGroup({ plain = false, className, children, ...props }: ListItemGroupProps) {
  const compact = useCompactViewport();
  return (
    <ListItemGroupContext.Provider value={plain ? "plain" : "cards"}>
      <div role="list" data-slot="list-item-group" className={cn("flex flex-col", compact ? COMPACT_BLOCK : "gap-2", className)} {...props}>
        {children}
      </div>
    </ListItemGroupContext.Provider>
  );
}

export interface ListItemProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "onClick"> {
  /** Avatar, icono o IconTile a la izquierda. */
  leading?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Texto corto alineado a la derecha: una fecha, un contador. */
  meta?: React.ReactNode;
  /**
   * El estado de la fila, en una insignia. En escritorio va a la derecha, antes de los botones; en
   * pantalla chica baja al renglón de la descripción para que el nombre se lea entero.
   */
  badge?: React.ReactNode;
  /** Botones a la derecha. Quedan fuera del área clicable de la fila. */
  actions?: React.ReactNode;
  /** Convierte la fila en un enlace. */
  href?: string;
  /** Convierte la fila en un botón. Si hay `href`, gana el enlace. */
  onClick?: React.MouseEventHandler<HTMLElement>;
  selected?: boolean;
  size?: "sm" | "default";
}

const SIZE_CLASSES = {
  default: { row: "gap-3 py-3", padX: "px-4", title: "text-sm", description: "text-xs" },
  sm: { row: "gap-3 py-2", padX: "px-3", title: "text-[13px]", description: "text-xs" },
} as const;

/**
 * ListItem
 *
 * Fila de lista con `leading`, título, descripción, `meta` y acciones. Con `href`
 * u `onClick` la fila entera es clicable (enlace estirado) sin anidar controles:
 * las acciones quedan por encima del área del enlace.
 */
export function ListItem({
  leading,
  title,
  description,
  meta,
  badge,
  actions,
  href,
  onClick,
  selected = false,
  size = "default",
  className,
  ...props
}: ListItemProps) {
  const group = React.useContext(ListItemGroupContext);
  const isInGroup = group !== null;
  const isInteractive = Boolean(href || onClick);
  const sizing = SIZE_CLASSES[size];
  // Qué cede cuando no cabe todo: el nombre tiene dos renglones y se corta la descripción.
  const compact = useCompactViewport();
  const badgeBelow = compact && Boolean(badge);

  const text = (
    <span className={cn("flex min-w-0 flex-1 flex-col gap-1", compact && isInGroup && COMPACT_LINE)}>
      <span className={cn("font-medium leading-tight text-text-primary", compact ? "line-clamp-2 break-words" : "truncate", sizing.title)}>{title}</span>
      {(description || badgeBelow) && (
        // La descripción guarda 80 px como mínimo: si con la insignia no los tiene, la insignia baja un renglón.
        <span className={cn("flex min-w-0 items-center gap-x-2 gap-y-1", badgeBelow && "flex-wrap")}>
          {description && <span className={cn("min-w-0 truncate text-text-secondary", badgeBelow && "max-w-max flex-1 basis-20", sizing.description)}>{description}</span>}
          {badgeBelow && <span className="flex shrink-0 items-center gap-1">{badge}</span>}
        </span>
      )}
    </span>
  );

  const triggerClasses =
    "flex min-w-0 flex-1 items-center gap-3 text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none";

  return (
    <div
      role={isInGroup ? "listitem" : undefined}
      data-slot="list-item"
      data-selected={selected || undefined}
      data-interactive={isInteractive || undefined}
      className={cn(
        "group/list-item relative flex items-center transition-colors",
        sizing.row,
        sizing.padX,
        // En el bloque de pantalla chica la superficie y el borde son del grupo; la fila solo se tiñe al tocarla.
        !(compact && isInGroup) && "bg-surface",
        !compact && group === "cards" && "rounded-xl border border-border/60",
        isInteractive && "hover:bg-surface-subtle hover:border-border has-[[data-slot=list-item-trigger]:focus-visible]:ring-2 has-[[data-slot=list-item-trigger]:focus-visible]:ring-inset has-[[data-slot=list-item-trigger]:focus-visible]:ring-ring/50",
        selected && "bg-primary/5 before:absolute before:inset-y-2 before:left-0 before:w-0.5 before:rounded-full before:bg-primary",
        className
      )}
      {...props}
    >
      {href ? (
        <a href={href} data-slot="list-item-trigger" aria-current={selected ? "true" : undefined} onClick={onClick} className={triggerClasses}>
          {leading}
          {text}
        </a>
      ) : onClick ? (
        <button type="button" data-slot="list-item-trigger" aria-pressed={selected || undefined} onClick={onClick} className={triggerClasses}>
          {leading}
          {text}
        </button>
      ) : (
        <>
          {leading}
          {text}
        </>
      )}
      {/* El dato de la derecha no es un control: queda bajo el área clicable para que tocarlo también abra la fila. */}
      {meta && <span className="shrink-0 text-xs tabular-nums text-text-muted">{meta}</span>}
      {badge && !badgeBelow && <span className="flex shrink-0 items-center gap-1">{badge}</span>}
      {actions && <span className="relative z-10 flex shrink-0 items-center gap-1">{actions}</span>}
    </div>
  );
}
