import { MetricCard, type MetricTone } from "@/components/charts";
import { LoadingRegion, SkeletonTable } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import type { IconName } from "@/icons";

/** Una tarjeta del pulso tal como se verá: título, icono y tono; la cifra es la que espera. */
export interface PulseSlot {
  label: string;
  icon: IconName;
  tone: MetricTone;
}

/** La fila de indicadores mientras carga: las mismas tarjetas, con su título, y el número en skeleton. */
export function PulseSkeleton({ slots }: { slots: readonly PulseSlot[] }) {
  return (
    <div className="grid gap-stack lg:grid-cols-3">
      {slots.map((slot) => (
        <MetricCard key={slot.label} label={slot.label} icon={slot.icon} tone={slot.tone} value="" loading />
      ))}
    </div>
  );
}

const TILE_COUNT = 6;
const TILES = Array.from({ length: TILE_COUNT }, (_, index) => index);

/** La fila de categorías (tiles compactas) mientras llega el catálogo. */
function CategoryTilesSkeleton() {
  return (
    <div className="flex flex-col gap-stack">
      <Skeleton className="h-4 w-28" />
      <div className="-mx-1 flex gap-stack overflow-hidden px-1 sm:mx-0 sm:grid sm:grid-cols-3 sm:p-0 xl:grid-cols-6">
        {TILES.map((index) => (
          <div key={index} className="flex w-44 shrink-0 items-center gap-2 rounded-xl border border-border/60 p-2 sm:w-auto">
            <Skeleton className="size-6 rounded-md" />
            <Skeleton className="h-3.5 flex-1" />
            <Skeleton className="h-4 w-6 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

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
  "data-testid"?: string;
}

/**
 * La portada de Servicios o Productos mientras llega el catálogo: categorías, pulso, «Por atender» y la lista con su cabecera,
 * en el orden y con el alto de lo que va a llegar.
 */
export function CatalogHomeSkeleton({ pulse, rows, label, "data-testid": testId }: CatalogHomeSkeletonProps) {
  return (
    <div className="flex flex-col gap-section" data-testid={testId}>
      <LoadingRegion label={label}>
        <CategoryTilesSkeleton />
      </LoadingRegion>
      {pulse && pulse.length > 0 && <PulseSkeleton slots={pulse} />}
      <LoadingRegion label={label} className="flex flex-col gap-section">
        <AttentionSkeleton />
        <SkeletonTable rows={rows} columns={5} />
      </LoadingRegion>
    </div>
  );
}
