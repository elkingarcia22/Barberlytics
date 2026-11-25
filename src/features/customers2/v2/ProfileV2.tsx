import * as React from "react";
import { CustomerCutsTab } from "@/features/customers/CustomerCutsTab";
import { BookLoyaltyTab } from "../BookProfileTabs";
import { forecastOf, gapsOf, journeyOf } from "../journey";
import { profileStatsOf } from "../profileStats";
import type { ProfileTab } from "./profileTabs";
import { ProfileJourney } from "./ProfileJourney";
import { ProfileVisits } from "./ProfileVisits";
import { ProfileV2Contact, ProfileV2Summary, type ProfileV2TabProps } from "./ProfileV2Tabs";

/**
 * La ficha v2 de Clientes 2, por pestañas y sin pestañas dentro de pestañas:
 * - **Resumen**: su momento (etapa, ritmo, relación), lo que toca, lo que viene, quién es y sus números.
 * - **Recorrido**: los hitos por los que pasó, cada cuánto vuelve y con quién se corta.
 * - **Visitas**: gráficos de sus visitas y el historial.
 * - **Cortes**: la fórmula y las fotos de cada corte, para repetirlo (y anotar uno nuevo).
 * - **Fidelidad**: membresía, saldo, referidos e invitados (la misma que la ficha actual).
 * - **Contacto y permisos**: sus datos, el seguimiento, lo que se le escribió y lo que aceptó.
 * El recorrido y lo que viene se calculan una vez aquí, con la fecha fijada al abrir la ficha.
 */
export function ProfileV2Content({ tab, canTag, onAddNote, ...props }: Omit<ProfileV2TabProps, "now"> & { tab: ProfileTab; canTag: boolean; onAddNote: () => void }) {
  const [now] = React.useState(() => new Date());
  const { visits } = props.detail;
  const derived = React.useMemo(() => ({ events: journeyOf(visits, now), gaps: gapsOf(visits), forecast: forecastOf(visits, now), stats: profileStatsOf(visits) }), [visits, now]);
  const tabProps = { ...props, now };
  switch (tab) {
    case "recorrido":
      return <ProfileJourney detail={props.detail} events={derived.events} gaps={derived.gaps} nameOf={props.nameOf} />;
    case "visitas":
      return <ProfileVisits {...tabProps} />;
    case "cortes":
      return <CustomerCutsTab customerId={props.detail.item.id} />;
    case "fidelidad":
      return <BookLoyaltyTab {...props} />;
    case "contacto":
      return <ProfileV2Contact {...tabProps} />;
    default:
      return <ProfileV2Summary {...tabProps} forecast={derived.forecast} stats={derived.stats} canTag={canTag} onAddNote={onAddNote} />;
  }
}
