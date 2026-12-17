import { Flag } from "@/icons/glyphs/Flag";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Timeline, TimelineItem } from "@/components/data-display/Timeline";
import { CONDUCT_REASON_KEYS } from "@/features/calendar/types";
import type { CustomerDetail } from "@/features/customers/types";
import { ProfileBlockFrame } from "./ProfileTabbedCard";
import { EmptyLine, FieldAction } from "./profileActions";
import { useProfileActions } from "./profileActionsModel";

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/**
 * «Historial de actitud»: cada reporte que dejó el barbero al cerrar una cita, con lo que pasó, su nota, quién y
 * cuándo. El Resumen trae solo el último; aquí va entero.
 */
export function ProfileConduct({ customer, embedded = false }: { customer: CustomerDetail; embedded?: boolean }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const reports = [...customer.conduct].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const act = useProfileActions();
  const report = <FieldAction kind="add" label={t("book.act.reportConduct")} onClick={act.reportConduct} testId="profile-conduct-report-open" />;

  return (
    <ProfileBlockFrame embedded={embedded} title={t("book.v2.person.conductTitle")} description={t("book.v2.person.conductHint")} actions={reports.length > 0 ? report : undefined}>
      {reports.length === 0 ? (
        <EmptyLine text={t("book.v2.person.conductNone")} action={report} />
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
    </ProfileBlockFrame>
  );
}
