import * as React from "react";
import { Alert as NativeAlert, Pressable } from "react-native";

import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";

import { Badge, type BadgeVariant } from "./Badge";

/**
 * StatusBadge: el mismo vocabulario de estados que la web. Lo único que cambia es el `hint`: en
 * la web es un tooltip y aquí no hay hover, así que se toca y la explicación sale en un aviso
 * del sistema (y el lector la lee como pista).
 */
export type StatusType = "active" | "inactive" | "pending" | "completed" | "warning" | "error" | "info" | "neutral";

export interface StatusStyle {
  variant: BadgeVariant;
  icon?: IconName;
  label?: string;
  hint?: string;
}

export type StatusVocabulary<V extends string> = Readonly<Record<V, StatusStyle | BadgeVariant>>;

const DEFAULT_VOCABULARY = {
  active: { variant: "positive", label: "Activo" },
  inactive: { variant: "neutral", label: "Inactivo" },
  pending: { variant: "warning", label: "Pendiente" },
  completed: { variant: "positive", label: "Completado" },
  warning: { variant: "warning", label: "Advertencia" },
  error: { variant: "negative", label: "Error" },
  info: { variant: "info", label: "Información" },
  neutral: { variant: "neutral", label: "Neutral" },
} as const satisfies Record<StatusType, StatusStyle>;

const ICON_TONE: Partial<Record<BadgeVariant, "positive" | "negative" | "warning" | "info" | "muted">> = {
  positive: "positive",
  negative: "negative",
  destructive: "negative",
  warning: "warning",
  caution: "warning",
  info: "info",
  neutral: "muted",
};

export interface StatusBadgeProps<V extends string = StatusType> {
  status: V;
  vocabulary?: StatusVocabulary<V>;
  label?: string;
  hint?: string;
  className?: string;
}

export function StatusBadge<V extends string = StatusType>({ status, vocabulary, label, hint, className }: StatusBadgeProps<V>) {
  const source = (vocabulary ?? DEFAULT_VOCABULARY) as Readonly<Partial<Record<string, StatusStyle | BadgeVariant>>>;
  const entry = source[status] ?? DEFAULT_VOCABULARY.neutral;
  const style: StatusStyle = typeof entry === "string" ? { variant: entry } : entry;
  const text = label || style.label || status;
  const help = hint ?? style.hint;
  const badge = (
    <Badge variant={style.variant} className={className} icon={style.icon ? <ThemaIcon name={style.icon} size="xs" tone={ICON_TONE[style.variant] ?? "default"} /> : undefined}>
      {text}
    </Badge>
  );
  if (!help) return badge;
  return (
    <Pressable role="button" accessibilityLabel={text} accessibilityHint={help} hitSlop={10} onPress={() => NativeAlert.alert(text, help)} className="self-start">
      {badge}
    </Pressable>
  );
}
