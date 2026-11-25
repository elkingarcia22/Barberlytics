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
        <Text size="xs" weight="semibold" tone="muted" className="uppercase tracking-wide">
          {eyebrow}
        </Text>
        <Heading level={2} className="tabular-nums">
          {title}
        </Heading>
        {lead && (
          <Text size="sm" tone="secondary">
            {lead}
          </Text>
        )}
      </div>
      {aside && <div className="shrink-0">{aside}</div>}
    </div>
  );
}

/** La tarjeta teñida que lleva todo. */
export function PanelCard({ testId, className, children }: { testId?: string; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("-mx-1 flex flex-col gap-4 rounded-2xl bg-gradient-to-b from-primary/15 via-primary/5 to-transparent p-3 sm:mx-0 sm:p-4", className)} data-testid={testId}>
      {children}
    </section>
  );
}
