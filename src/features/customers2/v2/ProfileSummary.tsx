import { useAppT } from "@/app/i18n";
import { useCompactViewport } from "@/lib/viewport";
import type { Forecast } from "../journey";
import type { ProfileStats } from "../profileStats";
import { MomentTiles } from "./ProfileMoment";
import { ProfileNextAction } from "./ProfileNextAction";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { SummaryChair } from "./SummaryChair";
import { SummaryRelationship } from "./SummaryRelationship";
import { SummaryVisits } from "./SummaryVisits";
import { SummarySection, type SummaryTabLink } from "./summaryShared";

/**
 * La pestaña Resumen: lo de cada pestaña que pide actuar ya. No reemplaza nada: cada bloque dice de qué pestaña sale y
 * lleva a ella.
 * - Lo que toca ahora, con los huecos para agendarlo (de Métricas).
 * - Su momento y lo que viene, completo como en Métricas (su ritmo a escala, su etapa y de quién es cliente), y su
 *   próxima cita y la última como hojas de agenda (de Visitas). Cómo cumple sus citas y su valor de vida quedan en Métricas.
 * - Para atenderlo, en un panel: quién es (etapa, relación, condición), su actitud, su salud, su último corte, sus notas
 *   y sus etiquetas (de Perfil y Cortes).
 * - Antes de escribirle y lo que tiene a su favor, en paneles con los campos del panel de la cita (de Fidelidad).
 */
export function ProfileSummary({ detail, customer, nameOf, showMoney, showContact, formatMoney, now, stats, forecast, openTab }: ProfileV2TabProps & { stats: ProfileStats; forecast: Forecast; openTab: SummaryTabLink }) {
  const t = useAppT();
  const { item, visits, barbers } = detail;
  const compact = useCompactViewport();
  const chair = <SummaryChair detail={detail} customer={customer} nameOf={nameOf} showContact={showContact} openTab={openTab} />;

  return (
    <div className="flex flex-col gap-8" data-testid="profile-v2-summary">
      {/* Lo que toca hoy, en una franja: solo aquí, no se repite en Métricas. */}
      <ProfileNextAction compact detail={detail} customer={customer} nameOf={nameOf} showMoney={showMoney} formatMoney={formatMoney} barbers={barbers} />

      {/* Con el teléfono en la mano la persona está en la silla: lo que hay que tener en cuenta va antes que su ritmo. */}
      {compact && chair}

      <SummarySection title={t("book.v2.rhythmForecast.section")} openTab={openTab}>
        <MomentTiles row={item} visits={visits} barbers={barbers} nameOf={nameOf} now={now} forecast={forecast} avgTicket={stats.avgTicket} showMoney={showMoney} formatMoney={formatMoney} />
        <SummaryVisits visits={visits} barbers={barbers} nameOf={nameOf} now={now} />
      </SummarySection>

      {/* Lo de la silla y lo de antes de escribirle, mitad y mitad; debajo, a lo ancho, lo que tiene a su favor. */}
      <div className="grid grid-cols-1 gap-stack lg:grid-cols-2">
        {!compact && chair}
        <SummaryRelationship clientId={item.id} showMoney={showMoney} formatMoney={formatMoney} now={now} openTab={openTab} favorClassName="lg:col-span-2" />
      </div>
    </div>
  );
}
