import * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { LIST_BLOCK } from "./ListBlockRow";

/**
 * ListItem: la fila de toda lista (ola D). Se toca entera para abrir. Va dentro de un bloque con borde
 * (`ListSection`, `DataList`), nunca suelta como tarjeta. Un solo elemento para el lector, con la
 * etiqueta compuesta de título, descripción, cifra y estado. La flecha solo si lleva a otra pantalla.
 *
 * Con poco ancho, el nombre gana: ocupa hasta dos líneas y solo comparte la suya con la cifra. El
 * estado baja junto a la descripción, que es la que se corta.
 */
export interface ListItemProps {
  leading?: React.ReactNode;
  title: string;
  description?: string;
  /** Cuántas líneas puede ocupar. Con un botón al lado, una sola corta el dato. */
  descriptionLines?: number;
  /** La cifra a la derecha: importe, duración. Dígitos tabulares. */
  meta?: string;
  /** El estado (un StatusBadge), en la línea de la descripción. Uno solo: el segundo va escrito en ella. */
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

/** El nombre no se corta: con poco ancho pasa a la segunda línea. */
const TITLE_LINES = 2;
/** Lo que necesita el detalle para decir algo («Última el 28 nov»). Con menos, el estado baja una línea más. */
const DESCRIPTION_BASIS = "shrink grow basis-[130px]";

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
  const isLargeText = useFontScale() >= LARGE_TEXT_SCALE;
  // Sin descripción no hay segunda línea: el estado se queda a la derecha del nombre.
  const trailing = (
    <>
      {description ? null : badge}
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
      <View className="flex-row items-start gap-3">
        <Text weight="medium" numberOfLines={TITLE_LINES} className="flex-1">
          {title}
        </Text>
        {trailing}
      </View>
      {description ? (
        <View className={cn("gap-x-2 gap-y-1", isLargeText ? "items-start" : "flex-row flex-wrap items-center")}>
          <Text size="sm" tone="muted" numberOfLines={isLargeText ? undefined : descriptionLines} className={isLargeText ? undefined : DESCRIPTION_BASIS}>
            {description}
          </Text>
          {badge}
        </View>
      ) : null}
    </View>
  );
  const leadingView = leading ? <View importantForAccessibility="no-hide-descendants">{leading}</View> : null;
  const box = cn("flex-row items-center gap-3 pl-card", selected ? "bg-primary/10" : "bg-card", disabled && "opacity-50", className);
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
        <VahoPressable {...pressableProps} className="flex-1 flex-row items-center gap-3 pl-card">
          {leadingView}
          <View className={cn("flex-1 flex-row items-center gap-3 self-stretch", rowHeight, rule)}>
            {texts}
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
      <View className={cn("flex-1 flex-row items-center gap-3 pr-card", rowHeight, rule)}>
        {texts}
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
 * El grupo lleva el borde; las filas, solo el separador. El margen lateral lo pone la pantalla.
 */
export function ListSection({ title, footer, children, className }: { title?: string; footer?: string; children: React.ReactNode; className?: string }) {
  const rows = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <View className={cn("gap-1.5", className)}>
      {title ? (
        <Text variant="eyebrow" accessibilityRole="header" className="px-card">
          {title}
        </Text>
      ) : null}
      <View className={cn("overflow-hidden rounded-2xl border", LIST_BLOCK)}>
        {rows.map((row, index) =>
          index === rows.length - 1 ? React.cloneElement(row as React.ReactElement<{ separator?: boolean }>, { separator: false }) : row,
        )}
      </View>
      {footer ? (
        <Text size="sm" tone="muted" className="px-card">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}
