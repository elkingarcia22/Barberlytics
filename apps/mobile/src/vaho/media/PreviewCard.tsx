import { Image } from "expo-image";
import * as React from "react";
import { StyleSheet, View } from "react-native";

import { Skeleton } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ContextMenu, Menu, type MenuItem } from "~/vaho/overlays";
import { VahoPressable } from "~/vaho/primitives";
import { SelectMark } from "~/vaho/selection";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * PreviewCard: una pieza con su imagen, su título y sus datos (ola G). Tocar la abre o, si se está
 * eligiendo, la marca. Mantener pulsado repite las acciones del «⋯».
 */
export interface PreviewCardProps {
  title: string;
  meta?: string;
  src?: string | null;
  onPress?: () => void;
  /** Con esta, la tarjeta se marca al tocarla. */
  onSelectedChange?: (selected: boolean) => void;
  selected?: boolean;
  actions?: { items: readonly MenuItem[]; onSelect: (id: string) => void };
  disabled?: boolean;
}

export function PreviewCard({ title, meta, src, onPress, onSelectedChange, selected = false, actions, disabled = false }: PreviewCardProps) {
  const [state, setState] = React.useState<{ src: string; status: "ready" | "failed" } | null>(null);
  const status = src && state?.src === src ? state.status : "loading";
  const selectable = Boolean(onSelectedChange);
  const press = onSelectedChange
    ? () => {
        haptic("selection");
        onSelectedChange(!selected);
      }
    : onPress;
  const label = [title, meta].filter(Boolean).join(", ");
  const body = (
    <>
      <View style={{ aspectRatio: 16 / 9 }} className="items-center justify-center overflow-hidden bg-muted">
        {src && status !== "failed" ? (
          <Image source={{ uri: src }} style={StyleSheet.absoluteFill} contentFit="cover" onLoad={() => setState({ src, status: "ready" })} onError={() => setState({ src, status: "failed" })} accessible={false} />
        ) : (
          <ThemaIcon name="image" size="lg" tone="muted" />
        )}
        {src && status === "loading" ? <Skeleton height="100%" className="absolute inset-0 rounded-none" /> : null}
        {selectable ? (
          <View className="absolute right-2 top-2 rounded-md bg-surface">
            <SelectMark kind="checkbox" checked={selected} />
          </View>
        ) : null}
      </View>
      <View className={cn("gap-0.5 px-card pb-4", actions && "pr-14")}>
        <Text weight="medium">{title}</Text>
        {meta ? (
          <Text size="xs" tone="muted">
            {meta}
          </Text>
        ) : null}
      </View>
    </>
  );
  // Sin nada que hacer al tocarla solo informa: el lector no la anuncia como botón ni se atenúa.
  const card = !press && !actions && !disabled ? (
    <View accessible accessibilityLabel={label} className="gap-3">
      {body}
    </View>
  ) : (
    <VahoPressable
      onPress={press}
      disabled={disabled}
      accessibilityRole={selectable ? "checkbox" : "button"}
      aria-checked={selectable ? selected : undefined}
      accessibilityState={{ checked: selectable ? selected : undefined, disabled }}
      accessibilityLabel={label}
      className="gap-3"
      pressedClassName="active:opacity-80"
    >
      {body}
    </VahoPressable>
  );
  return (
    <View className={cn("overflow-hidden rounded-2xl border bg-card", selected ? "border-primary" : "border-border/60")}>
      {actions && !disabled ? (
        <ContextMenu title={title} items={actions.items} onSelect={actions.onSelect}>
          {card}
        </ContextMenu>
      ) : (
        card
      )}
      {/* Al lado y no dentro: un botón dentro de otro no se alcanza con el lector. */}
      {actions && !disabled ? (
        <View className="absolute bottom-3 right-2">
          <Menu items={actions.items} onSelect={actions.onSelect} accessibilityLabel={`Más acciones de ${title}`} />
        </View>
      ) : null}
    </View>
  );
}
