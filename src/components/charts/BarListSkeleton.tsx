import { LoadingRegion } from "@/components/feedback/Skeletons";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { PanelHeading } from "./PanelHeading";

/** Anchos de las barras de una `BarList` mientras carga: de la más larga a la más corta, como llegan ordenadas. */
const BAR_WIDTHS = ["w-full", "w-4/5", "w-3/5", "w-2/5", "w-1/4"] as const;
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
