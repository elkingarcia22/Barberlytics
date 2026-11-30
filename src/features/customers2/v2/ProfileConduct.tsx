import { Flag } from "lucide-react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { Text } from "@/components/typography";
import { CONDUCT_REASON_KEYS } from "@/features/calendar/types";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * «Historial de actitud»: cada reporte que dejó el barbero al cerrar una cita, con lo que pasó, su nota, quién y
 * cuándo. El Resumen trae solo el último; aquí va entero.
 */
export function ProfileConduct({ customer }: { customer: CustomerDetail }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const reports = [...customer.conduct].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <InfoCard title={t("book.v2.person.conductTitle")} description={t("book.v2.person.conductHint")}>
      {reports.length === 0 ? (
        <Text size="sm" tone="muted">
          {t("book.v2.person.conductNone")}
        </Text>
      ) : (
        <Timeline data-testid="profile-person-conduct">
          {reports.map((report) => (
            <TimelineItem
              key={report.id}
              icon={<Flag />}
              tone="negative"
              title={report.reasons.map((reason) => t(CONDUCT_REASON_KEYS[reason])).join(" · ")}
              time={formatDate(new Date(report.createdAt), DATE)}
              description={[report.text, report.by].filter(Boolean).join(" — ")}
            />
          ))}
        </Timeline>
      )}
    </InfoCard>
  );
}
