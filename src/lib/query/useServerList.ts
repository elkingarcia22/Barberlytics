import * as React from "react";
import { keepPreviousData, useInfiniteQuery, type UseInfiniteQueryResult } from "@tanstack/react-query";
import type { DataListServer } from "@/components/blocks/dataListServer";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { DEFAULT_PAGE_SIZE, type Paginated } from "@/lib/api/pagination";

/** Lo que se espera a que la persona deje de escribir antes de preguntar al servidor. */
const SEARCH_DELAY_MS = 250;

/** Lo que pide cada tramo, con los nombres del contrato de la API. */
export interface ListRequest {
  page: number;
  pageSize: number;
  search: string;
  /** `campo`, o `-campo` para descendente. */
  sort?: string;
}

export interface UseServerListOptions<T> {
  /** La del recurso con sus filtros: `["clientes", { sede, estado }]`. La búsqueda y el orden los suma el hook. */
  queryKey: readonly unknown[];
  fetchPage: (request: ListRequest, signal: AbortSignal) => Promise<Paginated<T>>;
  pageSize?: number;
  initialSort?: string;
}

export interface ServerList<T> {
  /** Lo que ya llegó, en orden. */
  rows: readonly T[];
  /** Va tal cual en `server` de `DataListBlock`. */
  server: DataListServer;
  sort: string | undefined;
  setSort: (sort: string | undefined) => void;
  /** La primera carga: va en `loading` de `DataListBlock`. */
  isPending: boolean;
  /** Falló la primera carga; con filas ya puestas, el fallo se dice al pie de la lista. */
  isError: boolean;
  error: unknown;
  refetch: UseInfiniteQueryResult["refetch"];
}

/**
 * Una colección que vive en el servidor, por tramos: buscar, ordenar y bajar se convierten en peticiones con
 * `page`, `pageSize`, `search` y `sort`, y los tramos ya vistos quedan en la caché.
 *
 * Sirve igual para las dos lecturas de `DataListBlock` —bajar sin fin o por páginas—: avanzar de página pide el
 * tramo siguiente solo si no ha llegado.
 */
export function useServerList<T>({ queryKey, fetchPage, pageSize = DEFAULT_PAGE_SIZE, initialSort }: UseServerListOptions<T>): ServerList<T> {
  const [searchText, setSearchText] = React.useState("");
  const [sort, setSort] = React.useState(initialSort);
  const search = useDebouncedValue(searchText.trim(), SEARCH_DELAY_MS);

  const key = [...queryKey, { search, sort, pageSize }];
  const query = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam, signal }) => fetchPage({ page: pageParam, pageSize, search, sort }, signal),
    initialPageParam: 1,
    getNextPageParam: ({ meta }) => (meta.page < meta.totalPages ? meta.page + 1 : undefined),
    placeholderData: keepPreviousData,
  });

  const rows = React.useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data]);
  const { fetchNextPage } = query;
  const onLoadMore = React.useCallback(() => void fetchNextPage(), [fetchNextPage]);

  return {
    rows,
    server: {
      total: query.data?.pages.at(-1)?.meta.total ?? 0,
      // Lo que se ve es de otra búsqueda: pedirle más sería mezclar las dos.
      hasMore: query.hasNextPage && !query.isPlaceholderData,
      loadingMore: query.isFetching,
      loadError: query.isFetchNextPageError,
      onLoadMore,
      search: searchText,
      onSearchChange: setSearchText,
      resetKey: JSON.stringify(key),
      refreshing: query.isPlaceholderData,
    },
    sort,
    setSort,
    isPending: query.isPending,
    isError: query.isError && !query.data,
    error: query.error,
    refetch: query.refetch,
  };
}
