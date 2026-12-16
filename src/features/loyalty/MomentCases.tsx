import { useAppT } from "@/app/i18n";
import { QueryBoundary } from "@/lib/query";
import { Skeleton } from "@/components/ui/skeleton";
import { useBranchId } from "@/features/team/teamUtils";
import { FollowUpWorkspace } from "@/features/customers2/FollowUpsPage";
import { useFollowUpsQuery } from "@/features/customers2/queries";
import { useLoyaltySettingsAction } from "./useLoyaltySettingsAction";

/** El ancla de la sección: «Ver los casos» de cada momento baja hasta aquí. */
export const MOMENT_CASES_ID = "moment-cases";

/**
 * Los casos de los momentos (cumpleaños, gracias, aniversario, visita número N, algo por vencer): los que toca
 * escribir o llamar y lo que pasó con cada uno. Son de Fidelización: no salen en Clientes › Seguimiento, que es
 * para recuperar clientes. Misma tabla y mismo panel del cliente que allá, pero solo con los momentos.
 */
export function MomentCases() {
  const t = useAppT();
  const query = useFollowUpsQuery(useBranchId(), "moments");
  // La barra de la pantalla la pone la tabla: con «Configurar» de Fidelización, no con las reglas del seguimiento.
  const settingsAction = useLoyaltySettingsAction("momentos");
  return (
    <section id={MOMENT_CASES_ID} aria-label={t("loyalty.moments.cases.title")} className="scroll-mt-24" data-testid="moment-cases">
      <QueryBoundary query={query} loading={<Skeleton className="h-72 w-full rounded-2xl" />}>
        {(data) => <FollowUpWorkspace data={data} scope="moments" tableTitle={t("loyalty.moments.cases.title")} screenAction={settingsAction} />}
      </QueryBoundary>
    </section>
  );
}
