import type * as React from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { EmptyState, LoadingRegion, SkeletonFor, SkeletonText, type SkeletonPreset } from "@/components/feedback";
import { ErrorState } from "./ErrorState";

export interface QueryBoundaryProps<T> {
  query: UseQueryResult<T>;
  children: (data: T) => React.ReactNode;
  /**
   * El skeleton del sistema por su nombre, con la silueta de lo que va a llegar:
   * `table`, `chart`, `metrics`, `list`, `panel`, `detail`, `page`… Es lo normal;
   * `loading` queda para una silueta que el kit no tiene.
   */
  skeleton?: SkeletonPreset;
  /** Un skeleton propio. Gana sobre `skeleton`. Sin ninguno de los dos, unas líneas de texto. */
  loading?: React.ReactNode;
  /** Cuándo el resultado cuenta como vacío y qué mostrar entonces. */
  empty?: { when: (data: T) => boolean; render: React.ReactNode };
  /** Personaliza el error; recibe el error y la función para reintentar. */
  error?: (error: unknown, retry: () => void) => React.ReactNode;
  className?: string;
}

function DefaultLoading() {
  return (
    <LoadingRegion>
      <SkeletonText heading />
    </LoadingRegion>
  );
}

/**
 * El patrón único de carga → error → vacío → datos. Cada pantalla lo usa en
 * vez de escribir sus propios `if (isLoading)`; así los tres estados se ven
 * igual en toda la aplicación y siempre existe un botón de reintentar.
 */
export function QueryBoundary<T>({ query, children, skeleton, loading, empty, error, className }: QueryBoundaryProps<T>) {
  if (query.isPending) {
    const fallback = loading ?? (skeleton ? <SkeletonFor preset={skeleton} /> : <DefaultLoading />);
    return <div className={className}>{fallback}</div>;
  }
  if (query.isError) {
    const retry = () => void query.refetch();
    return <div className={className}>{error ? error(query.error, retry) : <ErrorState error={query.error} onRetry={retry} />}</div>;
  }
  if (empty && empty.when(query.data)) {
    return <div className={className}>{empty.render ?? <EmptyState title="Nada por aquí" />}</div>;
  }
  return <>{children(query.data)}</>;
}
