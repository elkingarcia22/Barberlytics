import * as React from "react";
import { CustomerFormulasTab } from "@/features/customers/CustomerFormulasTab";
import { forecastOf, gapsOf, journeyOf } from "../journey";
import { useShopEscalation } from "../queries";
import { profileStatsOf } from "../profileStats";
import type { ProfileTab } from "./profileTabs";
import { ProfileVisits } from "./ProfileVisits";
import { ProfileLoyalty } from "./ProfileLoyalty";
import { ProfileMetrics } from "./ProfileMetrics";
import { ProfilePerson } from "./ProfilePerson";
import { ProfileSummary } from "./ProfileSummary";
import type { ProfileV2TabProps } from "./ProfileV2Tabs";
import type { VisitsIntent } from "./profileActionsModel";

/**
 * La ficha v2 de Clientes 2, por pestañas y sin pestañas dentro de pestañas:
 * - **Resumen** (la que abre): lo de cada pestaña que pide actuar ya —lo que toca, su momento, lo de la silla, sus citas,
 *   lo que tiene a su favor y lo de antes de escribirle—, con un enlace a la pestaña de donde sale (`ProfileSummary`).
 * - **Métricas**: lo que toca y todas las cifras de la ficha, sobre toda su historia y por bloques (`ProfileMetrics`).
 * - **Perfil**: quién es, cómo atenderlo, contacto, notas y etiquetas (`ProfilePerson`).
 * - **Visitas**: su historial con una sola barra de filtros (periodo, barbero, servicios, estado) y sus sub-pestañas.
 * - **Cortes**: la fórmula y las fotos de cada corte, para repetirlo (y anotar uno nuevo).
 * - **Fidelidad y contacto**: membresía en sellos, paquetes y saldo; referidos e invitados; todo lo que se le escribió en
 *   una línea; y a un lado lo que acepta y su privacidad (`ProfileLoyalty`).
 * El recorrido y lo que viene se calculan una vez aquí, con la fecha fijada al abrir la ficha.
 */
export function ProfileV2Content({ tab, canTag, onAddNote, onEdit, onTabChange, formulaRequest = 0, visitsRequest = 0, visitsIntent = null, ...props }: Omit<ProfileV2TabProps, "now"> & { tab: ProfileTab; canTag: boolean; onAddNote: () => void; onEdit?: () => void; onTabChange: (tab: ProfileTab) => void; formulaRequest?: number; visitsRequest?: number; visitsIntent?: VisitsIntent | null }) {
  const [now] = React.useState(() => new Date());
  const escalation = useShopEscalation();
  const { visits } = props.detail;
  const derived = React.useMemo(() => ({ events: journeyOf(visits, now, escalation), gaps: gapsOf(visits), forecast: forecastOf(visits, now, escalation), stats: profileStatsOf(visits) }), [visits, now, escalation]);
  const tabProps = { ...props, now };
  switch (tab) {
    case "perfil":
      return <ProfilePerson {...tabProps} canTag={canTag} onAddNote={onAddNote} onEdit={onEdit} />;
    case "visitas":
      return <ProfileVisits key={visitsRequest} {...tabProps} events={derived.events} intent={visitsIntent ?? undefined} />;
    case "cortes":
      return <CustomerFormulasTab key={formulaRequest} customerId={props.detail.item.id} startAdding={formulaRequest > 0} />;
    case "relacion":
      return <ProfileLoyalty {...tabProps} />;
    case "metricas":
      return <ProfileMetrics {...tabProps} stats={derived.stats} gaps={derived.gaps} events={derived.events} />;
    default:
      return <ProfileSummary {...tabProps} stats={derived.stats} forecast={derived.forecast} openTab={onTabChange} />;
  }
}

