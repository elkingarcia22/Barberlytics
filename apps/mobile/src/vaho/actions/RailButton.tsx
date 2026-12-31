import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { toast } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Spinner, VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * RailButton: un botón de la barra de selección (ola G). Icono y nombre debajo: sin puntero no hay
 * tooltip que diga qué hace. No vibra al tocarlo; vibra el resultado.
 */
export interface RailButtonProps {
  icon: IconName;
  label: string;
  onPress: () => void;
  tone?: "default" | "danger";
  /** Por qué no se puede. El botón se ve apagado y tocarlo lo dice. */
  blockedReason?: string | null;
  pending?: boolean;
  /** Verbo y número: «Cancelar 3 citas». */
  "aria-label"?: string;
}

export function RailButton({ icon, label, onPress, tone = "default", blockedReason, pending = false, "aria-label": accessibilityLabel = label }: RailButtonProps) {
  const danger = tone === "danger";
  return (
    <VahoPressable
      onPress={blockedReason ? () => toast.info(blockedReason) : onPress}
      disabled={pending}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={blockedReason ?? undefined}
      accessibilityState={{ busy: pending, disabled: pending || Boolean(blockedReason) }}
      className="min-h-12 min-w-16 flex-1 items-center justify-center gap-1 rounded-xl px-1 py-1.5"
      pressedClassName="active:bg-muted"
    >
      <View className={cn("items-center gap-1", Boolean(blockedReason) && "opacity-50")}>
        <View className="h-6 items-center justify-center">{pending ? <Spinner size="small" /> : <ThemaIcon name={icon} tone={danger ? "negative" : "default"} />}</View>
        <Text size="xs" weight="medium" maxScale={MAX_SCALE.chrome} numberOfLines={1} className={cn(danger && "text-destructive-text")}>
          {label}
        </Text>
      </View>
    </VahoPressable>
  );
}
