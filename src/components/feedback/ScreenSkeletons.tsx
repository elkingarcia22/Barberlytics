import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { LoadingRegion, SkeletonForm, SkeletonList } from "./Skeletons";

/*
 * Siluetas de trozos de pantalla, armadas con las piezas del kit y con el marco real de lo que va a
 * llegar: cambia el contenido, no la caja.
 */

/** Anchos de los filtros de una fila de filtros (fecha y selects). */
const FILTER_WIDTHS = ["w-40", "w-52", "w-52", "w-44"] as const;

/**
 * La silueta de un `AttentionCenter` cerrado mientras llegan sus temas: el chip del tono, las dos líneas
 * (título y detalle) y el «Ver» al final.
 */
export function SkeletonAttentionCenter({ className }: { className?: string }) {
  return (
    <LoadingRegion className={className}>
      <Card className="px-card">
        <SkeletonList rows={1} />
      </Card>
    </LoadingRegion>
  );
}

/** La fila de filtros de arriba de una pantalla (fecha, motivo, responsable…) mientras llegan sus opciones. */
export function SkeletonFilterRow({ count = FILTER_WIDTHS.length, className }: { count?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("flex flex-wrap items-center gap-2", className)}>
      {FILTER_WIDTHS.slice(0, count).map((width, index) => (
        <Skeleton key={index} className={cn("h-9 rounded-lg max-sm:w-full", width)} />
      ))}
    </div>
  );
}

/**
 * El cuerpo de un cajón de configuración con pestañas mientras llega lo guardado: la tira de pestañas y, debajo, la
 * lista de reglas (`list`) o el formulario (`form`) de la pestaña que abre.
 */
export function SkeletonTabbedDrawer({ tabs = 2, body = "list", rows = 6, testId }: { tabs?: number; body?: "list" | "form"; rows?: number; testId?: string }) {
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
