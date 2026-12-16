import { LoadingRegion } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Un documento para imprimir (desprendible de pago, certificado de ingresos)
 * mientras llega: los botones de arriba, el mismo marco de hoja, la cabecera
 * con de quién y de qué periodo, las líneas concepto · monto y el total.
 */
export function DocumentSkeleton({ lines = 6, actions = 2 }: { lines?: number; actions?: number }) {
  return (
    <LoadingRegion className="space-y-4">
      <div className="flex flex-wrap gap-2 print:hidden">
        {Array.from({ length: actions }, (_, index) => (
          <Skeleton key={index} className="h-9 w-32 rounded-lg" />
        ))}
      </div>
      <div className="space-y-6 rounded-2xl border border-border/60 bg-surface p-6 shadow-card sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border/60 pb-4">
          <div className="flex flex-col gap-2">
            <Skeleton className="h-3.5 w-40" />
            <Skeleton className="h-6 w-56" />
            <Skeleton className="h-3.5 w-32" />
          </div>
          <div className="flex flex-col gap-2 sm:items-end">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3.5 w-28" />
          </div>
        </div>
        <div className="flex flex-col">
          {Array.from({ length: lines }, (_, index) => (
            <div key={index} className="flex items-center justify-between gap-4 border-b border-border/40 py-2.5">
              <Skeleton className={index % 2 === 0 ? "h-3.5 w-48" : "h-3.5 w-36"} />
              <Skeleton className="h-3.5 w-20" />
            </div>
          ))}
          <div className="flex items-center justify-between gap-4 pt-3">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-6 w-28" />
          </div>
        </div>
      </div>
    </LoadingRegion>
  );
}
