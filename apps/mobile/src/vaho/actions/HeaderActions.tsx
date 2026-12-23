import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { useHeaderAccount } from "~/vaho/navigation/headerAccount";
import { DEFAULT_MENU_LABEL } from "~/vaho/overlays/menuTypes";
import { Button } from "~/vaho/primitives";
import { useFontScale } from "~/vaho/typography";

import { actionGroups } from "./actionGroups";
import { useActionsSheet } from "./actionsSheetStore";
import type { RailAction } from "./actionTypes";

/**
 * HeaderActions: lo único que va a la derecha de la cabecera. El «⋯», que abre la hoja con todo lo que la
 * pantalla sabe hacer salvo la principal, y en las pantallas de las pestañas el avatar de la cuenta.
 */
export function HeaderActions({ actions, title = DEFAULT_MENU_LABEL }: { actions: readonly RailAction[]; title?: string }) {
  const account = useHeaderAccount();
  const scale = useFontScale();
  const open = useActionsSheet({ title, actions });
  const count = actionGroups(actions).reduce((sum, group) => sum + group.actions.length, 0);
  if (count === 0 && !account) return null;
  return (
    <View className="flex-row items-center gap-1">
      {account}
      {count > 0 ? (
        // `rows` decide si la hoja mide su contenido: con la letra grande caben menos filas.
        <Button variant="ghost" size="icon" aria-label={DEFAULT_MENU_LABEL} onPress={() => open({ rows: String(Math.ceil(count * scale)) })}>
          <View style={{ transform: [{ rotate: "90deg" }] }}>
            <ThemaIcon name="more" />
          </View>
        </Button>
      ) : null}
    </View>
  );
}
