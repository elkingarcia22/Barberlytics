import type { Query, UseQueryResult } from "@tanstack/react-query";
import { isApiError } from "@/lib/api/errors";

/**
 * La agenda se mira todo el día y la cambian varias personas: se pide sola cada minuto y al volver a la
 * pestaña. Si una petición falla, se insiste cada pocos segundos hasta que responda. Con la pestaña
 * oculta no se pide nada.
 */
export const REFRESH_MS = 60_000;
export const RETRY_REFRESH_MS = 5_000;
/** Lo que dura un corte para dejar de ser un bache y avisarse en voz alta. */
export const OUTAGE_ALERT_MS = 2 * 60_000;

type QueryHealth = Pick<Query["state"], "status" | "error" | "fetchFailureCount" | "fetchFailureReason" | "fetchStatus">;

/** Si no se logra traer: sin red o el servidor caído. Un 403 o un 404 es una respuesta, no un corte. */
export function isStruggling({ status, error, fetchFailureCount, fetchFailureReason, fetchStatus }: QueryHealth): boolean {
  if (fetchStatus === "paused") return true;
  if (status !== "error" && fetchFailureCount === 0) return false;
  const reason = fetchFailureReason ?? error;
  return !(isApiError(reason) && reason.status >= 400 && reason.status < 500);
}

/** Para las consultas de la agenda (día, mes, espera). */
export const agendaLive = {
  refetchInterval: (query: { state: QueryHealth }): number => (isStruggling(query.state) ? RETRY_REFRESH_MS : REFRESH_MS),
  refetchOnWindowFocus: "always",
} as const;

/** La lista de espera se mira más seguido: quien se apunta espera respuesta en minutos. */
export const WAITLIST_REFRESH_MS = 20_000;
export const waitlistLive = {
  refetchInterval: (query: { state: QueryHealth }): number => (isStruggling(query.state) ? RETRY_REFRESH_MS : WAITLIST_REFRESH_MS),
} as const;

/** Lo ya traído se queda en pantalla aunque la última actualización falle; el corte lo dice la cabecera. */
export function keepStale<T>(query: UseQueryResult<T>): UseQueryResult<T> {
  if (!query.isError || query.data === undefined) return query;
  return { ...query, status: "success", isError: false, isSuccess: true, isRefetchError: false, isLoadingError: false, isPlaceholderData: false, error: null } as UseQueryResult<T>;
}
