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
  const body = (
    <>
      {leading ? <View importantForAccessibility="no-hide-descendants">{leading}</View> : null}
      <View className={cn("flex-1 flex-row items-center gap-3 pr-4", size === "sm" ? "min-h-11 py-2" : "min-h-14 py-2.5", separator && "border-b border-border/60")}>
        <View className="flex-1 gap-0.5">
          <Text weight="medium" numberOfLines={1}>
            {title}
          </Text>
          {description ? (
            <Text size="sm" tone="muted" numberOfLines={1}>
              {description}
            </Text>
          ) : null}
        </View>
        {badge}
        {meta ? (
          <Text tabular tone="secondary">
            {meta}
          </Text>
        ) : null}
        {actions}
        {accessory === "chevron" ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
        {accessory === "check" && selected ? <ThemaIcon name="check" size="sm" tone="primary" /> : null}
      </View>
    </>
  );
  const box = cn("flex-row items-center gap-3 pl-4", selected ? "bg-primary/10" : "bg-card", disabled && "opacity-50", className);

  if (!onPress && !onLongPress) {
    return (
      <View className={box} accessible accessibilityLabel={label}>
        {body}
      </View>
    );
  }
  return (
    <VahoPressable
      onPress={onPress}
      onLongPress={onLongPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected, disabled }}
      pressedClassName="active:bg-muted"
      className={box}
    >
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
