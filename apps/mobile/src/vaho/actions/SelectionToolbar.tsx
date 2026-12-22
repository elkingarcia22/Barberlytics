import * as React from "react";
import { AccessibilityInfo, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { railActionLabel, railSelectionTiers, selectionLabel } from "@/components/action-rail/railTiers";
import { useHideTabBar } from "~/vaho/navigation/tabBar";
import { useMenuSheet } from "~/vaho/overlays";

import { RailButton } from "./RailButton";
import { runAction, type RailAction } from "./actionTypes";

const INLINE_LIMIT = Platform.select({ android: 4, default: 3 });
const MIN_BOTTOM = 12;

/**
 * SelectionToolbar: lo que en la web es la barra flotante (`action-rail-shell`). Sale abajo al marcar la
 * primera fila, en el lugar de las pestañas, y reparte con la regla de la web: unas a la vista y el resto en «Más».
 */
export interface SelectionToolbarProps {
  actions: readonly RailAction[];
  selectedCount: number;
  /** Concordancia: «3 seleccionadas» frente a «3 seleccionados». */
  gender?: "f" | "m";
  /** Después de hacer una acción: normalmente, salir de la selección. */
  onDone?: () => void;
}

export function SelectionToolbar({ actions, selectedCount, gender = "m", onDone }: SelectionToolbarProps) {
  const { bottom } = useSafeAreaInsets();
  const { inline, folded } = railSelectionTiers(actions, selectedCount, INLINE_LIMIT);
  const visible = selectedCount > 0 && inline.length > 0;
  useHideTabBar(visible);
  const run = async (action: RailAction) => {
    if (await runAction(action)) onDone?.();
  };
  const openMore = useMenuSheet((id) => {
    const action = folded.find((candidate) => candidate.id === id);
    if (action) void run(action);
  });
  const count = selectionLabel(selectedCount, gender);
  const announced = React.useRef(false);
  React.useEffect(() => {
    if (selectedCount > 0) AccessibilityInfo.announceForAccessibility(announced.current ? count : `Modo selección, ${count}`);
    announced.current = selectedCount > 0;
  }, [selectedCount, count]);

  if (!visible) return null;
  // El número ya está en el título: repetirlo en cada botón no deja leer el verbo.
  return (
    <View accessibilityRole="toolbar" accessibilityLabel={count} className="flex-row border-t border-border/60 bg-surface px-2 pt-1.5" style={{ paddingBottom: Math.max(bottom, MIN_BOTTOM) }}>
      {inline.map((action) => (
        <RailButton
          key={action.id}
          icon={action.icon}
          label={action.label}
          tone={action.tone}
          pending={action.pending}
          blockedReason={action.blockedReason}
          accessibilityLabel={railActionLabel(action, selectedCount)}
          onPress={() => void run(action)}
        />
      ))}
      {folded.length > 0 ? (
        <RailButton
          icon="more"
          label="Más"
          accessibilityLabel="Más acciones"
          onPress={() => openMore(folded.map((action) => ({ id: action.id, label: railActionLabel(action, selectedCount), destructive: action.tone === "danger", disabled: action.pending })), count)}
        />
      ) : null}
    </View>
  );
}
