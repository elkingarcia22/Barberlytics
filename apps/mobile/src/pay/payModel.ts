import { payCycleWindow, shiftPayCycle, type PayCycleSettings } from "@/features/payroll/payCycle";
import type { PayrollMember } from "@/features/payroll/types";
import { dayKey } from "~/data/calendar";
import { t } from "~/i18n";

/** De dónde sale la cifra del pago, línea por línea. Lo que suma aquí es el neto que calculó el servidor. */
export interface PayPart {
  label: string;
  /** Con signo: lo que resta va en negativo. */
  amount: number;
}

const present = (parts: readonly PayPart[]): PayPart[] => parts.filter(({ amount }) => amount !== 0);

export function payParts(member: PayrollMember): PayPart[] {
  const adjustments = { label: t("payroll.column.adjustments"), amount: member.adjustmentsTotal ?? 0 };
  if (member.payout === "rent") {
    return present([
      { label: t("payroll.rent.held"), amount: member.held ?? 0 },
      { label: t("payroll.column.rent"), amount: -member.rent },
      { label: t("payroll.column.deductions"), amount: -member.deductions },
      adjustments,
      { label: "Lo que ya pagaste de renta", amount: member.rentPaid ?? 0 },
    ]);
  }
  return present([
    { label: t("payroll.column.salary"), amount: member.salary },
    { label: t("payroll.column.serviceCommission"), amount: member.serviceCommission },
    { label: t("payroll.column.productCommission"), amount: member.productCommission },
    { label: t("payroll.column.tips"), amount: member.tips },
    { label: "Propinas que ya te dieron", amount: -member.tipsPaidOut },
    { label: "Lo que pusiste en la bolsa de propinas", amount: -member.tipPoolGiven },
    { label: "Tu parte de la bolsa de propinas", amount: member.tipPoolReceived },
    { label: t("payroll.column.deductions"), amount: -member.deductions },
    adjustments,
  ]);
}

/** Lo que se le paga (positivo) o lo que debe (negativo), contando lo que ya pagó de renta. */
export const balanceOf = (member: PayrollMember): number => (member.payout === "rent" ? (member.balance ?? member.net) : member.net);

export interface PayPeriod {
  from: Date;
  to: Date;
  /** El siguiente todavía no empieza. */
  isCurrent: boolean;
}

/** El ciclo de pago que contiene ese día. */
export function periodAt(day: Date, settings: PayCycleSettings, today: Date): PayPeriod {
  const { from, to } = payCycleWindow(day, settings);
  return { from, to, isCurrent: dayKey(shiftPayCycle(day, settings, 1).from) > dayKey(today) };
}

export interface GoalRow {
  id: "services" | "products" | "rebook";
  value: number;
  target: number;
  percent: number;
}

/** Cuánto va de cada meta. Lo que no tiene meta no se mide. */
export function goalRows(goal: { serviceSales: number | null; productSales: number | null; rebookRate: number | null }, progress: { serviceSales: number; productSales: number; rebookRate: number }): GoalRow[] {
  const row = (id: GoalRow["id"], value: number, target: number | null): GoalRow[] => (target ? [{ id, value, target, percent: Math.min(100, Math.round((value / target) * 100)) }] : []);
  return [...row("services", progress.serviceSales, goal.serviceSales), ...row("products", progress.productSales, goal.productSales), ...row("rebook", progress.rebookRate, goal.rebookRate)];
}
