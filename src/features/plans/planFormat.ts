import * as React from "react";
import { useLocale } from "@/i18n";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };

export interface PlanFormat {
  money: (value: number) => string;
  /** Un día `AAAA-MM-DD`. */
  day: (value: string) => string;
}

/** El plan se cobra siempre en dólares, aunque la barbería cobre en otra moneda. */
export function usePlanFormat(): PlanFormat {
  const { formatDate, current } = useLocale();
  return React.useMemo(() => {
    const format = new Intl.NumberFormat(current.intl, { style: "currency", currency: "USD" });
    return { money: (value) => format.format(value), day: (value) => formatDate(new Date(`${value.slice(0, 10)}T12:00:00`), DATE) };
  }, [current.intl, formatDate]);
}
