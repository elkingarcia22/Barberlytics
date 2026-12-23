import { Pressable, Text, View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { cn } from "~/vaho/utils";

import { DEFAULT_CANCEL_LABEL, type ActionSheetOption, type ActionSheetRequest } from "./actionSheetTypes";

/**
 * La hoja de acciones pintada por Vaho: la de la vista previa web y la de las muestras de la doc. En el teléfono la
 * pinta el sistema. Título, filas y «Cancelar» empiezan a 16 del borde; el fondo al tocar una fila se sale de esa línea.
 */
export function ActionSheetPanel({ request, onClose }: { request: ActionSheetRequest; onClose: () => void }) {
  return (
    <View className="rounded-t-[28px] border-t border-border bg-surface px-4 pb-5 pt-2.5">
      <View className="mb-2 h-1 w-10 self-center rounded-full bg-border-strong" />
      {request.title || request.message ? (
        <View className="gap-0.5 pb-2 pt-1">
          {request.title ? <Text className="font-body-semibold text-[15px] text-text-secondary">{request.title}</Text> : null}
          {request.message ? <Text className="font-body text-[13px] leading-[18px] text-text-muted">{request.message}</Text> : null}
        </View>
      ) : null}
      {request.options.map((option, index) => (
        <OptionRow
          key={option.label}
          option={option}
          // Lo que destruye se separa de lo demás.
          isApart={Boolean(option.destructive) && index > 0}
          onPress={() => {
            onClose();
            option.onPress();
          }}
        />
      ))}
      <Pressable accessibilityRole="button" className="mt-3 h-12 items-center justify-center rounded-2xl bg-muted active:opacity-70" onPress={onClose}>
        <Text className="font-body-semibold text-[16px] text-text-primary">{request.cancelLabel ?? DEFAULT_CANCEL_LABEL}</Text>
      </Pressable>
    </View>
  );
}

function OptionRow({ option, isApart, onPress }: { option: ActionSheetOption; isApart: boolean; onPress: () => void }) {
  const { label, destructive, disabled, checked, opens } = option;
  return (
    <>
      {isApart ? <View className="my-1 h-px bg-border" /> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled, selected: checked }}
        disabled={disabled}
        className={cn("-mx-3 min-h-[48px] flex-row items-center justify-between gap-3 rounded-2xl px-3 active:bg-muted", disabled && "opacity-40")}
        onPress={onPress}
      >
        <Text className={cn("shrink text-[16px]", checked ? "font-body-semibold" : "font-body-medium", destructive ? "text-destructive-text" : "text-text-primary")}>{label}</Text>
        {checked ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
        {opens ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
      </Pressable>
    </>
  );
}
