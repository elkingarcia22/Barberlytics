import { useCustomerPermissions } from "@/features/customers/customerAccess";
import { daysToBirthday } from "@/features/customers/groupFilter";
import { PeekLensCard } from "../PeekLensCard";
import { peekLensOf } from "../peekLens";
import { nextActionOf } from "../nextAction";
import { ProfileNextAction } from "./ProfileNextAction";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import { SummaryChair } from "./SummaryChair";
import { SummaryRelationship } from "./SummaryRelationship";
import type { SummaryTabLink } from "./summaryShared";

/**
 * La pestaña Resumen: lo de cada pestaña que pide actuar ya, en una sola vista. No reemplaza nada: cada bloque sale de su
 * pestaña, lleva a ella («Ver en…») y allí sigue entero.
 * - A la izquierda, lo que se hace: lo que toca con él, con los huecos para agendarlo (de Métricas), y su momento con
 *   sus cifras según lo que toca —el mismo lente del vistazo de la lista—: su próxima cita y la última (de Visitas), su
 *   actitud y su fórmula (de Perfil y Cortes), sus faltas o cuánto lleva tarde; y lo de la silla que la tarjeta no cuenta
 *   (su salud y la última nota, de Perfil).
 * - A la derecha, lo que se consulta antes de actuar: lo que tiene a su favor y lo de antes de escribirle (de Fidelidad
 *   y contacto).
 */
export function ProfileSummary({ detail, customer, nameOf, showMoney, showContact, formatMoney, now, openTab }: ProfileV2TabProps & { openTab: SummaryTabLink }) {
  const perms = useCustomerPermissions();
  const { item, visits } = detail;
  const birthdayInDays = daysToBirthday(customer?.birthDate ?? null, now);
  const action = nextActionOf({ row: item, visits, birthdayInDays, now });
  const lens = peekLensOf({ action: action.id, completedVisits: item.state.completedVisits, showMoney: perms.showMoney });
  const brief = { detail, customer, nameOf, showMoney, formatMoney };

  return (
    <div className="grid items-start gap-stack xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]" data-testid="profile-v2-summary">
      <div className="flex min-w-0 flex-col gap-stack">
        <ProfileNextAction {...brief} barbers={detail.barbers} />
        <PeekLensCard lens={lens} detail={detail} customer={customer} nameOf={nameOf} birthdayInDays={birthdayInDays} now={now} formatMoney={formatMoney} />
        <SummaryChair customer={customer} showContact={showContact} openTab={openTab} />
      </div>
      <aside className="flex min-w-0 flex-col gap-stack">
        <SummaryRelationship clientId={item.id} showMoney={showMoney} formatMoney={formatMoney} now={now} openTab={openTab} />
      </aside>
    </div>
  );
}
