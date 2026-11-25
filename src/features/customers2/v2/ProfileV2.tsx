import * as React from "react";
import { CustomerFormulasTab } from "@/features/customers/CustomerFormulasTab";
import { forecastOf, gapsOf, journeyOf } from "../journey";
import { profileStatsOf } from "../profileStats";
import type { ProfileTab } from "./profileTabs";
import { ProfileJourneyExplorer } from "./ProfileJourneyExplorer";
import { ProfileVisits } from "./ProfileVisits";
import { ProfileV2Relationship, ProfileV2Summary, type ProfileV2TabProps } from "./ProfileV2Tabs";

/**
 * La ficha v2 de Clientes 2, por pestañas y sin pestañas dentro de pestañas:
 * - **Resumen**: su momento (etapa, ritmo, relación), lo que toca, lo que viene, quién es y sus números.
 * - **Recorrido**: su historial con buscador y filtros, cada visita y cada barbero desplegables con su detalle, y cada
 *   cuánto vuelve.
 * - **Visitas**: gráficos de sus visitas y los productos que se lleva (el historial visita a visita vive en Recorrido).
 * - **Cortes**: la fórmula y las fotos de cada corte, para repetirlo (y anotar uno nuevo).
 * - **Fidelidad y contacto**: saldo, membresía, referidos e invitados; el seguimiento, lo que se le escribió, lo que acepta y su privacidad.
 * El recorrido y lo que viene se calculan una vez aquí, con la fecha fijada al abrir la ficha.
 */
export function ProfileV2Content({ tab, canTag, onAddNote, ...props }: Omit<ProfileV2TabProps, "now"> & { tab: ProfileTab; canTag: boolean; onAddNote: () => void }) {
  const [now] = React.useState(() => new Date());
  const { visits } = props.detail;
  const derived = React.useMemo(() => ({ events: journeyOf(visits, now), gaps: gapsOf(visits), forecast: forecastOf(visits, now), stats: profileStatsOf(visits) }), [visits, now]);
  const tabProps = { ...props, now };
  switch (tab) {
    case "recorrido":
      return <ProfileJourneyExplorer detail={props.detail} events={derived.events} gaps={derived.gaps} nameOf={props.nameOf} showMoney={props.showMoney} formatMoney={props.formatMoney} />;
    case "visitas":
      return <ProfileVisits {...tabProps} />;
    case "cortes":
      return <CustomerFormulasTab customerId={props.detail.item.id} />;
    case "relacion":
      return <ProfileV2Relationship {...tabProps} />;
    default:
      return <ProfileV2Summary {...tabProps} forecast={derived.forecast} stats={derived.stats} canTag={canTag} onAddNote={onAddNote} />;
  }
}

