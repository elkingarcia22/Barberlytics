import type { RefetchOptions, UseQueryResult } from "@tanstack/react-query";

import { useSession } from "~/session/SessionProvider";

type BranchQuery<T> = Pick<UseQueryResult<T>, "data" | "error" | "isError" | "isPending" | "isFetching" | "isPlaceholderData" | "dataUpdatedAt"> & { refetch: (options?: RefetchOptions) => Promise<unknown> };

/**
 * Lo que se pide de una sucursal no sale hasta saber cuál es. Si la lista de sucursales falla, esa consulta se
 * quedaría cargando para siempre: aquí lleva el error de la lista, y reintentar la vuelve a pedir.
 */
export function useBranchQuery<T>(query: UseQueryResult<T>): BranchQuery<T> {
  return useBranchQueries([query])[0];
}

/** Lo mismo, con varias a la vez (`useQueries`). */
export function useBranchQueries<T>(queries: readonly UseQueryResult<T>[]): BranchQuery<T>[] {
  const { status, branch, branchError, retryBranches } = useSession();
  if (status !== "authenticated" || branch) return [...queries];
  const error = branchError ? toError(branchError) : null;
  return queries.map(() => ({ data: undefined, error, isError: error !== null, isPending: error === null, isFetching: error === null, isPlaceholderData: false, dataUpdatedAt: 0, refetch: () => retryBranches() }));
}

const toError = (cause: unknown): Error => (cause instanceof Error ? cause : new Error(String(cause)));
