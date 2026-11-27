import * as React from "react";
import { CustomerFormulasTab } from "@/features/customers/CustomerFormulasTab";
import { forecastOf, gapsOf, journeyOf } from "../journey";
import { profileStatsOf } from "../profileStats";
import type { ProfileTab } from "./profileTabs";
import { ProfileVisits } from "./ProfileVisits";
import { ProfileLoyalty } from "./ProfileLoyalty";
import { ProfileMetrics } from "./ProfileMetrics";
import { ProfilePerson } from "./ProfilePerson";
import { ProfileV2Summary, type ProfileV2TabProps } from "./ProfileV2Tabs";

/**
 * La ficha v2 de Clientes 2, por pestañas y sin pestañas dentro de pestañas:
 * - **Resumen** (cifras juntas): todas las cifras de la ficha, sobre toda su historia y por bloques (`ProfileMetrics`).
 * - **Perfil** (cifras juntas): quién es, cómo atenderlo, contacto, notas y etiquetas (`ProfilePerson`).
 * - **Resumen** (cifras por pestaña): su momento (etapa, ritmo, relación), lo que toca, lo que viene, quién es y sus números.
 * - **Visitas**: el recorrido y las visitas juntos: filtros comunes, cifras del periodo, su historial desplegable,
 *   cada cuánto vuelve, cuándo viene, lo que pide, con quién se corta, cómo reserva y paga, y los productos.
 * - **Cortes**: la fórmula y las fotos de cada corte, para repetirlo (y anotar uno nuevo).
 * - **Fidelidad y contacto**: cuatro cifras arriba; membresía en sellos, paquetes y saldo; referidos e invitados; todo lo
 *   que se le escribió en una línea; y a un lado lo que acepta y su privacidad (`ProfileLoyalty`).
 * El recorrido y lo que viene se calculan una vez aquí, con la fecha fijada al abrir la ficha.
 */
export function ProfileV2Content({ tab, metricsInTabs, canTag, onAddNote, ...props }: Omit<ProfileV2TabProps, "now"> & { tab: ProfileTab; /** Cada pestaña trae sus cifras (sin «Resumen 2»); si no, solo «Resumen 2» las tiene. */ metricsInTabs: boolean; canTag: boolean; onAddNote: () => void }) {
  const [now] = React.useState(() => new Date());
  const { visits } = props.detail;
  const derived = React.useMemo(() => ({ events: journeyOf(visits, now), gaps: gapsOf(visits), forecast: forecastOf(visits, now), stats: profileStatsOf(visits) }), [visits, now]);
  const tabProps = { ...props, now };
  switch (tab) {
    case "perfil":
      return <ProfilePerson {...tabProps} canTag={canTag} onAddNote={onAddNote} />;
    case "visitas":
      return <ProfileVisits {...tabProps} withMetrics={metricsInTabs} events={derived.events} gaps={derived.gaps} />;
    case "cortes":
      return <CustomerFormulasTab customerId={props.detail.item.id} />;
    case "relacion":
      return <ProfileLoyalty {...tabProps} withMetrics={metricsInTabs} />;
    default:
      // Con las cifras juntas el Resumen es el tablero; si no, el resumen de antes con sus cifras.
      if (!metricsInTabs) return <ProfileMetrics {...tabProps} stats={derived.stats} gaps={derived.gaps} forecast={derived.forecast} />;
      return <ProfileV2Summary {...tabProps} withMetrics={metricsInTabs} forecast={derived.forecast} stats={derived.stats} canTag={canTag} onAddNote={onAddNote} />;
  }
}

