import { isCurrentPeriod, shiftPeriod } from "@/components/date/periodRange";
import { t } from "~/i18n";
import { PeriodStepper } from "~/vaho/date";
import { phonePeriodLabel } from "~/vaho/date/PeriodNavigator";

import type { MetricsView } from "./metricsView";

/** El periodo de Métricas en las pantallas de dentro: se avanza o se retrocede, sin cambiar de día a mes. */
export function MetricsPeriodStepper({ view }: { view: MetricsView }) {
  const isCurrent = isCurrentPeriod(view.date, view.granularity);
  return (
    <PeriodStepper
      label={phonePeriodLabel(view.date, view.granularity)}
      onStep={(direction) => view.setDate(shiftPeriod(view.date, view.granularity, direction))}
      previousLabel={t("metrics.period.previous")}
      nextLabel={t("metrics.period.next")}
      nextDisabled={isCurrent}
      today={isCurrent ? undefined : { label: "Hoy", onSelect: () => view.setDate(new Date()) }}
    />
  );
}
