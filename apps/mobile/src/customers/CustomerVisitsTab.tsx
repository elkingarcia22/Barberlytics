import * as React from "react";
import { View } from "react-native";

import type { BookVisit } from "@/features/customers2/types";
import { t } from "~/i18n";
import { Timeline, TimelineItem } from "~/vaho/data-display";
import { EmptyState } from "~/vaho/feedback";
import { Button } from "~/vaho/primitives";

import { moneyText, shortDay, VISIT_STATUS } from "./customerText";

const PAGE_SIZE = 10;

interface VisitsProps {
  visits: readonly BookVisit[];
  nameOf: (id: string | null) => string | null;
  /** Si se dice lo que pagó: el barbero solo ve lo de sus citas. */
  canSeeTotal: (visit: BookVisit) => boolean;
  currency: string | undefined;
}

/** Sus visitas, de la más nueva a la más vieja, de diez en diez. */
export function CustomerVisitsTab({ visits, nameOf, canSeeTotal, currency }: VisitsProps) {
  const [shown, setShown] = React.useState(PAGE_SIZE);
  const sorted = React.useMemo(() => [...visits].sort((a, b) => b.start.localeCompare(a.start)), [visits]);
  if (sorted.length === 0) return <EmptyState icon="calendar" title={t("customers.overview.noAppointments")} />;

  return (
    <View className="gap-4">
      <Timeline accessibilityLabel="Visitas">
        {sorted.slice(0, shown).map((visit) => {
          const { label, tone } = VISIT_STATUS[visit.status];
          const total = visit.status === "completed" && canSeeTotal(visit) ? moneyText(visit.total, currency) : null;
          return <TimelineItem key={visit.id} tone={tone} title={visit.service} time={shortDay(visit.start)} description={[label, nameOf(visit.barberId), total].filter(Boolean).join(" · ")} />;
        })}
      </Timeline>
      {shown < sorted.length ? (
        <Button variant="outline" onPress={() => setShown((count) => count + PAGE_SIZE)}>
          {`Ver ${Math.min(PAGE_SIZE, sorted.length - shown)} más`}
        </Button>
      ) : null}
    </View>
  );
}
