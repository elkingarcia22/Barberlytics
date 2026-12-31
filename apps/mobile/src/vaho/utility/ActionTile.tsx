import { Link, type Href } from "expo-router";
import type * as React from "react";
import { View } from "react-native";

import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { useVahoTheme } from "~/vaho/theme";
import { Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** ActionTile: una acción con su explicación, en una tarjeta que se toca entera (ola G). */
export interface ActionTileProps {
  /** A la izquierda (o arriba, en `stacked`): un `IconTile`. */
  leading?: React.ReactNode;
  title: string;
  description?: string;
  /** `dashed`: algo opcional que se ofrece. `accent`: algo que se suma y debe notarse. */
  tone?: "default" | "dashed" | "accent";
  layout?: "row" | "stacked";
  /** La flecha; por defecto, solo en `row`. */
  chevron?: boolean;
  onPress?: () => void;
  /** Lleva a otra pantalla en vez de hacer algo. */
  href?: Href;
  disabled?: boolean;
  testID?: string;
}

const TONE = { default: "border-border bg-surface", dashed: "border-dashed border-border-strong", accent: "border-primary/40 bg-primary/5" };

export function ActionTile({ leading, title, description, tone = "default", layout = "row", chevron: chevronProp, onPress, href, disabled, testID }: ActionTileProps) {
  const { theme } = useVahoTheme();
  const row = layout === "row";
  const chevron = chevronProp ?? row;
  const tile = (
    <VahoPressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={href ? "link" : "button"}
      accessibilityLabel={title}
      accessibilityHint={description}
      accessibilityState={{ disabled }}
      rippleColor={theme.colors.textPrimary}
      className={cn("min-h-14 gap-3 overflow-hidden rounded-2xl border p-3", TONE[tone], row ? "w-full flex-row items-center" : "min-w-[45%] flex-1")}
      pressedClassName="active:bg-muted"
    >
      {leading}
      <View className={cn("gap-0.5", row && "flex-1")}>
        <Text weight="medium">{title}</Text>
        {description ? (
          <Text size="sm" tone="muted">
            {description}
          </Text>
        ) : null}
      </View>
      {chevron ? <ThemaIcon name="chevronRight" size="sm" tone="muted" /> : null}
    </VahoPressable>
  );
  return href ? (
    <Link href={href} asChild>
      {tile}
    </Link>
  ) : (
    tile
  );
}
