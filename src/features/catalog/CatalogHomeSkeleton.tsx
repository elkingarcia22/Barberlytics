import { FilterTiles, MetricSummary, type MetricRowItem } from "@/components/blocks";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";

/** Una tarjeta del pulso tal como se verá: título, icono y tono; la cifra es la que espera. */
export type PulseSlot = Pick<MetricRowItem, "label" | "icon" | "tone">;

/** «Por atender» mientras llegan sus casos: la cabecera del acordeón, con icono, título y recuento. */
export function AttentionSkeleton() {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/60 p-card">
      <Skeleton className="size-9 shrink-0 rounded-lg" />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <Skeleton className="h-4 w-48 max-w-full" />
        <Skeleton className="h-3 w-72 max-w-full" />
      </div>
      <Skeleton className="h-5 w-8 rounded-full" />
    </div>
  );
}

export interface CatalogHomeSkeletonProps {
  /** El pulso de la pantalla. Sin él (quien no ve dinero en Productos), no se pinta la fila. */
  pulse?: readonly PulseSlot[];
  /** Filas de la lista: las de una página. */
  rows: number;
  label: string;
  /** El título de las fichas de categoría: se sabe antes que ellas. */
  categoriesTitle: string;
  "data-testid"?: string;
}

/**
 * La portada de Servicios o Productos mientras llega el catálogo: categorías, pulso, «Por atender» y la lista con su cabecera,
 * en el orden y con el alto de lo que va a llegar.
 */
export function CatalogHomeSkeleton({ pulse, rows, label, categoriesTitle, "data-testid": testId }: CatalogHomeSkeletonProps) {
  return (
    <div className="flex flex-col gap-section" data-testid={testId}>
      <FilterTiles loading title={categoriesTitle} label={label} items={[]} value="" onChange={() => undefined} />
      {pulse && pulse.length > 0 && <MetricSummary phone="none" loading label={label} items={pulse} />}
      <LoadingRegion label={label} className="flex flex-col gap-section">
        <AttentionSkeleton />
        <SkeletonTable rows={rows} columns={5} />
      </LoadingRegion>
    </div>
  );
}
