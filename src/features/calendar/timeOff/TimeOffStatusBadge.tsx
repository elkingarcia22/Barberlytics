import { useAppT, type AppMessageKey } from "@/app/i18n";
import { StatusBadge, type StatusVocabulary } from "@/components/data-display";
import type { Absence } from "@/features/team/workforce";

/** Cómo va una ausencia o un bloqueo: por aprobar, aprobado o rechazado. El mismo color y nombre en todo el calendario. */

type TimeOffStatus = Absence["status"];

const VOCABULARY: StatusVocabulary<TimeOffStatus> = { pending: "warning", approved: "positive", rejected: "negative" };
const LABEL: Record<TimeOffStatus, AppMessageKey> = {
  pending: "calendar.timeOff.pending",
  approved: "calendar.timeOff.approvedShort",
  rejected: "calendar.timeOff.rejectedShort",
};

export function TimeOffStatusBadge({ status }: { status: TimeOffStatus }) {
  const t = useAppT();
  return <StatusBadge status={status} vocabulary={VOCABULARY} label={t(LABEL[status])} />;
}
