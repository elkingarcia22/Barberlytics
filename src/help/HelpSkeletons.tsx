import { LoadingRegion, SkeletonText } from "@/components/feedback";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { HelpPage } from "./HelpPage";

/*
 * Lo que se ve en el centro de ayuda mientras llega el índice o un artículo. Cada pieza copia la silueta de la que
 * va a llegar (fila de artículo, cabecera de sección, cuerpo en Markdown) para que al cargar no salte nada.
 */

const range = (count: number) => Array.from({ length: count }, (_, index) => index);

/** Filas como `ArticleRow`: icono de documento, título, descripción y los minutos de lectura. */
export function ArticleRowsSkeleton({ rows }: { rows: number }) {
  return (
    <div className="flex flex-col gap-2">
      {range(rows).map((row) => (
        <div key={row} className="flex items-center gap-3 rounded-xl border border-border/60 px-4 py-3">
          <Skeleton className="size-4 shrink-0 rounded" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3.5", row % 2 ? "w-2/5" : "w-1/2")} />
            <Skeleton className="h-3 w-4/5" />
          </div>
          <Skeleton className="h-3 w-12 shrink-0" />
        </div>
      ))}
    </div>
  );
}

const SECTION_GROUPS = [3, 4] as const;

/** Una sección mientras llega: cabecera con su icono, título y recuento, y sus grupos de artículos. */
export function HelpSectionSkeleton({ label }: { label: string }) {
  return (
    <HelpPage>
      <LoadingRegion label={label} className="flex flex-col gap-section" data-testid="help-section-loading">
        <div className="flex items-start gap-4">
          <Skeleton className="size-12 shrink-0 rounded-xl" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-8 w-64 max-w-full" />
            <Skeleton className="h-4 w-96 max-w-full" />
            <Skeleton className="h-3 w-20" />
          </div>
        </div>
        <div className="flex flex-col gap-8">
          {SECTION_GROUPS.map((rows, index) => (
            <div key={index} className="flex flex-col gap-3">
              <Skeleton className="h-5 w-40" />
              <ArticleRowsSkeleton rows={rows} />
            </div>
          ))}
        </div>
      </LoadingRegion>
    </HelpPage>
  );
}

/** El cuerpo de un artículo: párrafos, un subtítulo, una figura y más texto. */
export function HelpArticleBodySkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label} className="flex flex-col gap-6" data-testid="help-article-body-loading">
      <SkeletonText lines={4} />
      <div className="flex flex-col gap-3">
        <Skeleton className="h-6 w-1/3" />
        <SkeletonText lines={3} />
      </div>
      <Skeleton className="aspect-video w-full rounded-xl" />
      <SkeletonText lines={3} />
    </LoadingRegion>
  );
}

/** Un artículo entero mientras llega el índice: cabecera con sus datos, el cuerpo y el índice lateral. */
export function HelpArticleSkeleton({ label }: { label: string }) {
  return (
    <HelpPage>
      <LoadingRegion label={label} className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_220px]" data-testid="help-article-loading">
        <div className="flex min-w-0 flex-col gap-6">
          <div className="flex flex-col gap-3 border-b border-border pb-6">
            <div className="flex items-center gap-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-5 w-full" />
            <div className="flex flex-wrap items-center gap-4">
              <Skeleton className="h-3 w-32" />
              <Skeleton className="h-3 w-20" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <div className="flex flex-col gap-6">
            <SkeletonText lines={4} />
            <div className="flex flex-col gap-3">
              <Skeleton className="h-6 w-1/3" />
              <SkeletonText lines={3} />
            </div>
            <Skeleton className="aspect-video w-full rounded-xl" />
          </div>
        </div>
        <div className="hidden flex-col gap-2.5 lg:flex">
          <Skeleton className="h-3 w-24" />
          {range(5).map((row) => (
            <Skeleton key={row} className={cn("h-3", row % 2 ? "w-2/3" : "w-4/5")} />
          ))}
        </div>
      </LoadingRegion>
    </HelpPage>
  );
}

/** Los resultados de la búsqueda mientras llegan: el recuento y las filas de artículos. */
export function HelpResultsSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label} className="flex flex-col gap-8" data-testid="help-results-loading">
      <Skeleton className="h-4 w-56" />
      <ArticleRowsSkeleton rows={5} />
    </LoadingRegion>
  );
}

/** El desplegable del buscador mientras llegan los textos: filas de resultado con su título y su sección. */
export function SearchHitsSkeleton({ label }: { label: string }) {
  return (
    <LoadingRegion label={label} className="flex flex-col py-1" data-testid="help-search-loading">
      {range(3).map((row) => (
        <div key={row} className="flex items-center gap-3 px-4 py-2.5">
          <Skeleton className="size-4 shrink-0 rounded" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5">
            <Skeleton className={cn("h-3.5", row % 2 ? "w-1/2" : "w-2/3")} />
            <Skeleton className="h-3 w-1/3" />
          </div>
        </div>
      ))}
    </LoadingRegion>
  );
}
