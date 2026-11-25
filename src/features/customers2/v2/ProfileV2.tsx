import * as React from "react";
import { CustomerFormulasTab } from "@/features/customers/CustomerFormulasTab";
import { forecastOf, gapsOf, journeyOf } from "../journey";
import { profileStatsOf } from "../profileStats";
import type { ProfileTab } from "./profileTabs";
import { SegmentedControl } from "@/components/selection";
import { useAppT } from "@/app/i18n";
import { useJourneyVersion, type JourneyVersion } from "./journeyVersion";
import { ProfileJourney } from "./ProfileJourney";
import { ProfileJourneyExplorer } from "./ProfileJourneyExplorer";
import { ProfileVisits } from "./ProfileVisits";
import { ProfileV2Relationship, ProfileV2Summary, type ProfileV2TabProps } from "./ProfileV2Tabs";

/**
 * La ficha v2 de Clientes 2, por pestañas y sin pestañas dentro de pestañas:
 * - **Resumen**: su momento (etapa, ritmo, relación), lo que toca, lo que viene, quién es y sus números.
 * - **Recorrido**: en dos versiones. El «Explorador» (por defecto): su historial con buscador y filtros, cada visita
 *   con su detalle, y con quién se corta con el detalle de cada barbero. La «Línea de tiempo» de antes: los hitos.
 * - **Visitas**: gráficos de sus visitas; el historial visita a visita va aquí solo con la Línea de tiempo (con el
 *   Explorador vive en Recorrido y aquí quedan los productos, para no contarlo dos veces).
 * - **Cortes**: la fórmula y las fotos de cada corte, para repetirlo (y anotar uno nuevo).
 * - **Fidelidad y contacto**: saldo, membresía, referidos e invitados; el seguimiento, lo que se le escribió, lo que acepta y su privacidad.
 * El recorrido y lo que viene se calculan una vez aquí, con la fecha fijada al abrir la ficha.
 */
export function ProfileV2Content({ tab, canTag, onAddNote, ...props }: Omit<ProfileV2TabProps, "now"> & { tab: ProfileTab; canTag: boolean; onAddNote: () => void }) {
  const [now] = React.useState(() => new Date());
  const { visits } = props.detail;
  const derived = React.useMemo(() => ({ events: journeyOf(visits, now), gaps: gapsOf(visits), forecast: forecastOf(visits, now), stats: profileStatsOf(visits) }), [visits, now]);
  const tabProps = { ...props, now };
  const [journeyVersion, setJourneyVersion] = useJourneyVersion();
  switch (tab) {
    case "recorrido":
      return (
        <div className="flex flex-col gap-stack">
          <JourneyVersionToggle value={journeyVersion} onChange={setJourneyVersion} />
          {journeyVersion === "explorar" ? (
            <ProfileJourneyExplorer detail={props.detail} events={derived.events} gaps={derived.gaps} nameOf={props.nameOf} showMoney={props.showMoney} formatMoney={props.formatMoney} />
          ) : (
            <ProfileJourney detail={props.detail} events={derived.events} gaps={derived.gaps} nameOf={props.nameOf} />
          )}
        </div>
      );
    case "visitas":
      return <ProfileVisits {...tabProps} historyInJourney={journeyVersion === "explorar"} />;
    case "cortes":
      return <CustomerFormulasTab customerId={props.detail.item.id} />;
    case "relacion":
      return <ProfileV2Relationship {...tabProps} />;
    default:
      return <ProfileV2Summary {...tabProps} forecast={derived.forecast} stats={derived.stats} canTag={canTag} onAddNote={onAddNote} />;
  }
}

/** Cambiar entre el Explorador y la Línea de tiempo del Recorrido. */
function JourneyVersionToggle({ value, onChange }: { value: JourneyVersion; onChange: (next: JourneyVersion) => void }) {
  const t = useAppT();
  return (
    <div className="flex justify-end" data-testid="journey-version">
      <SegmentedControl
        size="sm"
        variant="outline"
        ariaLabel={t("book.v2.explorer.version")}
        value={value}
        onChange={(next) => onChange(next as JourneyVersion)}
        options={[
          { value: "explorar", label: t("book.v2.explorer.versionExplorer") },
          { value: "linea", label: t("book.v2.explorer.versionTimeline") },
        ]}
      />
    </div>
  );
}
