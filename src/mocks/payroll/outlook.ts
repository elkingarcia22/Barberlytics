import { peekAppointmentsOn } from "../calendar/handlers";
import { dateKey, type MockAppointment, type MockAppointmentStatus } from "../calendar/seed";
import { barberServicePrice } from "../catalogPrices";
import type { MockTeamMember } from "../team/seed";
import { commissionSettings, cycleLedgerFor, payoutOf, paysByScale, rateOf, ruleOf } from "./compute";
import { tierPercent } from "@/features/payroll/scale";

/**
 * Lo que viene en el periodo de quien va por comisión: cuánto le dejarían las citas que ya tiene
 * agendadas y con cuánto cerraría si se cumplen al ritmo de siempre. Va al precio de lista: los
 * descuentos y los impuestos solo se conocen al cobrar.
 */

const DAY_MS = 86_400_000;
const HISTORY_DAYS = 56;
const OPEN: readonly MockAppointmentStatus[] = ["scheduled", "arrived", "seated"];

const round = (value: number): number => Math.round(value * 100) / 100;

function daysBetween(from: Date, to: Date): string[] {
  const count = Math.round((to.getTime() - from.getTime()) / DAY_MS) + 1;
  return Array.from({ length: Math.max(0, count) }, (_, index) => dateKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() + index)));
}

/** Qué parte de sus citas ya terminadas se cobró: las canceladas y las que no llegaron bajan la proyección. */
function completionOf(branchId: string, memberId: string, today: Date): { completionRate: number; sample: number } {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - HISTORY_DAYS);
  const yesterday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const closed = daysBetween(start, yesterday)
    .flatMap((day) => peekAppointmentsOn(branchId, day))
    .filter((item) => item.barberId === memberId && !OPEN.includes(item.status));
  const paid = closed.filter((item) => item.status === "paid").length;
  return { completionRate: closed.length > 0 ? paid / closed.length : 1, sample: closed.length };
}

export interface MockOutlook {
  appointments: number;
  sales: number;
  commission: number;
  completionRate: number;
  sample: number;
  projected: number;
}

/** `null` si no va por comisión o el periodo ya terminó. */
export function outlookOf(member: MockTeamMember, branchId: string, period: { from: string; to: string }, net: number, now: Date = new Date()): MockOutlook | null {
  const today = dateKey(now);
  const compensation = member.compensation;
  if (payoutOf(member) !== "commission" || !compensation || period.to < today) return null;

  const start = new Date(`${period.from > today ? period.from : today}T00:00:00`);
  const booked = daysBetween(start, new Date(`${period.to}T00:00:00`))
    .flatMap((day) => peekAppointmentsOn(branchId, day))
    .filter((item) => item.barberId === member.id && OPEN.includes(item.status));
  const firstByClient = new Map<string, string>();
  for (const item of [...booked].sort((a, b) => a.start.localeCompare(b.start))) if (!firstByClient.has(item.clientId)) firstByClient.set(item.clientId, item.id);
  const firstVisits = new Set(firstByClient.values());

  const priceOf = (item: MockAppointment) => item.serviceIds.reduce((sum, id) => sum + barberServicePrice(item.barberId, id, item.branchId), 0);
  // En escala, el tramo en el que va hoy: subir de tramo es una meta, no algo ya ganado.
  const soldInCycle = paysByScale(compensation) ? round(cycleLedgerFor(branchId, commissionSettings(branchId))(member.id, dateKey(start)).service.reduce((sum, entry) => sum + entry.amount, 0)) : 0;
  const percentOf = (item: MockAppointment) => (paysByScale(compensation) ? tierPercent(compensation.scale, compensation.basic, soldInCycle) : rateOf(compensation, ruleOf(item, firstVisits)));
  const extraOf = (item: MockAppointment) => item.serviceIds.reduce((sum, id) => sum + (member.services.find((row) => row.serviceId === id)?.extraCommission ?? 0), 0);

  const commission = round(booked.reduce((sum, item) => sum + (priceOf(item) * percentOf(item)) / 100 + extraOf(item), 0));
  const completion = completionOf(branchId, member.id, now);
  return { appointments: booked.length, sales: round(booked.reduce((sum, item) => sum + priceOf(item), 0)), commission, ...completion, projected: round(net + commission * completion.completionRate) };
}
