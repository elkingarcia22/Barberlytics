import { describeError } from "@/lib/api/errors";
import { Alert } from "~/vaho/feedback";
import { Button } from "~/vaho/primitives";

import { NO_ACTIVE_BRANCH } from "./useBranchList";

/** Sin sucursal no se puede cobrar, agendar ni crear: por qué falta y volver a pedirla. */
export function BranchAlert({ error, onRetry }: { error: unknown; onRetry: () => Promise<unknown> }) {
  return (
    <Alert tone="warning" title={error === NO_ACTIVE_BRANCH ? "No hay ninguna sucursal activa" : "No pudimos traer tus sucursales"} action={<Button size="sm" variant="outline" onPress={() => void onRetry()}>Intentar de nuevo</Button>}>
      {describeError(error).description}
    </Alert>
  );
}
