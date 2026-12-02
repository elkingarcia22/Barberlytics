import { useAppT } from "@/app/i18n";
import { ShellRailSlot } from "@/components/app-shell";
import { DataListActionRail, ScreenHeaderActions, useActionsPlacement } from "@/components/action-rail";
import { useAccess } from "@/features/access";
import { FollowUpRulesModal } from "./FollowUpRulesModal";
import { useFollowUpRulesAction, useRulesParam } from "./useFollowUpRulesAction";

/** El modal a pantalla completa de las reglas, montado una vez por pantalla de Clientes. Lo abre la URL. */
export function FollowUpRulesHost() {
  const { role } = useAccess();
  const [open, setOpen] = useRulesParam();
  if (role !== "owner" && role !== "admin") return null;
  return <FollowUpRulesModal open={open} onOpenChange={setOpen} />;
}

/**
 * Para las pantallas de Clientes que no tienen acciones propias (Retención): la acción de las reglas sola, en la barra
 * o en la cabecera según la preferencia. Las que sí las tienen la suman a su lista con `useFollowUpRulesAction`.
 */
export function FollowUpRulesActions() {
  const t = useAppT();
  const action = useFollowUpRulesAction();
  const [placement] = useActionsPlacement();
  if (!action) return null;
  if (placement === "inline") return <ScreenHeaderActions actions={[action]} moreLabel={t("action.more")} />;
  return (
    <ShellRailSlot>
      <DataListActionRail actions={[action]} selectedCount={0} onClearSelection={() => undefined} />
    </ShellRailSlot>
  );
}
