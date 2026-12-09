import * as React from "react";
import { useAppT } from "@/app/i18n";
import { ConfirmDialog } from "@/components/overlays";
import type { FollowUpActions, FollowUpTarget } from "./useFollowUpActions";

/**
 * Descartar del seguimiento pide confirmación antes (uno o varios), desde la cola, Resultados o el panel del caso:
 * `ask` abre la pregunta y `dialog` se pinta una vez en la pantalla que lo usa.
 */
export function useDiscardConfirm(actions: Pick<FollowUpActions, "discard" | "busy">): { ask: (targets: readonly FollowUpTarget[]) => void; dialog: React.ReactNode } {
  const t = useAppT();
  const [targets, setTargets] = React.useState<readonly FollowUpTarget[] | null>(null);
  const dialog = (
    <ConfirmDialog
      open={targets !== null}
      onOpenChange={(open) => !open && setTargets(null)}
      variant="destructive"
      title={targets?.length === 1 ? t("book.fu.discard.titleOne", { name: targets[0].name }) : t("book.fu.discard.titleMany", { count: targets?.length ?? 0 })}
      description={t(targets?.length === 1 ? "book.fu.discard.hintOne" : "book.fu.discard.hint")}
      confirmLabel={t("book.fu.action.discard")}
      cancelLabel={t("common.cancel")}
      loading={actions.busy}
      onConfirm={() => {
        if (targets) actions.discard(targets);
        setTargets(null);
      }}
    />
  );
  return { ask: (next) => next.length > 0 && setTargets(next), dialog };
}
