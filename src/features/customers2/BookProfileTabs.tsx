import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerGuestsTab } from "@/features/customers/CustomerHistoryTabs";
import { CustomerTags, LastCutCard, ReferralCard } from "@/features/customers/CustomerLoyalty";
import { CustomerContactCard, CustomerNotes, ReliabilityBar } from "@/features/customers/CustomerOverview";
import { CustomerNextVisit } from "@/features/customers/CustomerNextVisit";
import { CustomerPrivacy } from "@/features/customers/CustomerPrivacy";
import { CustomerContactLog, CustomerWallet } from "@/features/customers/CustomerRelationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard, InfoRow, Stat } from "@/features/team/teamShared";
import { BookClientBrief } from "./BookClientBrief";
import { BookFollowUpCard } from "./BookFollowUpCard";
import { CONDITION_HINT_KEYS, expectedIsPast, rhythmLabel } from "./bookModel";
import { profileStatsOf } from "./profileStats";
import type { BookDetail } from "./types";

/**
 * Las pestañas de la ficha de «Clientes 2» que no son la línea de tiempo (docs/CLIENTES_REDISENO.md §4.5).
 * Lo que ya existía en Clientes —notas, etiquetas, último corte, membresía, referidos, invitados, permisos y
 * privacidad— se reutiliza tal cual con la ficha de `/customers/:id`: el mismo cliente, sin repetir piezas.
 */

const DATE: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", year: "numeric" };

interface TabProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  showContact: boolean;
  formatMoney: (value: number) => string;
}

const Pending = () => <Skeleton className="h-40 w-full rounded-2xl" />;

/** Resumen: su ritmo y su relación, lo que se sabe de él y su último corte. */
export function BookSummaryTab({ detail, customer, nameOf, showMoney, showContact, formatMoney, canTag, onAddNote, onOpenCuts }: TabProps & { canTag: boolean; onAddNote: () => void; onOpenCuts: () => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { item } = detail;
  const { state } = item;
  const rhythm = state.rhythmDays === null ? null : rhythmLabel(state.rhythmDays);
  const expected = state.condition ? new Date(state.condition.expectedAt) : null;
  const barber = nameOf(state.relationship.barberId);
  const lastVisit = detail.visits.find((visit) => visit.status === "completed");
  const stats = profileStatsOf(detail.visits);
  return (
    <div className="grid gap-stack lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex min-w-0 flex-col gap-stack">
        <BookClientBrief detail={detail} customer={customer} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} />
        <InfoCard title={t("book.peek.rhythm")} description={rhythm ? t(rhythm.key, { count: rhythm.count }) : t("book.rhythm.none")}>
          {expected && state.condition && (
            <InfoRow label={expectedIsPast(state.condition.kind) ? t("book.peek.expectedPast", { date: formatDate(expected, DATE) }) : t("book.peek.expectedFuture", { date: formatDate(expected, DATE) })}>{t(CONDITION_HINT_KEYS[state.condition.kind])}</InfoRow>
          )}
          {lastVisit && <InfoRow label={t("book.peek.last")}>{t("book.peek.lastWith", { date: formatDate(new Date(lastVisit.start), DATE), barber: nameOf(lastVisit.barberId) ?? "—" })}</InfoRow>}
          {state.nextAppointment && <InfoRow label={t("book.peek.next")}>{t("book.peek.lastWith", { date: formatDate(new Date(state.nextAppointment.start), DATE), barber: nameOf(state.nextAppointment.barberId) ?? "—" })}</InfoRow>}
        </InfoCard>
        {/* Sin cita por delante, los huecos reales de su barbero para agendarlo desde aquí. */}
        {!state.nextAppointment && <CustomerNextVisit customerId={item.id} slotsOnly from={state.condition?.expectedAt.slice(0, 10)} />}
        {customer ? <CustomerNotes customer={customer} onAddNote={onAddNote} showMedical={showContact} /> : <Pending />}
      </div>
      <div className="flex min-w-0 flex-col gap-stack">
        <InfoCard title={t("book.peek.relationship")} description={state.relationship.kind === "barber" && barber ? t("book.relationship.barberHint", { name: barber }) : t("book.relationship.shopHint")}>
          <div className="grid grid-cols-2 gap-2">
            <Stat label={t("book.profile.completed")}>{formatNumber(state.completedVisits)}</Stat>
            {showMoney && <Stat label={t("book.column.ltv")}>{formatMoney(item.ltv)}</Stat>}
            <Stat label={t("book.profile.cancellations")}>{formatNumber(state.cancellations)}</Stat>
            <Stat label={t("book.profile.noShows")}>{formatNumber(state.noShows)}</Stat>
          </div>
        </InfoCard>
        <InfoCard title={t("customers.overview.reliability")} description={t("book.profile.reliabilityHint")}>
          <ReliabilityBar completed={stats.completedRate} cancelled={stats.cancelledRate} noShow={stats.noShowRate} format={(value) => `${formatNumber(value)}%`} />
          <div className="mt-4 grid grid-cols-2 gap-2">
            {showMoney && <Stat label={t("customers.overview.avgTicket")}>{stats.avgTicket === null ? "—" : formatMoney(stats.avgTicket)}</Stat>}
            <Stat label={t("customers.overview.rebook")}>{stats.rebookRate === null ? "—" : `${formatNumber(stats.rebookRate)}%`}</Stat>
            <Stat label={t("customers.overview.leadTime")}>{stats.leadTimeDays === null ? "—" : stats.leadTimeDays === 0 ? t("book.profile.sameDay") : t("customers.overview.leadTimeValue", { count: stats.leadTimeDays })}</Stat>
          </div>
        </InfoCard>
        {customer && <LastCutCard customer={customer} onOpenCuts={onOpenCuts} />}
        {customer && <CustomerTags customer={customer} canEdit={canTag} />}
        {customer && <CustomerContactCard customer={customer} showContact={showContact} since={state.firstVisitAt} />}
      </div>
    </div>
  );
}

/** Fidelidad: lo que tiene a su favor —membresía, paquetes, saldo, tarjetas—, sus referidos y quién viene con él. */
export function BookLoyaltyTab({ customer, showMoney, showContact, formatMoney, detail }: TabProps) {
  const t = useAppT();
  if (!customer) return <Pending />;
  return (
    <div className="grid gap-stack lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-stack">
        <CustomerWallet customerId={detail.item.id} formatMoney={formatMoney} showMoney={showMoney} showContact={showContact} />
      </div>
      <div className="flex min-w-0 flex-col gap-stack">
        <ReferralCard customer={customer} formatMoney={formatMoney} showMoney={showMoney} />
        <InfoCard title={t("book.loyalty.guests")} description={t("book.loyalty.guestsHint")}>
          <CustomerGuestsTab customer={customer} />
        </InfoCard>
      </div>
    </div>
  );
}

/** Mensajes y permisos: el seguimiento, lo que se le escribió y lo que aceptó, y sus datos personales. */
export function BookMessagesTab({ customer, detail }: TabProps) {
  return (
    <div className="grid gap-stack lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-stack">
        <BookFollowUpCard clientId={detail.item.id} />
        <CustomerContactLog customerId={detail.item.id} />
      </div>
      <div className="flex min-w-0 flex-col gap-stack">{customer ? <CustomerPrivacy customer={customer} /> : <Pending />}</div>
    </div>
  );
}
