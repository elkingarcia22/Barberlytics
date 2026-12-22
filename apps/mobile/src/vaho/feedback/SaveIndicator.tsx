import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import type { IconName, IconTone } from "@/icons/iconTypes";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button, Spinner } from "~/vaho/primitives";
import { Text, type TextTone } from "~/vaho/typography";

/**
 * SaveIndicator: en qué va lo que se guarda solo (ola G). Va bajo el título. En reposo no se pinta;
 * «Guardado» se queda con su hora hasta el siguiente cambio.
 */
export type SaveStatus = "idle" | "saving" | "saved" | "error" | "offline";

const STATE: Record<Exclude<SaveStatus, "idle">, { label: string; icon: IconName; iconTone: IconTone; text: TextTone }> = {
  saving: { label: "Guardando…", icon: "clock", iconTone: "muted", text: "muted" },
  saved: { label: "Guardado", icon: "check", iconTone: "positive", text: "muted" },
  error: { label: "No se guardó", icon: "error", iconTone: "negative", text: "negative" },
  offline: { label: "Sin conexión: se guarda al volver", icon: "warning", iconTone: "warning", text: "muted" },
};

export interface SaveIndicatorProps {
  status: SaveStatus;
  label?: string;
  /** La hora, ya escrita: «10:32». Solo con «Guardado». */
  timestamp?: string;
  onRetry?: () => void;
}

export function SaveIndicator({ status, label, timestamp, onRetry }: SaveIndicatorProps) {
  const previous = React.useRef<SaveStatus>(status);
  const text = status === "idle" ? "" : (label ?? STATE[status].label);
  React.useEffect(() => {
    if (previous.current === status) return;
    previous.current = status;
    // «Guardando» no se dice: con cada letra que se escribe, taparía lo demás.
    if (status !== "saved" && status !== "error" && status !== "offline") return;
    AccessibilityInfo.announceForAccessibility(text);
    if (status === "error") haptic("error");
  }, [status, text]);
  if (status === "idle") return null;
  const { icon, iconTone, text: tone } = STATE[status];
  return (
    <View className="flex-row flex-wrap items-center gap-1.5">
      {status === "saving" ? <Spinner size="small" /> : <ThemaIcon name={icon} size="sm" tone={iconTone} />}
      <Text size="xs" tone={tone}>
        {status === "saved" && timestamp ? `${text} a las ${timestamp}` : text}
      </Text>
      {status === "error" && onRetry ? (
        <Button variant="link" size="xs" onPress={onRetry}>
          Intentar de nuevo
        </Button>
      ) : null}
    </View>
  );
}
