import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * ListItem: la fila de toda lista (ola D). Se toca entera para abrir. Lista continua con separador,
 * no tarjetas apiladas: la pantalla ya es la superficie. Un solo elemento para el lector, con la
 * etiqueta compuesta de título, descripción, cifra y estado. La flecha solo si lleva a otra pantalla.
 */
export interface ListItemProps {
  leading?: React.ReactNode;
  title: string;
  description?: string;
  /** Cuántas líneas puede ocupar. Con un botón al lado, una sola corta el dato. */
  descriptionLines?: number;
  /** La cifra a la derecha: importe, duración. Dígitos tabulares. */
  meta?: string;
  /** El estado (un StatusBadge). Uno solo: el segundo va a la descripción. */
  badge?: React.ReactNode;
  /** Se desaconseja en filas tocables: compiten con el toque de la fila. */
  actions?: React.ReactNode;
  accessory?: "chevron" | "check" | "none";
  onPress?: () => void;
  onLongPress?: () => void;
  selected?: boolean;
  disabled?: boolean;
  size?: "sm" | "default";
  /** La línea de abajo: la quita la última fila de un grupo. */
  separator?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  className?: string;
}

export function ListItem({
  leading,
  title,
  description,
  descriptionLines = 1,
  meta,
  badge,
  actions,
  accessory = "none",
  onPress,
  onLongPress,
  selected = false,
  disabled = false,
  size = "default",
  separator = true,
  accessibilityLabel,
  accessibilityHint,
  className,
}: ListItemProps) {
  const label = accessibilityLabel ?? [title, description, meta].filter(Boolean).join(", ");
  const rowHeight = size === "sm" ? "min-h-11 py-2" : "min-h-14 py-2.5";
  const rule = separator && "border-b border-border/60";
  const trailing = (
    <>
      {badge}
      {meta ? (
        <Text tabular tone="secondary">
          {meta}
        </Text>
      ) : null}
    </>
  );
  const marks = (
    <>
      {accessory === "chevron" ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
      {accessory === "check" && selected ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
    </>
  );
  const texts = (
    <View className="flex-1 gap-0.5">
      <Text weight="medium" numberOfLines={1}>
        {title}
      </Text>
      {description ? (
        <Text size="sm" tone="muted" numberOfLines={descriptionLines}>
          {description}
        </Text>
      ) : null}
    </View>
  );
  const leadingView = leading ? <View importantForAccessibility="no-hide-descendants">{leading}</View> : null;
  const box = cn("flex-row items-center gap-3 pl-4", selected ? "bg-primary/10" : "bg-card", disabled && "opacity-50", className);
  const isPressable = Boolean(onPress || onLongPress);
  const pressableProps = {
    onPress,
    onLongPress,
    disabled,
    accessibilityRole: "button" as const,
    accessibilityLabel: label,
    accessibilityHint,
    accessibilityState: { selected, disabled },
    pressedClassName: "active:bg-muted",
  };

  // Con botones propios (`actions`), la parte que se toca y los botones van lado a lado: un botón
  // dentro de otro no se puede tocar con VoiceOver y en la web es HTML inválido.
  if (actions && isPressable) {
    return (
      <View className={cn("flex-row items-stretch", selected ? "bg-primary/10" : "bg-card", disabled && "opacity-50", className)}>
        <VahoPressable {...pressableProps} className="flex-1 flex-row items-center gap-3 pl-4">
          {leadingView}
          <View className={cn("flex-1 flex-row items-center gap-3 self-stretch", rowHeight, rule)}>
            {texts}
            {trailing}
          </View>
        </VahoPressable>
        <View className={cn("flex-row items-center gap-1 pr-2", rule)}>
          {actions}
          {marks}
        </View>
      </View>
    );
  }

  const body = (
    <>
      {leadingView}
      <View className={cn("flex-1 flex-row items-center gap-3 pr-4", rowHeight, rule)}>
        {texts}
        {trailing}
        {actions}
        {marks}
      </View>
    </>
  );

  if (!isPressable) {
    return (
      <View className={box} accessible={!actions} accessibilityLabel={actions ? undefined : label}>
        {body}
      </View>
    );
  }
  return (
    <VahoPressable {...pressableProps} className={box}>
      {body}
    </VahoPressable>
  );
}

/** NavRow: ir a otra pantalla («Sus citas · 2 próximas»). Es ListItem con flecha, en las dos plataformas. */
export function NavRow(props: Omit<ListItemProps, "accessory">) {
  return <ListItem {...props} accessory="chevron" />;
}

/**
 * ListSection: un grupo de filas con título, como `table-shell` en la web y las secciones de Ajustes.
 * El grupo lleva el borde; las filas, solo el separador.
 */
export function ListSection({ title, footer, children, className }: { title?: string; footer?: string; children: React.ReactNode; className?: string }) {
  const rows = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <View className={cn("gap-1.5", className)}>
      {title ? (
        <Text variant="eyebrow" accessibilityRole="header" className="px-4">
          {title}
        </Text>
      ) : null}
      <View className="overflow-hidden rounded-2xl border border-border/60 bg-card">
        {rows.map((row, index) =>
          index === rows.length - 1 ? React.cloneElement(row as React.ReactElement<{ separator?: boolean }>, { separator: false }) : row,
        )}
      </View>
      {footer ? (
        <Text size="sm" tone="muted" className="px-4">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}
