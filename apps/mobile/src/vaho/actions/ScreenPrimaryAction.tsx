import { ActionFab } from "./ActionFab";
import { primaryActionOf } from "./actionGroups";
import { runAction, type RailAction } from "./actionTypes";

/** El botón redondo con la principal de estas acciones; sin principal, nada. Solo en la agenda: lo pone `ModuleScreen` con `roundPrimary`. */
export function ScreenPrimaryAction({ actions }: { actions: readonly RailAction[] }) {
  const primary = primaryActionOf(actions);
  if (!primary) return null;
  return <ActionFab label={primary.label} icon={primary.icon} blockedReason={primary.blockedReason} onPress={() => void runAction(primary)} />;
}
