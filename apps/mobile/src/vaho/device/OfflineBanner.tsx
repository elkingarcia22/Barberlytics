import { format } from "date-fns";
import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import type { IconName, IconTone } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Spinner } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { useOnline } from "./network";

/**
 * OfflineBanner (ola I, solo móvil): la franja bajo la cabecera cuando no hay internet. En línea no pinta
 * nada. Dice de cuándo es lo que se ve y cuánto espera por enviarse; al volver, lo confirma dos segundos.
 */
export interface OfflineBannerProps {
  /** Los cambios que esperan enviarse (`queue.usePending()`). */
  pending?: number;
  /** Cuándo se guardó lo que se está viendo. */
  lastSync?: Date;
  /** Si hay internet. Por defecto se lo pregunta al teléfono. */
  online?: boolean | null;
}

type Phase = "online" | "offline" | "sending" | "back";

const BACK_MS = 2000;

const LOOK: Record<Exclude<Phase, "online">, { box: string; icon: IconName; tone: IconTone; text: string }> = {
  offline: { box: "border-status-warning/30 bg-status-warning/10", icon: "warning", tone: "warning", text: "text-warning-text" },
  sending: { box: "border-border/60 bg-surface-muted", icon: "refresh", tone: "muted", text: "" },
  back: { box: "border-status-positive/25 bg-status-positive/10", icon: "success", tone: "positive", text: "text-success-text" },
};

const changes = (count: number) => `${count} ${count === 1 ? "cambio" : "cambios"}`;

function offlineText(pending: number, lastSync?: Date): string {
  return ["Sin conexión.", lastSync ? `Ves lo de las ${format(lastSync, "H:mm")}.` : "", pending > 0 ? `${changes(pending)} ${pending === 1 ? "espera" : "esperan"}.` : ""].filter(Boolean).join(" ");
}

export function OfflineBanner({ pending = 0, lastSync, online: onlineProp }: OfflineBannerProps) {
  const measured = useOnline();
  const online = onlineProp === undefined ? measured : onlineProp;
  // Se recuerda si hubo un corte: «De nuevo en línea» solo tiene sentido después de uno.
  const [recovering, setRecovering] = React.useState(false);
  const [wasOffline, setWasOffline] = React.useState(online === false);
  if (online === false && (!wasOffline || recovering)) {
    setWasOffline(true);
    setRecovering(false);
  } else if (online === true && wasOffline) {
    setWasOffline(false);
    setRecovering(true);
  }
  // Mientras no se sabe (`null`) tras un corte, sigue el aviso del corte: así no parpadea.
  const phase: Phase = online === false || (online === null && wasOffline) ? "offline" : !recovering ? "online" : pending > 0 ? "sending" : "back";

  React.useEffect(() => {
    if (phase !== "back") return;
    const timer = setTimeout(() => setRecovering(false), BACK_MS);
    return () => clearTimeout(timer);
  }, [phase]);

  const text = phase === "offline" ? offlineText(pending, lastSync) : phase === "sending" ? `Enviando ${changes(pending)}…` : phase === "back" ? "De nuevo en línea." : "";
  // Se anuncia el cambio de estado, no cada cambio de la cuenta.
  const spoken = React.useRef(text);
  React.useEffect(() => {
    spoken.current = text;
  }, [text]);
  React.useEffect(() => {
    if (phase === "offline" || phase === "back") AccessibilityInfo.announceForAccessibility(spoken.current);
  }, [phase]);

  if (phase === "online") return null;
  const look = LOOK[phase];
  return (
    <View accessible accessibilityLabel={text} className={cn("min-h-10 flex-row items-center justify-center gap-2 border-b px-page py-2", look.box)}>
      {phase === "sending" ? <Spinner size="small" /> : <ThemaIcon name={look.icon} size="sm" tone={look.tone} />}
      <Text size="sm" weight="medium" className={cn("shrink", look.text)}>
        {/* La cuenta no se separa de su palabra al partir la línea. */}
        {text.replace(/(\d) (cambio)/, "$1\u00A0$2")}
      </Text>
    </View>
  );
}
