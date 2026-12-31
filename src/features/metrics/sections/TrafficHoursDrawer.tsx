import { BarList } from "@/components/charts";
import { DetailDrawer } from "@/components/blocks";
import { useAppT } from "@/app/i18n";
import { useHourLabel, useMetricsFormatters } from "../metricsFormat";
import type { MetricsBusiness } from "../types";

type HourRow = MetricsBusiness["appointments"]["byHour"][number];

export interface TrafficHoursDrawerProps {
  open: boolean;
  onClose: () => void;
  hours: readonly HourRow[];
  peak: HourRow | undefined;
}

/** La lista completa de horas: cuántas citas hubo en cada una. La hora pico, arriba, con qué parte del periodo es. */
export function TrafficHoursDrawer({ open, onClose, hours, peak }: TrafficHoursDrawerProps) {
  const t = useAppT();
  const format = useMetricsFormatters();
  const hourLabel = useHourLabel();
  const total = hours.reduce((sum, row) => sum + row.count, 0);
  const share = peak && total > 0 ? format.percent((peak.count / total) * 100) : "";

  return (
    <DetailDrawer
      open={open}
      onClose={onClose}
      title={t("metrics.traffic.title")}
      description={t("metrics.traffic.hoursDescription")}
      hero={peak && { eyebrow: t("metrics.traffic.peakLabel"), value: hourLabel(peak.hour), lead: t("metrics.traffic.hoursLead", { count: format.count(peak.count), share }) }}
      testId="traffic-hours"
    >
      <BarList
        title={t("metrics.traffic.hoursList")}
        count={format.count(total)}
        sorted={false}
        items={hours.map((row) => ({ id: String(row.hour), label: hourLabel(row.hour), value: row.count }))}
        formatValue={format.count}
      />
    </DetailDrawer>
  );
}
