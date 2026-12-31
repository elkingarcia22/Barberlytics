import type * as React from "react";
import { useAppT } from "@/app/i18n";
import { FilterBar } from "@/components/filters";
import { LoadingRegion } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";

interface MetricsFilterCardProps {
  /** El selector de la vista: va primero. */
  menu?: React.ReactNode;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  testId?: string;
}

/**
 * Los filtros de Métricas en escritorio, iguales en todas las vistas: una tarjeta con el título a la izquierda y, a la
 * derecha, la vista y sus filtros. Desde `xl` los campos ceden ancho antes de bajar a otra línea.
 */
export function MetricsFilterCard({ menu, children, actions, testId }: MetricsFilterCardProps) {
  const t = useAppT();
  return (
    <FilterBar
      aria-label={t("book.met.filters.label")}
      title={t("calendar.filters.button")}
      data-testid={testId}
      filters={
        <div className="flex w-full flex-wrap items-center gap-2 sm:justify-end xl:flex-nowrap">
          {menu}
          {children}
        </div>
      }
      actions={actions}
    />
  );
}

/** La tarjeta mientras llegan los datos: la vista ya se puede cambiar; lo demás va en silueta. */
export function MetricsFilterCardLoading({ menu }: { menu?: React.ReactNode }) {
  return (
    <MetricsFilterCard menu={menu}>
      <LoadingRegion className="flex min-w-0 items-center gap-2">
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-10 w-44" />
        <Skeleton className="h-10 w-28" />
      </LoadingRegion>
    </MetricsFilterCard>
  );
}
