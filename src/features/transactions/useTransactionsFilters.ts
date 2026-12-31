import * as React from "react";
import { addDays } from "date-fns";
import { useSearchParams } from "react-router";
import { fromIsoDate, periodRange, toIsoDate, type PeriodGranularity } from "@/components/date";
import { appointmentStatusSchema, paymentMethodSchema, type AppointmentStatus, type PaymentMethod } from "@/features/calendar/types";
import { FREE_RANGE, parseRange, type FreeRange } from "@/features/period";
import { accountStatusSchema, type AccountStatus } from "./types";

export const ALL = "todos";
export type StatusFilter = AccountStatus | typeof ALL;
export type AppointmentFilter = AppointmentStatus | typeof ALL;
export type MethodFilter = PaymentMethod | typeof ALL;
/** Hechas aquí o traídas de otro sistema. */
export const ORIGINS = ["app", "imported"] as const;
export type OriginFilter = (typeof ORIGINS)[number] | typeof ALL;
/** Lo más que abarca una consulta. */
const MAX_RANGE_DAYS = 62;

const GRANULARITIES: readonly PeriodGranularity[] = ["day", "week", "month"];

/**
 * Lo que decide qué cuentas se ven, en la URL: el periodo (día, semana o
 * mes alrededor de una fecha, o dos fechas libres), el estado de la cuenta, el de la cita y la
 * cuenta abierta en el panel. Copiar el enlace reproduce la misma vista.
 *
 * El periodo por defecto es hoy —la pregunta de todos los días es «cómo va
 * la caja»— y la fecha solo se escribe cuando no es hoy.
 */
export function useTransactionsFilters() {
  const [searchParams, setSearchParams] = useSearchParams();

  const granularityParam = searchParams.get("periodo");
  const granularity: PeriodGranularity = GRANULARITIES.includes(granularityParam as PeriodGranularity) ? (granularityParam as PeriodGranularity) : "day";
  const dateParam = searchParams.get("fecha");
  const date = React.useMemo(() => fromIsoDate(dateParam) ?? new Date(), [dateParam]);
  const isRange = granularityParam === FREE_RANGE;
  const statusParam = searchParams.get("estado");
  const status: StatusFilter = accountStatusSchema.safeParse(statusParam).success ? (statusParam as AccountStatus) : ALL;
  const appointmentParam = searchParams.get("estadoCita");
  const appointment: AppointmentFilter = appointmentStatusSchema.safeParse(appointmentParam).success ? (appointmentParam as AppointmentStatus) : ALL;
  const accountId = searchParams.get("cuenta");
  // Quién atendió y con qué se pagó: las cuentas de un barbero o de un medio (en la URL, como lo demás).
  const barber = searchParams.get("barbero") ?? ALL;
  const methodParam = searchParams.get("metodo");
  const method: MethodFilter = paymentMethodSchema.safeParse(methodParam).success ? (methodParam as PaymentMethod) : ALL;

  const originParam = searchParams.get("origen");
  const origin: OriginFilter = ORIGINS.find((item) => item === originParam) ?? ALL;

  const set = React.useCallback(
    (patch: Record<string, string | undefined>) => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined) next.delete(key);
            else next.set(key, value);
          }
          return next;
        },
        { replace: true }
      );
    },
    [setSearchParams]
  );

  // Sin dos fechas válidas en la URL, el día.
  const range = (isRange ? parseRange(searchParams.get("desde"), searchParams.get("hasta")) : null) ?? periodRange(date, granularity);
  const from = toIsoDate(range.from);
  const to = toIsoDate(range.to);
  const today = toIsoDate(new Date());

  return {
    granularity,
    /** Se miran dos fechas libres. */
    isRange,
    date,
    status,
    appointment,
    barber,
    method,
    origin,
    accountId,
    from,
    to,
    range,
    setGranularity: (value: PeriodGranularity) => set({ periodo: value === "day" ? undefined : value, desde: undefined, hasta: undefined, ...(isRange && { fecha: to === today ? undefined : to }) }),
    /** Pasa a fechas libres desde lo que se está mirando, sin pasar de hoy. */
    showRange: () => set({ periodo: FREE_RANGE, desde: from > today ? today : from, hasta: to > today ? today : to }),
    setRange: (next: FreeRange) => set({ periodo: FREE_RANGE, desde: toIsoDate(next.from), hasta: toIsoDate(next.to) }),
    setDate: (value: Date) => {
      const iso = toIsoDate(value);
      set({ fecha: iso === today ? undefined : iso });
    },
    setStatus: (value: string) => set({ estado: value === ALL ? undefined : value }),
    setAppointment: (value: string) => set({ estadoCita: value === ALL ? undefined : value }),
    setBarber: (value: string) => set({ barbero: value === ALL ? undefined : value }),
    setMethod: (value: string) => set({ metodo: value === ALL ? undefined : value }),
    setOrigin: (value: string) => set({ origen: value === ALL ? undefined : value }),
    /** Las ventas recién importadas: sus fechas, o las últimas que caben si son de más tiempo. */
    showImported: (first: string, last: string) => {
      const start = toIsoDate(addDays(fromIsoDate(last) ?? new Date(), 1 - MAX_RANGE_DAYS));
      set({ periodo: FREE_RANGE, desde: first > start ? first : start, hasta: last, fecha: undefined, origen: "imported", estado: undefined, estadoCita: undefined, barbero: undefined, metodo: undefined, cuenta: undefined });
    },
    /** Ver una cuenta sin cobrar de otro día: ese día, las por cobrar y la cuenta abierta. */
    showUnpaid: (date: string, id: string) => set({ fecha: date === today ? undefined : date, periodo: undefined, desde: undefined, hasta: undefined, estado: "open", cuenta: id }),
    openAccount: (id: string | null) => set({ cuenta: id ?? undefined }),
    /** Solo los de la hoja «Filtros»: el estado se elige en sus fichas y se queda. */
    clearPanel: () => set({ estadoCita: undefined, barbero: undefined, metodo: undefined, origen: undefined }),
    clearFilters: () => set({ estado: undefined, estadoCita: undefined, barbero: undefined, metodo: undefined, origen: undefined }),
  };
}
