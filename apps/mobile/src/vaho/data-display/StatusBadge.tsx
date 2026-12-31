import * as React from "react";
import { AccessibilityInfo, Platform, Pressable, View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";

import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { notify } from "~/vaho/overlays/confirm";
import { Spinner } from "~/vaho/primitives/Spinner";

import { Badge, type BadgeProps, type BadgeVariant } from "./Badge";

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

const FADE_MS = 200;
const BUSY_TONE = "textMuted" as const;

export interface StatusBadgeProps<V extends string = StatusType> {
  status: V;
  vocabulary?: StatusVocabulary<V>;
  label?: string;
  hint?: string;
  /** Sigue un proceso (un envío, una importación): el cambio entra con un fundido y se dice en voz alta. */
  live?: boolean;
  /** Con `live`: gira mientras está en marcha, en lugar del icono. */
  busy?: boolean;
  className?: string;
}

function styleOf<V extends string>(status: V, vocabulary: StatusVocabulary<V> | undefined): StatusStyle {
  const source = (vocabulary ?? DEFAULT_VOCABULARY) as Readonly<Partial<Record<string, StatusStyle | BadgeVariant>>>;
  const entry = source[status] ?? DEFAULT_VOCABULARY.neutral;
  return typeof entry === "string" ? { variant: entry } : entry;
}

/** Lo que dice una insignia (`StatusBadge` o `Badge`), para la fila que se lee como un solo elemento. */
export function badgeText(badge: React.ReactNode): string | undefined {
  if (typeof badge === "string") return badge;
  if (!React.isValidElement(badge)) return undefined;
  if (badge.type === StatusBadge) {
    const { status, vocabulary, label } = badge.props as StatusBadgeProps;
    return label || styleOf(status, vocabulary).label || status;
  }
  if (badge.type !== Badge) return undefined;
  const parts = React.Children.toArray((badge.props as BadgeProps).children).filter((part) => typeof part === "string" || typeof part === "number");
  return parts.join("") || undefined;
}

export function StatusBadge<V extends string = StatusType>({ status, vocabulary, label, hint, live = false, busy = false, className }: StatusBadgeProps<V>) {
  const style = styleOf(status, vocabulary);
  const text = label || style.label || status;
  const help = hint ?? style.hint;
  const reduced = useReducedMotion();
  const spoken = React.useRef(text);
  React.useEffect(() => {
    if (!live || spoken.current === text) return;
    spoken.current = text;
    // Android lo lee por la región viva; iOS necesita que se lo digan.
    if (Platform.OS === "ios") AccessibilityInfo.announceForAccessibility(text);
  }, [live, text]);
  const icon = busy ? <Spinner size="small" tone={BUSY_TONE} label={text} /> : style.icon ? <ThemaIcon name={style.icon} size="xs" tone={ICON_TONE[style.variant] ?? "default"} /> : undefined;
  const chip = (
    <Badge variant={style.variant} className={className} icon={icon}>
      {text}
    </Badge>
  );
  // La `key` vuelve a montar el chip en cada estado: así entra el fundido (y NativeWind repinta en web).
  const badge = live ? (
    <View accessibilityLiveRegion="polite" className="self-start">
      <Animated.View key={status} entering={reduced ? undefined : FadeIn.duration(FADE_MS)}>
        {chip}
      </Animated.View>
    </View>
  ) : (
    chip
  );
  if (!help) return badge;
  return (
    <Pressable role="button" accessibilityLabel={text} accessibilityHint={help} hitSlop={10} onPress={() => notify(text, help)} className="self-start">
      {badge}
    </Pressable>
  );
}
