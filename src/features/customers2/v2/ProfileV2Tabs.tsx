import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerTags, LastCutCard } from "@/features/customers/CustomerLoyalty";
import { CustomerNextVisit } from "@/features/customers/CustomerNextVisit";
import { CustomerContactCard, CustomerNotes, ReliabilityBar } from "@/features/customers/CustomerOverview";
import { CustomerPrivacy } from "@/features/customers/CustomerPrivacy";
import { CustomerContactLog } from "@/features/customers/CustomerRelationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard, Stat } from "@/features/team/teamShared";
import { BookClientNarrative, BookNextActionCard } from "../BookClientBrief";
import { BookFollowUpCard } from "../BookFollowUpCard";
import type { Forecast } from "../journey";
import type { ProfileStats } from "../profileStats";
import type { BookDetail } from "../types";
import { ProfileForecast } from "./ProfileForecast";
import { ProfileMoment } from "./ProfileMoment";

export interface ProfileV2TabProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  showContact: boolean;
  formatMoney: (value: number) => string;
  now: Date;
}

const DATE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };
const Pending = () => <Skeleton className="h-40 w-full rounded-2xl" />;

/**
 * El resumen de la ficha v2: arriba dónde está hoy (su momento); debajo, a la izquierda lo que se hace con él (qué toca,
 * qué viene, notas) y a la derecha quién es y sus números. Lo que es contacto y permisos se fue a su pestaña.
 */
export function ProfileV2Summary({ detail, customer, nameOf, showMoney, showContact, formatMoney, now, forecast, stats, canTag, onAddNote, onOpenCuts }: ProfileV2TabProps & { forecast: Forecast; stats: ProfileStats; canTag: boolean; onAddNote: () => void; onOpenCuts: () => void }) {
  const t = useAppT();
  const { formatDate, formatNumber } = useLocale();
  const { item } = detail;
  const { state } = item;
  const briefProps = { detail, customer, nameOf, showMoney, formatMoney };
  const lastVisit = detail.visits.find((visit) => visit.status === "completed");
  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-summary">
      <ProfileMoment row={item} nameOf={nameOf} now={now} />

      {/* Dos columnas con oficio distinto: la ancha es lo que se hace con él (qué toca, qué viene, lo que anotó el
          equipo); la angosta, quién es, cómo se le escribe y sus cifras, para consultar. Cada una apila a su ritmo: sin filas que se estiren. */}
      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-stack" data-testid="profile-v2-main">
          <BookNextActionCard {...briefProps}>
            {/* Sin cita por delante, los huecos de su barbero cerca de cuando se le espera, en la misma tarjeta. */}
            {!state.nextAppointment && <CustomerNextVisit customerId={item.id} slotsOnly bare from={state.condition?.expectedAt.slice(0, 10)} />}
          </BookNextActionCard>
          <ProfileForecast now={now} row={item} forecast={forecast} nameOf={nameOf} avgTicket={stats.avgTicket} showMoney={showMoney} formatMoney={formatMoney} />
          {customer ? <CustomerNotes customer={customer} onAddNote={onAddNote} showMedical={showContact} /> : <Pending />}
          {customer && <CustomerTags customer={customer} canEdit={canTag} />}
          {customer && <LastCutCard customer={customer} onOpenCuts={onOpenCuts} />}
        </div>
        <aside className="flex min-w-0 flex-col gap-stack" data-testid="profile-v2-side">
          <BookClientNarrative {...briefProps} title={t("book.v2.summary.who")} />
          {/* Cómo se le escribe: lo que más se busca en una ficha, a la mano y no solo en «Contacto y permisos». */}
          {customer ? <CustomerContactCard customer={customer} showContact={showContact} since={state.firstVisitAt} /> : <Pending />}
          <InfoCard title={t("book.v2.summary.numbers")} description={t("book.v2.summary.numbersHint")}>
            <div className="grid grid-cols-2 gap-2">
              <Stat label={t("book.profile.completed")}>{formatNumber(state.completedVisits)}</Stat>
              {showMoney && <Stat label={t("book.column.ltv")}>{formatMoney(item.ltv)}</Stat>}
              {showMoney && <Stat label={t("customers.overview.avgTicket")}>{stats.avgTicket === null ? "—" : formatMoney(stats.avgTicket)}</Stat>}
              {/* «Cliente desde» ya lo dice la tarjeta de sus datos. */}
              <Stat label={t("book.peek.last")}>{lastVisit ? t("book.peek.lastWith", { date: formatDate(new Date(lastVisit.start), DATE), barber: nameOf(lastVisit.barberId) ?? "—" }) : "—"}</Stat>
            </div>
            <p className="mt-5 mb-2 text-xs font-medium text-text-muted">{t("customers.overview.reliability")}</p>
            <ReliabilityBar completed={stats.completedRate} cancelled={stats.cancelledRate} noShow={stats.noShowRate} format={(value) => `${formatNumber(value)}%`} />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Stat label={t("book.profile.cancellations")}>{formatNumber(state.cancellations)}</Stat>
              <Stat label={t("book.profile.noShows")}>{formatNumber(state.noShows)}</Stat>
              <Stat label={t("customers.overview.rebook")}>{stats.rebookRate === null ? "—" : `${formatNumber(stats.rebookRate)}%`}</Stat>
              <Stat label={t("customers.overview.leadTime")}>{stats.leadTimeDays === null ? "—" : stats.leadTimeDays === 0 ? t("book.profile.sameDay") : t("customers.overview.leadTimeValue", { count: stats.leadTimeDays })}</Stat>
            </div>
          </InfoCard>
        </aside>
      </div>
    </div>
  );
}

/** Contacto y permisos: el seguimiento, lo que se le escribió y lo que aceptó. Sus datos van en el resumen. */
export function ProfileV2Contact({ detail, customer }: ProfileV2TabProps) {
  return (
    <div className="grid items-start gap-stack lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-stack">
        <BookFollowUpCard clientId={detail.item.id} />
        <CustomerContactLog customerId={detail.item.id} />
      </div>
      <div className="flex min-w-0 flex-col gap-stack">{customer ? <CustomerPrivacy customer={customer} /> : <Pending />}</div>
    </div>
  );
}
