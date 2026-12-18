import * as React from "react";
import { ConfirmDialog } from "@/components/overlays";
import type { RailActionSpec } from "./railActions";

/**
 * Pasa las acciones de una pantalla por aquí y las que traen `confirm` piden el sí antes de
 * correr. Devuelve las acciones listas para la barra (o la cabecera) y la ventana que hay que
 * montar una vez en la pantalla. Así las tres formas de la barra —escritorio, botón flotante y
 * cabecera— preguntan igual sin que cada una sepa de confirmaciones.
 */
export function useRailConfirm(actions: readonly RailActionSpec[]): { actions: RailActionSpec[]; dialog: React.ReactNode } {
  const [pending, setPending] = React.useState<RailActionSpec | null>(null);

  const guarded = React.useMemo(
    () => actions.map((action) => (action.confirm && action.onSelect ? { ...action, onSelect: () => setPending(action) } : action)),
    [actions]
  );

  const dialog = (
    <ConfirmDialog
      open={pending !== null}
      onOpenChange={(open) => {
        if (!open) setPending(null);
      }}
      title={pending?.confirm?.title ?? ""}
      description={pending?.confirm?.description}
      confirmLabel={pending?.confirm?.confirmLabel ?? pending?.label}
      cancelLabel={pending?.confirm?.cancelLabel}
      variant={pending?.tone === "danger" ? "destructive" : "default"}
      onConfirm={() => {
        pending?.onSelect?.();
        setPending(null);
      }}
    />
  );

  return { actions: guarded, dialog };
}
