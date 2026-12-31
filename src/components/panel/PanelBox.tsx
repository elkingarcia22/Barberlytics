import * as React from "react";
import { Text } from "@/components/typography";
import { cn } from "@/lib/utils";

/**
 * La caja neutra del panel: lo que va junto dentro de una página o una pregunta —los datos del contacto, las visitas, el
 * descuento de una venta, la cuenta—. El borde y el radio son los de `PanelField`, para que cajas y campos se lean
 * como una misma columna. Lo principal del panel va en `PanelCard`, no aquí.
 */

export type PanelBoxTone = "default" | "subtle" | "primary" | "warning";

const TONE: Record<PanelBoxTone, string> = {
  default: "border-border bg-surface",
  subtle: "border-border bg-surface-subtle",
  primary: "border-primary/30 bg-primary/5",
  warning: "border-warning/40 bg-warning/5",
};

export interface PanelBoxProps extends React.HTMLAttributes<HTMLElement> {
  /** La etiqueta: `ul` para una lista, `form` si se envía, `label` si toda la caja acciona su control. */
  as?: "div" | "section" | "ul" | "form" | "label";
  /** `subtle` para un resumen que no se edita (la cuenta), `primary` para lo que hay a favor, `warning` para lo que falta. */
  tone?: PanelBoxTone;
  /** Una lista: cada hijo es una fila con su separador y su relleno, y la caja no pone el suyo. */
  divided?: boolean;
}

export function PanelBox({ as: Tag = "div", tone = "default", divided = false, className, ...props }: PanelBoxProps) {
  // Las cinco etiquetas comparten los atributos de `HTMLElement`; el tipo de cada una pide los suyos.
  const Box = Tag as "div";
  return (
    <Box
      data-slot="panel-box"
      data-tone={tone}
      className={cn(
        "flex flex-col rounded-xl border max-lg:rounded-2xl",
        TONE[tone],
        divided ? "divide-y divide-border [&>*]:px-3 [&>*]:py-2.5 max-lg:[&>*]:px-4" : "gap-3 p-3 max-lg:p-4",
        className
      )}
      {...props}
    />
  );
}

export interface PanelBoxHeadProps {
  /** Un `IconTile` o una foto. */
  leading?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** A la derecha: quitarlo, un interruptor, un botón. */
  action?: React.ReactNode;
}

/** La primera línea de una caja: de qué es, su detalle y lo que se hace con ella. */
export function PanelBoxHead({ leading, title, description, action }: PanelBoxHeadProps) {
  return (
    <span className="flex items-center gap-3">
      {leading}
      <span className="flex min-w-0 flex-1 flex-col">
        <Text as="span" weight="medium">
          {title}
        </Text>
        {description && (
          <Text as="span" size="ui" tone="muted" tabular className="lg:line-clamp-1">
            {description}
          </Text>
        )}
      </span>
      {action && <span className="shrink-0">{action}</span>}
    </span>
  );
}
