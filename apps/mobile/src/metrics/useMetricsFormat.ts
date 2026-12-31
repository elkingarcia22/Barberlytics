import type { Compared } from "@/features/metrics/types";
import { moneyText } from "~/customers/customerText";
import { FORMAT_LOCALE } from "~/l10n/locale";
import { useSession } from "~/session/SessionProvider";

const number = (value: number, digits: number) => new Intl.NumberFormat(FORMAT_LOCALE, { maximumFractionDigits: digits }).format(value);
const signed = (value: number, suffix: string) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${number(Math.abs(value), 1)}${suffix}`;

export const percentText = (value: number): string => `${number(value, 1)} %`;
export const countText = (value: number): string => number(value, 0);
/** «09:00» no; «9:00». */
export const hourText = (hour: number): string => `${hour}:00`;

/** Cuánto cambió, listo para `MetricCard`. En porcentajes la diferencia va en puntos. Sin cifra anterior no hay comparación. */
export function changeOf({ value, previous }: Compared, unit: "percent" | "points" = "percent"): { delta?: number; deltaLabel?: string } {
  if (unit === "points") return { delta: value - previous, deltaLabel: signed(value - previous, " pp") };
  if (previous === 0) return {};
  const change = ((value - previous) / Math.abs(previous)) * 100;
  return { delta: change, deltaLabel: signed(change, " %") };
}

/** Cómo se escriben las cifras, con la moneda de la sucursal. */
export function useMetricsFormat() {
  const { branch } = useSession();
  return {
    money: (value: number) => moneyText(value, branch?.currency),
    /** Sin centavos: la cifra grande de una tarjeta. */
    moneyRound: (value: number) => moneyText(Math.round(value), branch?.currency),
  };
}
