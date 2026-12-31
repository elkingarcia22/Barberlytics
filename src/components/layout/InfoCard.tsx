import * as React from "react";
import { LoadingRegion, SkeletonList } from "@/components/feedback/Skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeader } from "@/components/utility/SectionHeader";
import { cn } from "@/lib/utils";

const CARD_CLASS = "rounded-2xl border border-border/60 bg-surface p-card shadow-card";

export interface InfoCardProps {
  title: string;
  description?: string;
  /** A la derecha del título: un botón, una insignia, «Ver detalle». */
  actions?: React.ReactNode;
  /**
   * El título de las tarjetas de un tablero: más pequeño y con la barra de acento de `MetricCard`,
   * para que cifras, gráficas y listas se lean como una misma familia.
   */
  accent?: boolean;
  className?: string;
  testId?: string;
  children: React.ReactNode;
}

/** Un bloque de datos con su título: las secciones de una ficha y las tarjetas de un tablero que no son una gráfica suelta. */
export function InfoCard({ title, description, actions, accent = false, className, testId, children }: InfoCardProps) {
  const id = React.useId();
  if (accent) {
    return (
      <section className={cn("flex min-w-0 flex-col gap-4", CARD_CLASS, className)} aria-labelledby={id} data-testid={testId}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1 lg:flex-1 lg:basis-48">
            <h3 id={id} className="flex items-center gap-inline text-sm font-semibold text-text-primary">
              <span aria-hidden className="h-4 w-[3px] shrink-0 rounded-full bg-primary" />
              {title}
            </h3>
            {description && <p className="text-ui text-text-muted lg:line-clamp-1">{description}</p>}
          </div>
          {actions}
        </div>
        {children}
      </section>
    );
  }
  return (
    <section className={cn(CARD_CLASS, className)} data-testid={testId}>
      <SectionHeader title={title} description={description} actions={actions} />
      <div className="mt-4">{children}</div>
    </section>
  );
}

export interface InfoCardSkeletonProps {
  /** Si el título ya se sabe, se pinta de verdad y solo espera el contenido. */
  title?: string;
  description?: string;
  rows?: number;
  className?: string;
  /** La silueta de dentro, cuando no son filas. */
  children?: React.ReactNode;
}

/** Una `InfoCard` mientras llega lo de dentro: cambia el contenido, no la caja. */
export function InfoCardSkeleton({ title, description, rows = 3, className, children }: InfoCardSkeletonProps) {
  const body = children ?? <SkeletonList rows={rows} avatar={false} />;
  if (title) {
    return (
      <InfoCard title={title} description={description} className={className}>
        <LoadingRegion>{body}</LoadingRegion>
      </InfoCard>
    );
  }
  return (
    <LoadingRegion className={cn(CARD_CLASS, className)}>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-4 w-44" />
        <Skeleton className="h-3 w-64 max-w-full" />
      </div>
      <div className="mt-4">{body}</div>
    </LoadingRegion>
  );
}

export type StatTone = "positive" | "warning" | "negative";

const STAT_TONE: Record<StatTone, string> = { positive: "text-success-text", warning: "text-warning-text", negative: "text-destructive-text" };

export interface StatProps {
  label: string;
  /** Un icono pequeño antes del nombre. */
  icon?: React.ReactNode;
  /** Con qué se compara o de qué se compone: «Suele tener 12». */
  hint?: string;
  /** Solo cuando la cifra es una noticia: algo por cobrar, citas perdidas. */
  tone?: StatTone;
  children: React.ReactNode;
}

/** Una cifra pequeña con su nombre, dentro de una tarjeta o un cajón. Para una fila de indicadores está `MetricCard`. */
export function Stat({ label, icon, hint, tone, children }: StatProps) {
  return (
    <div className="rounded-lg border border-border/60 bg-surface-subtle p-3">
      <p className="flex items-center gap-1 text-xs text-text-muted [&_svg]:size-3.5 [&_svg]:shrink-0">
        {icon}
        {label}
      </p>
      <p className={cn("text-sm font-semibold tabular-nums text-text-primary", tone && STAT_TONE[tone])}>{children}</p>
      {hint && <p className="text-ui text-text-muted lg:line-clamp-1">{hint}</p>}
    </div>
  );
}
