import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { PeriodStepper, formatPeriodLabel, isCurrentPeriod, shiftPeriod, type PeriodGranularity } from "@/components/date";
import { SegmentedControl } from "@/components/selection";
import { FREE_RANGE, type FreeRange } from "./freeRange";
import { FreeRangeField } from "./FreeRangeField";

export interface PeriodOrRangeProps {
  granularity: PeriodGranularity;
  /** Se miran dos fechas libres y no un día, una semana o un mes. */
  isRange: boolean;
  date: Date;
  /** «2026-09-01»: lo que se está mirando. */
  from: string;
  to: string;
  onGranularityChange: (granularity: PeriodGranularity) => void;
  /** Se eligió «Fechas»: arranca con lo que se estaba mirando. */
  onShowRange: () => void;
  onDateChange: (date: Date) => void;
  onRangeChange: (range: FreeRange) => void;
}

/** Un día, una semana, un mes o dos fechas libres. Igual en Nómina y en Transacciones. */
export function PeriodOrRange({ granularity, isRange, date, from, to, onGranularityChange, onShowRange, onDateChange, onRangeChange }: PeriodOrRangeProps) {
  const t = useAppT();
  const { current } = useLocale();
  const isCurrent = isCurrentPeriod(date, granularity);
  return (
    <>
      <SegmentedControl
        size="sm"
        className="w-full lg:w-auto"
        ariaLabel={t("metrics.period.aria")}
        value={isRange ? FREE_RANGE : granularity}
        onChange={(value) => (value === FREE_RANGE ? onShowRange() : onGranularityChange(value as PeriodGranularity))}
        options={[
          { value: "day", label: t("metrics.period.day") },
          { value: "week", label: t("metrics.period.week") },
          { value: "month", label: t("metrics.period.month") },
          { value: FREE_RANGE, label: t("metrics.period.range") },
        ]}
      />
      {isRange ? (
        <FreeRangeField from={from} to={to} onChange={onRangeChange} />
      ) : (
        <PeriodStepper
          label={formatPeriodLabel(date, granularity, current.intl)}
          onStep={(direction) => onDateChange(shiftPeriod(date, granularity, direction))}
          previousLabel={t("metrics.period.previous")}
          nextLabel={t("metrics.period.next")}
          nextDisabled={isCurrent}
          today={isCurrent ? undefined : { label: t("metrics.period.today"), onSelect: () => onDateChange(new Date()) }}
        />
      )}
    </>
  );
}
