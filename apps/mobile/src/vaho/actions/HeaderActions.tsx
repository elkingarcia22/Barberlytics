import { Platform, View } from "react-native";

import { railScreenTiers } from "@/components/action-rail/railTiers";
import { Menu } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";

import { runAction, type RailAction } from "./actionTypes";

/** La de crear sale de la cabecera en Android: allí es el botón flotante de Material. */
export function fabActionOf(actions: readonly RailAction[]): RailAction | undefined {
  const { primary } = railScreenTiers(actions);
  return Platform.OS === "android" && primary?.create ? primary : undefined;
}

/** HeaderActions: las acciones de la pantalla en la cabecera. Una a la vista y el resto en el «⋯». */
export function HeaderActions({ actions }: { actions: readonly RailAction[] }) {
  const { primary, inline, folded } = railScreenTiers(actions);
  const shown = primary && primary !== fabActionOf(actions) ? primary : undefined;
  const rest = [...inline, ...folded];
  if (!shown && rest.length === 0) return null;
  return (
    <View className="flex-row items-center gap-1">
      {shown ? (
        <Button variant="ghost" size="sm" loading={shown.pending} onPress={() => void runAction(shown)} accessibilityHint={shown.blockedReason ?? undefined}>
          {shown.label}
        </Button>
      ) : null}
      {rest.length > 0 ? (
        <Menu
          items={rest.map((action) => ({ id: action.id, label: action.label, destructive: action.tone === "danger", disabled: action.pending, checked: action.filter ? action.active : undefined }))}
          onSelect={(id) => {
            const action = rest.find((candidate) => candidate.id === id);
            if (action) void runAction(action);
          }}
        />
      ) : null}
    </View>
  );
}
