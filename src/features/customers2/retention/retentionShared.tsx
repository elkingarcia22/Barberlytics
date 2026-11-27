import * as React from "react";
import { cn } from "@/lib/utils";
import { SectionHeader } from "@/components/utility";

/** Un bloque de la pantalla como los de la ficha: un título liviano, una línea que dice qué responde y sus piezas debajo. */
export function RetentionSection({ title, description, children, testId }: { title: string; description?: string; children: React.ReactNode; testId?: string }) {
  return (
    <section className="flex flex-col gap-stack" aria-label={title} data-testid={testId}>
      <SectionHeader title={title} description={description} className="border-0 pb-0" />
      {children}
    </section>
  );
}

/** La tarjeta de la pantalla: el título con el acento de las tarjetas de cifras de la ficha y, a la derecha, lo que acompañe. */
export function RetentionCard({ title, description, aside, children, className, testId }: { title: string; description?: string; aside?: React.ReactNode; children: React.ReactNode; className?: string; testId?: string }) {
  const id = React.useId();
  return (
    <section className={cn("flex min-w-0 flex-col gap-4 rounded-2xl border border-border/60 bg-surface p-card shadow-card", className)} aria-labelledby={id} data-testid={testId}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h3 id={id} className="flex items-center gap-inline text-sm font-semibold text-text-primary">
            <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
            {title}
          </h3>
          {description && <p className="text-xs text-text-muted">{description}</p>}
        </div>
        {aside}
      </div>
      {children}
    </section>
  );
}
