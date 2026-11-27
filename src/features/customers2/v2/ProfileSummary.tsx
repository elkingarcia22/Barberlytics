import * as React from "react";
import { useAppT } from "@/app/i18n";
import { useLocale } from "@/i18n";
import type { Forecast } from "../journey";
import type { ProfileStats } from "../profileStats";
import { ProfileNextAction } from "./ProfileNextAction";
import { LifetimeCard, ReliabilityCard } from "./ProfileSummaryKpis";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { RhythmForecast } from "./RhythmForecast";
import { SummaryChair } from "./SummaryChair";
import { SummaryRelationship } from "./SummaryRelationship";
import { FactCard, SummarySection, type SummaryTabLink } from "./summaryShared";
import { useSummarySeries } from "./summarySeries";

const DAY_TIME: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" };
const DAY: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };

/**
 * La pestaña Resumen: lo de cada pestaña que pide actuar ya, con el lenguaje de Métricas (la franja de lo que toca, la
 * gráfica de su ritmo y tarjetas de cifras). No reemplaza nada: cada bloque dice de qué pestaña sale y lleva a ella.
 * - Lo que toca ahora, con los huecos para agendarlo (de Métricas).
 * - Su momento: su ritmo y lo que viene a escala; su próxima cita y la última (de Visitas); cómo cumple sus citas y lo
 *   que lleva con la barbería (de Métricas).
 * - Para atenderlo: actitud, salud, último corte y última nota (de Perfil y Cortes).
 * - Antes de escribirle: seguimiento y último contacto, cuánto se le escribe, membresía y lo que tiene a su favor (de
 *   Fidelidad y contacto).
 */
export function ProfileSummary({ detail, customer, nameOf, showMoney, showContact, formatMoney, now, stats, forecast, openTab }: ProfileV2TabProps & { stats: ProfileStats; forecast: Forecast; openTab: SummaryTabLink }) {
  const t = useAppT();
  const { formatDate } = useLocale();
  const { item, visits } = detail;
  const { growth } = useSummarySeries(detail, now, showMoney);
  const upcoming = React.useMemo(() => visits.filter((visit) => visit.status === "booked" && new Date(visit.start) > now).sort((a, b) => a.start.localeCompare(b.start))[0], [visits, now]);
  const last = React.useMemo(() => visits.filter((visit) => visit.status === "completed" && new Date(visit.start) <= now).sort((a, b) => b.start.localeCompare(a.start))[0], [visits, now]);
  const line = (visit: { barberId: string | null; service: string }) => [visit.service, nameOf(visit.barberId)].filter(Boolean).join(" · ");
  const when = (iso: string, format: Intl.DateTimeFormatOptions) => capitalize(formatDate(new Date(iso), format).replace(".", ""));

  return (
    <div className="flex flex-col gap-8" data-testid="profile-v2-summary">
      {/* Lo que toca hoy, en una franja, como arriba de Métricas. */}
      <ProfileNextAction compact detail={detail} customer={customer} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} barbers={detail.barbers} />

      <SummarySection title={t("book.v2.summary.momentTitle")} see="metricas" openTab={openTab}>
        <RhythmForecast row={item} forecast={forecast} now={now} nameOf={nameOf} avgTicket={stats.avgTicket} showMoney={showMoney} formatMoney={formatMoney} />
        <div className="grid grid-cols-1 gap-stack sm:grid-cols-2 xl:grid-cols-4" data-testid="profile-summary-visits">
          <FactCard label={t("book.v2.summary.nextVisit")} value={upcoming ? when(upcoming.start, DAY_TIME) : ""} empty={t("book.v2.summary.noNext")} caption={upcoming ? line(upcoming) : undefined} icon="calendar" tone="positive" />
          <FactCard label={t("book.v2.summary.lastVisit")} value={last ? when(last.start, DAY) : ""} empty={t("book.v2.summary.noLast")} caption={last ? line(last) : undefined} icon="clock" />
          <ReliabilityCard detail={detail} stats={stats} />
          <LifetimeCard detail={detail} stats={stats} showMoney={showMoney} formatMoney={formatMoney} growth={growth} />
        </div>
      </SummarySection>

      <SummaryChair customer={customer} nameOf={nameOf} showContact={showContact} openTab={openTab} />
      <SummaryRelationship clientId={item.id} customer={customer} showMoney={showMoney} formatMoney={formatMoney} now={now} openTab={openTab} />
    </div>
  );
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
