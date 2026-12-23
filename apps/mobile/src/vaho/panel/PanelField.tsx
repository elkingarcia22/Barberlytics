import type * as React from "react";
import { View } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { Avatar, IconTile } from "~/vaho/data-display";
import { toast } from "~/vaho/feedback";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * PanelField: un dato del panel que se elige en su propia pantalla (ola G). La flecha apunta a la
 * derecha: entra, no despliega. Bloqueado, tocarlo dice por qué en vez de no hacer nada.
 */
export interface PanelFieldProps {
  /** El nombre del campo, encima de lo elegido: «Servicios». */
  eyebrow: string;
  value: string;
  /** Lo que se lee mientras no hay nada elegido: «Elige el cliente». */
  placeholder?: string;
  detail?: string;
  imageUrl?: string | null;
  icon?: IconName;
  leading?: React.ReactNode;
  /** Foto redonda: es una persona. */
  round?: boolean;
  /** Abre la lista: `useInlineList` devuelve esta función. */
  onOpen?: () => void;
  /** Ya no se puede cambiar: sin flecha, con candado y su porqué. */
  locked?: boolean;
  lockedHint?: string;
  /** Lo que se hace con ese dato («Ver historial»). Va fuera del campo. */
  action?: React.ReactNode;
  testID?: string;
}

const DEFAULT_LOCKED = "Ya no se puede cambiar";

export function PanelField({ eyebrow, value, placeholder, detail, imageUrl, icon, leading, round = false, onOpen, locked = false, lockedHint = DEFAULT_LOCKED, action, testID }: PanelFieldProps) {
  const empty = !value && Boolean(placeholder);
  const shown = empty ? placeholder : value;
  const under = locked ? lockedHint : detail;
  const pressable = locked || Boolean(onOpen);
  const body = (
    <>
      {leading ??
        (round && !empty && !icon ? (
          // Una persona sin foto se reconoce por sus iniciales.
          <Avatar name={value} src={imageUrl ?? undefined} size="md" />
        ) : (
          <IconTile size="md" shape={round ? "circle" : "rounded"} src={imageUrl} icon={icon ?? (round ? "users" : "scissors")} tone={empty ? "neutral" : "primary"} />
        ))}
      <View className="flex-1">
        <Text size="xs" tone="muted">
          {eyebrow}
        </Text>
        <Text weight={empty ? "normal" : "medium"} tone={empty ? "muted" : "default"} numberOfLines={2}>
          {shown}
        </Text>
        {under ? (
          <Text size="xs" tone="muted" tabular>
            {under}
          </Text>
        ) : null}
      </View>
      {locked ? <ThemaIcon name="lock" size="sm" tone="muted" /> : onOpen ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
    </>
  );
  const row = "min-h-16 flex-1 flex-row items-center gap-3 px-3 py-2.5";
  return (
    <View className={cn("flex-row items-center overflow-hidden rounded-xl border border-input bg-surface", locked && "bg-surface-subtle")}>
      {pressable ? (
        <VahoPressable
          testID={testID}
          onPress={locked ? () => toast.info(lockedHint) : onOpen}
          accessibilityRole="button"
          accessibilityLabel={[`${eyebrow}: ${shown}`, locked ? `Bloqueado: ${lockedHint}` : detail].filter(Boolean).join(". ")}
          className={row}
          pressedClassName="active:bg-muted"
        >
          {body}
        </VahoPressable>
      ) : (
        <View testID={testID} accessible accessibilityLabel={[`${eyebrow}: ${shown}`, detail].filter(Boolean).join(". ")} className={row}>
          {body}
        </View>
      )}
      {action && !locked ? <View className="pr-3">{action}</View> : null}
    </View>
  );
}
