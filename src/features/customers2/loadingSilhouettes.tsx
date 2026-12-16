import { PanelHeading } from "@/components/charts";
import { LoadingRegion, SkeletonForm, SkeletonList } from "@/components/feedback";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { InfoCard } from "@/features/team/teamShared";

/*
 * Siluetas de carga que el kit (`@/components/feedback`) no trae, armadas con sus piezas y con el marco real
 * de lo que va a llegar: cambia el contenido, no la caja.
 */

/** Anchos de las barras de una `BarList` mientras carga: de la más larga a la más corta, como llegan ordenadas. */
const BAR_WIDTHS = ["w-full", "w-4/5", "w-3/5", "w-2/5", "w-1/4"] as const;
/** Anchos de los filtros de una fila de filtros (fecha y selects). */
const FILTER_WIDTHS = ["w-40", "w-52", "w-52", "w-44"] as const;

/**
 * La silueta de un `AttentionCenter` cerrado mientras llegan sus temas: el chip del tono, las dos líneas
 * (título y detalle) y el «Ver» al final.
 */
export function AttentionCenterSkeleton({ className }: { className?: string }) {
  return (
    <LoadingRegion className={className}>
      <Card className="px-card">
        <SkeletonList rows={1} />
      </Card>
    </LoadingRegion>
  );
}

/** Una `BarList` con su título mientras llegan las filas: nombre, barra y cifra. */
export function BarListSkeleton({ title, description, rows = BAR_WIDTHS.length, className }: { title: string; description?: string; rows?: number; className?: string }) {
  return (
    <Card className={cn("flex flex-col gap-stack p-card", className)}>
      <PanelHeading title={title} description={description} />
      <LoadingRegion className="flex flex-col gap-2.5">
        {BAR_WIDTHS.slice(0, rows).map((width) => (
          <div key={width} className="grid grid-cols-[minmax(0,7.5rem)_minmax(3rem,1fr)_auto] items-center gap-inline py-0.5">
            <Skeleton className="h-3.5 w-20" />
            <div className="h-1.5">
              <Skeleton className={cn("h-1.5 rounded-full", width)} />
            </div>
            <Skeleton className="h-3.5 w-10" />
          </div>
        ))}
      </LoadingRegion>
    </Card>
  );
}

/** La fila de filtros de arriba de una pantalla (fecha, motivo, responsable…) mientras llegan sus opciones. */
export function FilterRowSkeleton({ count = FILTER_WIDTHS.length, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("flex flex-wrap items-center gap-2", className)}>
      {FILTER_WIDTHS.slice(0, count).map((width, index) => (
        <Skeleton key={index} className={cn("h-9 rounded-lg max-sm:w-full", width)} />
      ))}
    </div>
  );
}

/**
 * Una tarjeta de la ficha (`InfoCard`) con su título mientras llega lo de dentro: filas de dato o de historial.
 * El título y la descripción ya se saben; solo el contenido espera.
 */
export function InfoCardSkeleton({ title, description, rows = 3, className }: { title: string; description?: string; rows?: number; className?: string }) {
  return (
    <InfoCard title={title} description={description} className={className}>
      <LoadingRegion>
        <SkeletonList rows={rows} avatar={false} />
      </LoadingRegion>
    </InfoCard>
  );
}

/**
 * El cuerpo de un cajón de configuración con pestañas mientras llega lo guardado: la tira de pestañas y, debajo, la
 * lista de reglas (`list`) o el formulario (`form`) de la pestaña que abre.
 */
export function TabbedDrawerSkeleton({ tabs = 2, body = "list", rows = 6, testId }: { tabs?: number; body?: "list" | "form"; rows?: number; testId?: string }) {
  return (
    <LoadingRegion className="flex flex-col gap-4" data-testid={testId}>
      <div className="flex gap-2">
        {Array.from({ length: tabs }, (_, index) => (
          <Skeleton key={index} className="h-9 w-28 rounded-lg" />
        ))}
      </div>
      {body === "form" ? <SkeletonForm fields={rows} /> : <SkeletonList rows={rows} avatar={false} />}
    </LoadingRegion>
  );
}
