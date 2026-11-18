import { useAppT } from "@/app/i18n";
import type { AppMessageKey } from "@/app/i18n/types";
import { useLocale } from "@/i18n";
import { StatusBadge } from "@/components/data-display/StatusBadge";
import { ListItem, ListItemGroup } from "@/components/data-display/ListItem";
import type { BookVisit } from "./types";

/**
 * Las visitas de un cliente: cuándo, qué, con quién y si lo pidió a él. «Lo pidió» es lo que gana la
 * relación; por eso se dice en cada visita y nunca como contador («2 de 3», DEC-032).
 */

type BadgeStatus = Parameters<typeof StatusBadge>[0]["status"];
const STATUS: Readonly<Record<BookVisit["status"], { key: AppMessageKey; badge: BadgeStatus }>> = {
  completed: { key: "book.visit.completed", badge: "completed" },
  cancelled: { key: "book.visit.cancelled", badge: "inactive" },
  noShow: { key: "book.visit.noShow", badge: "error" },
  booked: { key: "book.visit.booked", badge: "pending" },
};

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

export function BookVisits({ visits, nameOf, showMoney, formatMoney }: { visits: readonly BookVisit[]; nameOf: (id: string | null) => string | null; showMoney: boolean; formatMoney: (value: number) => string }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const preferenceOf = (visit: BookVisit): string => {
    if (visit.preference === "unknown") return t("book.peek.unknown");
    if (visit.preference === "requested") return visit.barberId === visit.requestedBarberId ? t("book.peek.requested") : t("book.peek.covered", { name: nameOf(visit.barberId) ?? "—" });
    return visit.walkIn ? t("book.peek.walkIn") : t("book.peek.noPreference");
  };
  return (
    <ListItemGroup>
      {visits.map((visit) => (
        <ListItem
          key={visit.id}
          title={`${formatDate(new Date(visit.start), DATE)} · ${visit.service}`}
          description={`${nameOf(visit.requestedBarberId ?? visit.barberId) ?? "—"} · ${preferenceOf(visit)}`}
          meta={showMoney && visit.status === "completed" ? <span className="tabular-nums">{formatMoney(visit.total)}</span> : undefined}
          actions={<StatusBadge status={STATUS[visit.status].badge} label={t(STATUS[visit.status].key)} />}
        />
      ))}
    </ListItemGroup>
  );
}
