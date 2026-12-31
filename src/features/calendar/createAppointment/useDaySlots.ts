import * as React from "react";
import { format } from "date-fns";
import { useDayQuery } from "../queries";
import type { Appointment, Barber } from "../types";
import { freeTimes, type FreeTime } from "./daySlots";

export { SLOT_STEP_MINUTES, windowOf, type FreeTime } from "./daySlots";

/**
 * Las horas libres de un día para varios barberos a la vez, como la reserva en
 * línea: por cada hora, quiénes pueden. Pide la agenda de ese día; la cuenta es
 * de `freeTimes`. Con un solo barbero es su lista de horas; con todos, «Sin
 * preferencia» y las caras de quienes pueden.
 */
export interface DaySlots {
  loading: boolean;
  times: readonly FreeTime[];
}

export function useDaySlots({ branchId, day, barbers, durationMin, now, held }: { branchId: string; day: Date; barbers: readonly Barber[]; durationMin: number; now: Date; /** Horas ya apartadas por las demás personas que se agendan a la vez. */ held: readonly Appointment[] }): DaySlots {
  const query = useDayQuery(branchId, format(day, "yyyy-MM-dd"));
  const data = query.data;
  const times = React.useMemo(() => (data ? freeTimes({ data: held.length > 0 ? { ...data, appointments: [...data.appointments, ...held] } : data, day, barbers, durationMin, now }) : []), [data, day, barbers, durationMin, now, held]);
  return { loading: query.isFetching && !data, times };
}
