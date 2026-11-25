import { useAppT } from "@/app/i18n";
import { Skeleton } from "@/components/ui/skeleton";
import { CustomerGuestsTab } from "@/features/customers/CustomerHistoryTabs";
import { CustomerTags, ReferralCard } from "@/features/customers/CustomerLoyalty";
import { CustomerNotes } from "@/features/customers/CustomerOverview";
import { CustomerPrivacy } from "@/features/customers/CustomerPrivacy";
import { CustomerContactLog, CustomerWallet } from "@/features/customers/CustomerRelationship";
import type { CustomerDetail } from "@/features/customers/types";
import { InfoCard } from "@/features/team/teamShared";
import { BookFollowUpCard } from "../BookFollowUpCard";
import type { Forecast } from "../journey";
import type { ProfileStats } from "../profileStats";
import type { BookDetail } from "../types";
import { ProfileClientCard } from "./ProfileClientCard";
import { ProfileConsents } from "./ProfileConsents";
import { ProfileForecast } from "./ProfileForecast";
import { ProfileMoment } from "./ProfileMoment";
import { ProfileNextAction } from "./ProfileNextAction";
import { ProfileSummaryKpis } from "./ProfileSummaryKpis";

export interface ProfileV2TabProps {
  detail: BookDetail;
  customer: CustomerDetail | undefined;
  nameOf: (id: string | null) => string | null;
  showMoney: boolean;
  showContact: boolean;
  formatMoney: (value: number) => string;
  now: Date;
}

const Pending = () => <Skeleton className="h-40 w-full rounded-2xl" />;

/**
 * El resumen de la ficha v2: arriba dónde está hoy (su momento) y sus números de toda la vida con su gráfica; debajo, a
 * la izquierda lo que se hace con él (qué toca, qué viene) y a la derecha quién es, sus notas y etiquetas. Lo que es contacto y permisos se fue a su pestaña.
 */
export function ProfileV2Summary({ detail, customer, nameOf, showMoney, showContact, formatMoney, now, forecast, stats, canTag, onAddNote }: ProfileV2TabProps & { forecast: Forecast; stats: ProfileStats; canTag: boolean; onAddNote: () => void }) {
  const { item } = detail;
  const { state } = item;
  const briefProps = { detail, customer, nameOf, showMoney, formatMoney };
  const lastVisit = detail.visits.find((visit) => visit.status === "completed");
  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-summary">
      <ProfileMoment row={item} visits={detail.visits} barbers={detail.barbers} nameOf={nameOf} now={now} lastBarber={lastVisit ? nameOf(lastVisit.barberId) : null} />

      {/* Sus números de toda la vida, como fila de cifras con su gráfica (las de Visitas son del periodo elegido). */}
      <ProfileSummaryKpis detail={detail} stats={stats} showMoney={showMoney} formatMoney={formatMoney} now={now} />

      {/* Dos columnas que apilan a su ritmo: la ancha es lo que se hace con él (qué toca y qué viene); la angosta, sus
          datos (con la actitud reportada), sus notas y etiquetas. */}
      <div className="grid items-start gap-stack lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col gap-stack" data-testid="profile-v2-main">
          <ProfileNextAction {...briefProps} barbers={detail.barbers} />
          <ProfileForecast now={now} row={item} forecast={forecast} nameOf={nameOf} avgTicket={stats.avgTicket} showMoney={showMoney} formatMoney={formatMoney} />
        </div>
        <aside className="flex min-w-0 flex-col gap-stack" data-testid="profile-v2-side">
          {/* Cómo se le escribe: lo que más se busca en una ficha, a la mano y no solo en «Contacto y permisos». */}
          {customer ? <ProfileClientCard customer={customer} showContact={showContact} since={state.firstVisitAt} /> : <Pending />}
          {customer ? <CustomerNotes customer={customer} onAddNote={onAddNote} showMedical={showContact} /> : <Pending />}
          {customer && <CustomerTags customer={customer} canEdit={canTag} />}
        </aside>
      </div>
    </div>
  );
}

/**
 * Fidelidad y contacto, en una pestaña: arriba sus permisos (promociones y datos de salud); a la izquierda lo que tiene a su favor (saldo, membresía, paquetes, tarjetas),
 * sus referidos y quién viene con él; a la derecha el seguimiento, lo que se le escribió y lo que acepta, y su
 * privacidad. Sus datos de contacto y sus notas van en el resumen: aquí no se repiten.
 */
export function ProfileV2Relationship({ detail, customer, showMoney, showContact, formatMoney }: ProfileV2TabProps) {
  const t = useAppT();
  return (
    <div className="flex flex-col gap-stack" data-testid="profile-v2-relationship">
      {customer ? <ProfileConsents customer={customer} /> : <Pending />}
      <div className="grid items-start gap-stack lg:grid-cols-2">
        <section className="flex min-w-0 flex-col gap-stack" aria-label={t("book.tab.loyalty")}>
          <CustomerWallet customerId={detail.item.id} formatMoney={formatMoney} showMoney={showMoney} showContact={showContact} />
          {customer ? <ReferralCard customer={customer} formatMoney={formatMoney} showMoney={showMoney} /> : <Pending />}
          {customer && (
            <InfoCard title={t("book.loyalty.guests")} description={t("book.loyalty.guestsHint")}>
              <CustomerGuestsTab customer={customer} />
            </InfoCard>
          )}
        </section>
        <section className="flex min-w-0 flex-col gap-stack" aria-label={t("book.v2.tab.contact")}>
          <BookFollowUpCard clientId={detail.item.id} />
          <CustomerContactLog customerId={detail.item.id} withConsent={false} />
          {customer ? <CustomerPrivacy customer={customer} withHealth={false} /> : <Pending />}
        </section>
      </div>
    </div>
  );
}
