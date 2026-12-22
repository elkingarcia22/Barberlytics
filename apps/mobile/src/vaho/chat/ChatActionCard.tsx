import * as React from "react";
import { AccessibilityInfo, View } from "react-native";

import type { ChatAction } from "@/lib/chat/types";
import { StatusBadge, type StatusVocabulary } from "~/vaho/data-display";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { Button } from "~/vaho/primitives";
import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * ChatActionCard: un cambio que propone Clipper (ola H). Es la confirmación: nada se toca hasta
 * «Aplicar» y, aplicado, se puede deshacer. El resultado vibra y se dice en voz alta.
 */
export interface ChatActionCardProps {
  action: ChatAction;
  /** Sin esto la tarjeta solo muestra la propuesta. */
  onApply?: () => void;
  onDiscard?: () => void;
  onUndo?: () => void;
  onNavigate?: (href: string) => void;
}

type Status = ChatAction["status"];

const STATUS: StatusVocabulary<Status> = {
  proposed: { label: "Propuesta", variant: "neutral" },
  applying: { label: "Aplicando…", variant: "info" },
  applied: { label: "Aplicado", variant: "positive", icon: "check" },
  discarded: { label: "Descartado", variant: "neutral" },
  undoing: { label: "Deshaciendo…", variant: "info" },
  undone: { label: "Deshecho", variant: "neutral" },
  failed: { label: "No se aplicó", variant: "negative", icon: "error" },
};

function useResultFeedback({ status, title, error }: ChatAction) {
  const previous = React.useRef(status);
  React.useEffect(() => {
    if (previous.current === status) return;
    const from = previous.current;
    previous.current = status;
    if (status === "applied" && from === "undoing") {
      // Deshacer falló y sigue aplicado.
      haptic("error");
      AccessibilityInfo.announceForAccessibility(`No se deshizo. ${error ?? title}`);
    } else if (status === "applied" || status === "undone") {
      haptic("success");
      AccessibilityInfo.announceForAccessibility(`${status === "applied" ? "Aplicado" : "Deshecho"}. ${title}`);
    } else if (status === "failed") {
      haptic("error");
      AccessibilityInfo.announceForAccessibility(`No se aplicó. ${error ?? title}`);
    }
  }, [status, title, error]);
}

export function ChatActionCard({ action, onApply, onDiscard, onUndo, onNavigate }: ChatActionCardProps) {
  const { status, href } = action;
  const largeText = useFontScale() >= LARGE_TEXT_SCALE;
  useResultFeedback(action);
  const closed = status === "discarded" || status === "undone";
  const canApply = onApply && (status === "proposed" || status === "failed" || status === "applying");
  const canUndo = onUndo && action.undo && (status === "applied" || status === "undoing");
  const canOpen = href && onNavigate && status === "applied";
  return (
    <View
      role="group"
      accessibilityLabel={action.title}
      className={cn("gap-4 self-stretch rounded-2xl border bg-card p-4", status === "applied" ? "border-status-positive/40" : status === "failed" ? "border-destructive/40" : "border-border/70")}
    >
      <View className="flex-row flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <Text role="heading" weight="semibold" className="shrink">
          {action.title}
        </Text>
        <StatusBadge status={status} vocabulary={STATUS} busy={status === "applying" || status === "undoing"} />
      </View>
      <View className={cn("gap-3", closed && "opacity-60")}>
        {action.rows.map((row) => {
          const changed = row.before !== undefined && row.before !== row.after;
          return (
            <View key={row.label} accessible accessibilityLabel={changed ? `${row.label}: antes ${row.before}, ahora ${row.after}` : `${row.label}: ${row.after}`} className="gap-0.5">
              <Text size="xs" tone="muted">
                {row.label}
              </Text>
              <View className={largeText ? "gap-0.5" : "flex-row flex-wrap items-center gap-x-1.5"}>
                {changed ? (
                  <>
                    <Text tone="muted" className="line-through">
                      {row.before}
                    </Text>
                    {largeText ? null : <ThemaIcon name="arrowRight" size="xs" tone="muted" />}
                  </>
                ) : null}
                <Text weight={changed ? "semibold" : "normal"}>{row.after}</Text>
              </View>
            </View>
          );
        })}
      </View>
      {action.warnings?.length ? (
        <View className="gap-1 rounded-xl bg-status-warning/10 px-3 py-2.5">
          {action.warnings.map((warning) => (
            <Text key={warning} size="sm">
              {warning}
            </Text>
          ))}
        </View>
      ) : null}
      {action.error ? (
        <Text size="sm" tone="negative">
          {action.error}
        </Text>
      ) : null}
      {canApply || canUndo || canOpen ? (
        <View className="flex-row flex-wrap gap-2">
          {canApply ? (
            <Button size="sm" loading={status === "applying"} loadingLabel="Aplicando…" onPress={onApply}>
              {status === "failed" ? "Intentar de nuevo" : "Aplicar"}
            </Button>
          ) : null}
          {canApply && onDiscard && status !== "applying" ? (
            <Button size="sm" variant="ghost" onPress={onDiscard}>
              Descartar
            </Button>
          ) : null}
          {canUndo ? (
            <Button size="sm" variant="outline" loading={status === "undoing"} loadingLabel="Deshaciendo…" onPress={onUndo}>
              Deshacer
            </Button>
          ) : null}
          {canOpen ? (
            <Button size="sm" variant="ghost" onPress={() => onNavigate(href)}>
              Ver
            </Button>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
