import { addDays, isSameDay } from "date-fns";

import { appointmentStage } from "@/features/calendar/appointmentPlaybook";
import type { Appointment, Barber } from "@/features/calendar/types";
import { summarize } from "@/features/transactions/accountSummary";
import type { Account } from "@/features/transactions/types";
import { dayKey } from "~/data/calendar";
import { shortWeekday } from "~/vaho/date/dateText";

/** Las cuentas de Inicio: salen de la agenda y de la caja, así la cifra es la misma que en esas pantallas. */

export const WEEK_DAYS = 7;

/** El primero de los siete días que terminan en `today`. */
export const weekStart = (today: Date): Date => addDays(today, 1 - WEEK_DAYS);

const capitalized = (text: string) => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

/** Lo cobrado cada uno de los últimos siete días, con hoy al final. */
export function weekOfSales(accounts: readonly Account[], today: Date): { label: string; value: number }[] {
  return Array.from({ length: WEEK_DAYS }, (_, index) => {
    const day = addDays(weekStart(today), index);
    const key = dayKey(day);
    return { label: isSameDay(day, today) ? "Hoy" : capitalized(shortWeekday(day)), value: summarize(accounts.filter(({ date }) => date.slice(0, 10) === key)).collected };
  });
}

export interface DayCounts {
  /** Las que siguen en pie: ni canceladas ni perdidas. */
  total: number;
  done: number;
  /** Las que se cancelaron o no vinieron. */
  lost: number;
}

export function countDay(appointments: readonly Appointment[], now: Date): DayCounts {
  const stages = appointments.map((appointment) => appointmentStage(appointment, now));
  const lost = stages.filter((stage) => stage === "cancelled" || stage === "noShow").length;
  // Atendida es la que terminó su servicio, esté o no cobrada.
  return { total: stages.length - lost, done: stages.filter((stage) => stage === "paid" || stage === "toCollect").length, lost };
}

/** Las citas de un momento del día, por hora. */
export const inStage = (appointments: readonly Appointment[], stage: ReturnType<typeof appointmentStage>, now: Date): Appointment[] =>
  appointments.filter((appointment) => appointmentStage(appointment, now) === stage).sort((a, b) => a.start.localeCompare(b.start));

export interface TeamLoad {
  id: string;
  name: string;
  total: number;
  done: number;
}

/** Cuántas citas tiene hoy cada quien, del que más al que menos. Quien no tiene ninguna no sale. */
export function teamLoad(appointments: readonly Appointment[], barbers: readonly Barber[], now: Date): TeamLoad[] {
  return barbers
    .map(({ id, name }) => {
      const { total, done } = countDay(appointments.filter(({ barberId }) => barberId === id), now);
      return { id, name, total, done };
    })
    .filter(({ total }) => total > 0)
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}
