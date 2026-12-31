import * as React from "react";
import { useAppT } from "@/app/i18n";
import { DateRangePicker, fromIsoDate } from "@/components/date";
import { MAX_RANGE_DAYS, rangeDays, type FreeRange } from "./freeRange";

export interface FreeRangeFieldProps {
  /** «2026-09-01»: lo que se está mirando. */
  from: string;
  to: string;
  onChange: (range: FreeRange) => void;
}

/** Las dos fechas. Se consulta al tener ambas; con una sola, lo que hay en pantalla no cambia. */
export function FreeRangeField({ from, to, onChange }: FreeRangeFieldProps) {
  const t = useAppT();
  const [draft, setDraft] = React.useState<{ from?: Date; to?: Date } | null>(null);
  const applied = { from: fromIsoDate(from), to: fromIsoDate(to) };
  const isTooLong = Boolean(draft?.from && draft.to && rangeDays(draft.from, draft.to) > MAX_RANGE_DAYS);
  const pick = (next?: { from?: Date; to?: Date }): void => {
    if (!next?.from || !next.to || rangeDays(next.from, next.to) > MAX_RANGE_DAYS) return setDraft(next ?? null);
    setDraft(null);
    onChange({ from: next.from, to: next.to });
  };
  return <DateRangePicker size="sm" value={draft ?? applied} onChange={pick} maxDate={new Date()} error={isTooLong ? t("metrics.period.tooLong", { days: MAX_RANGE_DAYS }) : undefined} />;
}
