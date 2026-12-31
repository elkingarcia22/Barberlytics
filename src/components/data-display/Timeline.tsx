import * as React from "react";
import { useCompactViewport } from "@/lib/viewport";
import { cn } from "@/lib/utils";

export type TimelineTone = "default" | "primary" | "positive" | "negative" | "warning";
export type TimelineAlign = "left" | "alternate";

const TimelineContext = React.createContext<{ align: TimelineAlign }>({ align: "left" });

export interface TimelineProps extends React.HTMLAttributes<HTMLOListElement> {
  /** `left` apila los eventos a la derecha de la línea; `alternate` los reparte a ambos lados. */
  align?: TimelineAlign;
}

/**
 * Timeline
 *
 * Lista ordenada de eventos sobre una línea vertical continua. Cada item dibuja
 * su propio tramo de línea (`before:`), de modo que el último se corta solo.
 */
export function Timeline({ align = "left", className, children, ...props }: TimelineProps) {
  return (
    <TimelineContext.Provider value={{ align }}>
      <ol data-align={align} className={cn("flex flex-col", className)} {...props}>
        {children}
      </ol>
    </TimelineContext.Provider>
  );
}

const DOT_BY_TONE: Record<TimelineTone, string> = {
  default: "border-border bg-surface text-text-muted",
  primary: "border-primary/30 bg-primary/10 text-primary",
  positive: "border-success/30 bg-success/10 text-success",
  negative: "border-destructive/30 bg-destructive/10 text-destructive",
  warning: "border-warning/30 bg-warning/10 text-warning",
};

export interface TimelineItemProps extends Omit<React.LiHTMLAttributes<HTMLLIElement>, "title"> {
  /** Icono de 12px dentro del punto. Sin icono se dibuja un punto sólido. */
  icon?: React.ReactNode;
  tone?: TimelineTone;
  title: React.ReactNode;
  /** Hora o fecha, alineada a la derecha del título. */
  time?: React.ReactNode;
  description?: React.ReactNode;
  /** Cuerpo opcional bajo la descripción: una tarjeta, una cita, adjuntos. */
  children?: React.ReactNode;
}

export function TimelineItem({ icon, tone = "default", title, time, description, children, className, ...props }: TimelineItemProps) {
  const { align } = React.useContext(TimelineContext);
  // A dos lados cada evento se queda con media pantalla y la fecha se salía: en el teléfono van todos a la derecha.
  const isCompact = useCompactViewport();
  const isAlternate = align === "alternate" && !isCompact;

  const dot = (
    <span
      aria-hidden
      className={cn("relative z-raised flex size-6 shrink-0 items-center justify-center rounded-full border [&>svg]:size-3", DOT_BY_TONE[tone])}
    >
      {icon ?? <span className="size-2 rounded-full bg-current" />}
    </span>
  );

  const body = (
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className={cn("flex items-baseline gap-3", isCompact && "flex-wrap gap-y-0", isAlternate ? "group-odd/item:flex-row-reverse" : "justify-between")}>
        <span className="text-sm font-medium text-text-primary">{title}</span>
        {time && <span className="shrink-0 text-ui tabular-nums text-text-muted">{time}</span>}
      </div>
      {description && <p className="text-ui leading-relaxed text-text-secondary">{description}</p>}
      {children && <div className="mt-1 text-sm text-text-primary">{children}</div>}
    </div>
  );

  if (isAlternate) {
    return (
      <li
        data-tone={tone}
        className={cn(
          "group/item relative grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] gap-x-4 pb-6 last:pb-0",
          "before:absolute before:bottom-0 before:left-1/2 before:top-6 before:w-px before:-translate-x-1/2 before:bg-border last:before:hidden",
          className
        )}
        {...props}
      >
        <div className="col-start-3 row-start-1 pt-0.5 group-odd/item:col-start-1 group-odd/item:text-right">{body}</div>
        <div className="col-start-2 row-start-1">{dot}</div>
      </li>
    );
  }

  return (
    <li
      data-tone={tone}
      className={cn(
        "relative flex gap-3 pb-6 last:pb-0",
        "before:absolute before:bottom-0 before:left-3 before:top-6 before:w-px before:-translate-x-1/2 before:bg-border last:before:hidden",
        className
      )}
      {...props}
    >
      {dot}
      <div className="min-w-0 flex-1 pt-0.5">{body}</div>
    </li>
  );
}
