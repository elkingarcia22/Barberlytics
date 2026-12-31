import { fromIsoDate } from "@/components/date";

/** Dos fechas cualquiera, además del día, la semana y el mes. Lo usan Nómina y Transacciones. */

/** `?periodo=rango&desde=&hasta=` */
export const FREE_RANGE = "rango";
/** Lo más largo que se consulta de una vez; el servidor tiene el mismo tope. */
export const MAX_RANGE_DAYS = 62;
const DAY_MS = 86_400_000;

export interface FreeRange {
  from: Date;
  to: Date;
}

/** Cuántos días van de una fecha a la otra, contando las dos. */
export const rangeDays = (from: Date, to: Date): number => Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1;

/** El rango de la URL, o `null` si le falta una fecha, va al revés o se pasa del tope. */
export function parseRange(fromParam: string | null, toParam: string | null): FreeRange | null {
  const from = fromIsoDate(fromParam);
  const to = fromIsoDate(toParam);
  if (!from || !to || to < from || rangeDays(from, to) > MAX_RANGE_DAYS) return null;
  return { from, to };
}
