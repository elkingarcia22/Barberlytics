import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { useBranchId } from "@/features/team/teamUtils";
import { FollowUpWorkspace, FollowUpWorkspaceSkeleton } from "@/features/customers2/FollowUpsPage";
import { useFollowUpsQuery } from "@/features/customers2/queries";
import { useLoyaltySettingsAction } from "./useLoyaltySettingsAction";

/**
 * Fidelización › Momentos con el molde de Seguimiento: las mismas tres cifras arriba (sobre los casos de la tabla), «Por atender» con lo que toca escribir o
 * llamar por un momento (cumpleaños, gracias, aniversario, visita número N, algo por vencer) y la tabla con lo que pasó
 * con cada uno; cada cliente abre su panel. Son de Fidelización: no salen en Clientes › Seguimiento, que es para
 * recuperar clientes. Cada momento frente a los apartados se mira en el Resumen.
 */
export function MomentCases() {
  const t = useAppT();
  const query = useFollowUpsQuery(useBranchId(), "moments");
  // La barra de la pantalla la pone la tabla: con «Configurar» de Fidelización, no con las reglas del seguimiento.
  const settingsAction = useLoyaltySettingsAction("momentos");
  return (
    <section aria-label={t("loyalty.moments.cases.title")} data-testid="moment-cases">
      <QueryBoundary
        query={query}
        loading={<FollowUpWorkspaceSkeleton testId="moments-loading" />}
      >
        {(data) => (
          <FollowUpWorkspace
            data={data}
            scope="moments"
            tableTitle={t("loyalty.moments.cases.title")}
            screenAction={settingsAction}
            attentionLabel={t("loyalty.moments.attention")}
          />
        )}
      </QueryBoundary>
    </section>
  );
}
