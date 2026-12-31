import { useLocalSearchParams } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Heading, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";
import { goBack } from "~/vaho/navigation/goBack";

import { actionGroups } from "./actionGroups";
import { useActionsSheetEntry } from "./actionsSheetStore";
import { runAction, type RailAction } from "./actionTypes";

const MIN_BOTTOM = 16;
/** Más filas que estas no caben a lo alto de su contenido: la hoja se abre a media altura y se desliza. */
export const SHORT_SHEET_ROWS = 7;

function ActionRow({ action, first, onPress }: { action: RailAction; first: boolean; onPress: () => void }) {
  const danger = action.tone === "danger";
  const isChoice = action.active !== undefined;
  return (
    <VahoPressable
      accessibilityRole={isChoice ? "checkbox" : "button"}
      accessibilityLabel={[action.label, action.value].filter(Boolean).join(", ")}
      accessibilityHint={action.blockedReason ?? undefined}
      accessibilityState={isChoice ? { checked: action.active } : undefined}
      aria-checked={isChoice ? action.active : undefined}
      disabled={action.pending}
      onPress={onPress}
      className={cn("min-h-12 flex-row items-center gap-3 px-card py-2.5", !first && "border-t border-border/60")}
      pressedClassName="active:bg-muted"
    >
      <ThemaIcon name={action.icon} tone={danger ? "negative" : "muted"} />
      <View className="flex-1 gap-0.5">
        <Text weight="medium" className={cn(danger && "text-destructive-text", action.blockedReason && "text-text-muted")}>
          {action.label}
        </Text>
        {action.blockedReason ? (
          <Text size="sm" tone="muted">
            {action.blockedReason}
          </Text>
        ) : null}
      </View>
      {action.value ? (
        <Text tone="muted" className="shrink">
          {action.value}
        </Text>
      ) : null}
      {action.active ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
    </VahoPressable>
  );
}

/** El contenido de la hoja, sin la hoja: también lo pinta la ficha de la doc. */
export function ActionsSheetPanel({ title, actions, onBeforeAction }: { title: string; actions: readonly RailAction[]; onBeforeAction?: () => void }) {
  return (
    <View className="gap-4 px-page pt-6">
      <Heading level={3}>{title}</Heading>
      {actionGroups(actions).map((group) => (
        <View key={group.id} className="gap-1.5">
          {group.title ? (
            <Text variant="eyebrow" accessibilityRole="header" className="px-card">
              {group.title}
            </Text>
          ) : null}
          <View className="overflow-hidden rounded-2xl border border-border/60 bg-card">
            {group.actions.map((action, index) => (
              <ActionRow
                key={action.id}
                action={action}
                first={index === 0}
                onPress={() => {
                  // Lo que no se puede ya dice por qué en la fila: la hoja se queda.
                  if (action.blockedReason) return;
                  onBeforeAction?.();
                  void runAction(action);
                }}
              />
            ))}
          </View>
        </View>
      ))}
    </View>
  );
}

/** ActionsSheet: la hoja de «Más acciones» de una pantalla (ruta `/acciones/[id]`). */
export function ActionsSheet() {
  const { id, rows } = useLocalSearchParams<{ id: string; rows?: string }>();
  const { bottom } = useSafeAreaInsets();
  const entry = useActionsSheetEntry(id);
  if (!entry) return null;
  const panel = <ActionsSheetPanel title={entry.title} actions={entry.actions} onBeforeAction={goBack} />;
  const paddingBottom = Math.max(bottom, MIN_BOTTOM);
  // La hoja que mide su contenido no puede llevar scroll dentro.
  if (Number(rows) <= SHORT_SHEET_ROWS) return <View className="bg-background" style={{ paddingBottom }}>{panel}</View>;
  return (
    <ScrollView className="flex-1 bg-background" contentContainerStyle={{ paddingBottom }}>
      {panel}
    </ScrollView>
  );
}
