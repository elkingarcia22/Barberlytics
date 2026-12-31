import type * as React from "react";
import { Heading, Text } from "@/components/typography";
import { cn } from "@/lib/utils";

/**
 * La tarjeta teñida del panel —la de «Crear cita», las ventas y la fila sin cita—: arriba un rótulo, lo que va
 * quedando en grande y una línea de contexto (`PanelCardHead`); debajo, sus preguntas y campos.
 */

/** La cabecera de la tarjeta: qué es, lo que va quedando (grande) y una línea de contexto. */
export function PanelCardHead({ eyebrow, title, lead, aside }: { eyebrow: string; title: React.ReactNode; lead?: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Text variant="eyebrow">
          {eyebrow}
        </Text>
        <Heading level={2} className="tabular-nums">
          {title}
        </Heading>
        {lead && (
          <Text size="sm" tone="secondary" className="lg:line-clamp-1">
            {lead}
          </Text>
        )}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}

/** El color del tinte: el del momento de lo que se cuenta (una cita tarde, por cobrar, pagada…). */
export type PanelCardTone = "primary" | "info" | "success" | "warning" | "danger";

const PANEL_TINT: Record<PanelCardTone, string> = {
  primary: "from-primary/15 via-primary/5",
  info: "from-info/15 via-info/5",
  success: "from-success/15 via-success/5",
  warning: "from-warning/15 via-warning/5",
  danger: "from-destructive/15 via-destructive/5",
};

/** La tarjeta teñida que lleva todo. `tone` cambia el tinte según el momento; `primary` por defecto.
 * Dentro de un panel lateral o de un cajón no pinta caja: el tinte lo lleva el contenedor entero (`atmosphere.css`). */
export function PanelCard({ testId, tone = "primary", className, children }: { testId?: string; tone?: PanelCardTone; className?: string; children: React.ReactNode }) {
  return (
    <section data-slot="panel-card" data-tone={tone} className={cn("flex flex-col gap-4 rounded-2xl bg-gradient-to-b to-transparent p-4", PANEL_TINT[tone], className)} data-testid={testId}>
      {children}
    </section>
  );
}
