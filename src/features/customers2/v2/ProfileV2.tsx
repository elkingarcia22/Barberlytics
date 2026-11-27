import * as React from "react";
import { CustomerFormulasTab } from "@/features/customers/CustomerFormulasTab";
import { forecastOf, gapsOf, journeyOf } from "../journey";
import { profileStatsOf } from "../profileStats";
import type { ProfileTab } from "./profileTabs";
import { ProfileVisits } from "./ProfileVisits";
import { ProfileLoyalty } from "./ProfileLoyalty";
import { ProfileMetrics } from "./ProfileMetrics";
import { ProfilePerson } from "./ProfilePerson";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";

/**
 * La ficha v2 de Clientes 2, por pestañas y sin pestañas dentro de pestañas:
 * - **Métricas**: lo que toca y todas las cifras de la ficha, sobre toda su historia y por bloques (`ProfileMetrics`). Las
 *   cifras solo viven aquí.
 * - **Perfil**: quién es, cómo atenderlo, contacto, notas y etiquetas (`ProfilePerson`).
 * - **Visitas**: su historial con una sola barra de filtros (periodo, barbero, servicios, estado) y sus sub-pestañas.
 * - **Cortes**: la fórmula y las fotos de cada corte, para repetirlo (y anotar uno nuevo).
 * - **Fidelidad y contacto**: membresía en sellos, paquetes y saldo; referidos e invitados; todo lo que se le escribió en
 *   una línea; y a un lado lo que acepta y su privacidad (`ProfileLoyalty`).
 * El recorrido y lo que viene se calculan una vez aquí, con la fecha fijada al abrir la ficha.
 */
export function ProfileV2Content({ tab, canTag, onAddNote, ...props }: Omit<ProfileV2TabProps, "now"> & { tab: ProfileTab; canTag: boolean; onAddNote: () => void }) {
  const [now] = React.useState(() => new Date());
  const { visits } = props.detail;
  const derived = React.useMemo(() => ({ events: journeyOf(visits, now), gaps: gapsOf(visits), forecast: forecastOf(visits, now), stats: profileStatsOf(visits) }), [visits, now]);
  const tabProps = { ...props, now };
  switch (tab) {
    case "perfil":
      return <ProfilePerson {...tabProps} canTag={canTag} onAddNote={onAddNote} />;
    case "visitas":
      return <ProfileVisits {...tabProps} events={derived.events} />;
    case "cortes":
      return <CustomerFormulasTab customerId={props.detail.item.id} />;
    case "relacion":
      return <ProfileLoyalty {...tabProps} />;
    default:
      return <ProfileMetrics {...tabProps} stats={derived.stats} gaps={derived.gaps} forecast={derived.forecast} />;
  }
}

