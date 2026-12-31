import type { AppointmentStatus, Appointment } from "@/features/calendar/types";
import { ALL_BARBERS } from "@/features/metrics/types";

import type { AlertStatus } from "./metricsRoutes";

/** Qué citas cuenta cada aviso, igual que el servidor de Métricas: lo que no se cobró ni se perdió está por cobrar. */
const STATUSES: Readonly<Record<AlertStatus, readonly AppointmentStatus[]>> = {
  pendingCollection: ["scheduled", "arrived", "seated"],
  noShow: ["no_show"],
  cancelled: ["cancelled"],
};

const timeOf = ({ start }: Appointment) => new Date(start).getTime();

/** Las citas de un aviso: primero las que ya pasaron, de la más reciente a la más antigua, y al final las que vienen. */
export function appointmentsOf(items: readonly Appointment[], status: AlertStatus, barberId: string, now: Date): Appointment[] {
  const mine = items.filter((item) => STATUSES[status].includes(item.status) && (barberId === ALL_BARBERS || item.barberId === barberId));
  const past = mine.filter((item) => timeOf(item) <= now.getTime()).sort((a, b) => timeOf(b) - timeOf(a));
  const next = mine.filter((item) => timeOf(item) > now.getTime()).sort((a, b) => timeOf(a) - timeOf(b));
  return [...past, ...next];
}
