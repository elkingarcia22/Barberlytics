import * as React from "react";
import { View } from "react-native";

import { badgeText } from "~/vaho/data-display/StatusBadge";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives/VahoPressable";
import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { LIST_BLOCK, RecordCard } from "./ListBlockRow";

/**
 * ListItem: la fila de toda lista (ola D). Se toca entera para abrir. Dentro de `DataList` o de una
 * `ListSection` con `records` es una tarjeta, con el estado al pie; en las demás, una fila del bloque. Un solo elemento para el lector, con la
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
  /** Un dato corto al pie de la tarjeta, frente al estado. Solo sale cuando la fila es una tarjeta. */
  footer?: React.ReactNode;
  /** Lo que el lector dice del estado. Con `StatusBadge` o `Badge` sale solo; hace falta si `badge` es otra cosa. */
  badgeLabel?: string;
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
  "aria-label"?: string;
  accessibilityHint?: string;
  className?: string;
}

/** `true` cuando cada fila es una tarjeta: lo ponen `DataList` y `ListSection records`. */
export const RecordsContext = React.createContext(false);

/** Aire de tarjeta, no de fila. */
const CARD_BOX = "gap-2.5 px-card py-3.5";
/** El detalle de una tarjeta tiene su renglón entero: cabe en dos. */
const CARD_LINES = 2;

/** El nombre no se corta: con poco ancho pasa a la segunda línea. */
const TITLE_LINES = 2;
/** Lo que necesita el detalle para decir algo («Última el 28 nov»). Con menos, el estado baja una línea más. */
const DESCRIPTION_BASIS = "shrink grow basis-[130px]";

/** La fila en una frase: nombre, detalle, cifra y estado. */
export function rowLabel({ title, description, meta, badge, badgeLabel }: Pick<ListItemProps, "title" | "description" | "meta" | "badge" | "badgeLabel">): string {
  return [title, description, meta, badgeLabel ?? badgeText(badge)].filter(Boolean).join(", ");
}

export function ListItem({
  leading,
  title,
  description,
  descriptionLines = 1,
  meta,
  badge,
  footer,
  badgeLabel,
  actions,
  accessory = "none",
  onPress,
  onLongPress,
  selected = false,
  disabled = false,
  size = "default",
  separator = true,
  "aria-label": accessibilityLabel,
  accessibilityHint,
  className,
}: ListItemProps) {
  const label = accessibilityLabel ?? rowLabel({ title, description, meta, badge, badgeLabel });
  const isCard = React.useContext(RecordsContext);
  const rowHeight = isCard ? "" : size === "sm" ? "min-h-11 py-2" : "min-h-14 py-2.5";
  const rule = separator && !isCard && "border-b border-border/60";
  const isLargeText = useFontScale() >= LARGE_TEXT_SCALE;
  // Sin descripción no hay segunda línea: el estado se queda a la derecha del nombre.
  const trailing = (
    <>
      {description || isCard ? null : badge}
      {meta ? (
        <Text tabular weight={isCard ? "semibold" : undefined} tone={isCard ? undefined : "secondary"}>
          {meta}
        </Text>
      ) : null}
    </>
  );
  const marks = (
    <>
      {accessory === "chevron" && !isCard ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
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
          <Text size="sm" tone="muted" numberOfLines={isLargeText ? undefined : isCard ? Math.max(CARD_LINES, descriptionLines) : descriptionLines} className={isLargeText ? undefined : DESCRIPTION_BASIS}>
            {description}
          </Text>
          {isCard ? null : badge}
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

  if (isCard) {
    const card = (
      <>
        <View className="flex-row items-center gap-3">
          {leadingView}
          {texts}
          {marks}
        </View>
        {badge || footer ? (
          <View className="flex-row flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
            {badge ?? <View />}
            {typeof footer === "string" ? (
              <Text size="xs" tone="muted" numberOfLines={1} className="shrink">
                {footer}
              </Text>
            ) : (
              footer
            )}
          </View>
        ) : null}
      </>
    );
    const tint = cn(selected ? "bg-primary/10" : "bg-card", disabled && "opacity-50", className);
    return (
      <View className={tint}>
        {isPressable ? (
          <VahoPressable {...pressableProps} className={CARD_BOX}>
            {card}
          </VahoPressable>
        ) : (
          <View className={CARD_BOX} accessible={!actions} accessibilityLabel={actions ? undefined : label}>
            {card}
          </View>
        )}
        {actions ? <View className="flex-row flex-wrap items-center gap-2 px-card pb-3.5">{actions}</View> : null}
      </View>
    );
  }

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
      <View className={cn("flex-1 flex-row items-center gap-3 self-stretch pr-card", rowHeight, rule)}>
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
 * Con `records` cada fila es su tarjeta: para lo que se abre (citas, cuentas, personas), no para opciones.
 */
export function ListSection({ title, footer, children, className, fill = false, records = false }: { /** Cada fila en su tarjeta. */ records?: boolean; title?: string; footer?: string; children: React.ReactNode; className?: string; /** Va de borde a borde y llena el alto que sobra; las filas con `grow` se lo reparten. */ fill?: boolean }) {
  const rows = React.Children.toArray(children).filter(React.isValidElement);
  return (
    <View className={cn("gap-1.5", fill && "grow", className)}>
      {title ? (
        <Text variant="eyebrow" accessibilityRole="header" className="px-card">
          {title}
        </Text>
      ) : null}
      {records ? (
        <RecordsContext.Provider value>
          <View className="gap-2.5">
            {rows.map((row, index) => (
              <RecordCard key={row.key ?? index}>{row}</RecordCard>
            ))}
          </View>
        </RecordsContext.Provider>
      ) : (
      <View className={cn("overflow-hidden", fill ? "grow border-t" : "rounded-2xl border", LIST_BLOCK)}>
        {rows.map((row, index) =>
          index === rows.length - 1 ? React.cloneElement(row as React.ReactElement<{ separator?: boolean }>, { separator: false }) : row,
        )}
      </View>
      )}
      {footer ? (
        <Text size="sm" tone="muted" className="px-card">
          {footer}
        </Text>
      ) : null}
    </View>
  );
}
