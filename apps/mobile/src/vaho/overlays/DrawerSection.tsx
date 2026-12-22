import * as React from "react";
import { View } from "react-native";
import Animated, { FadeIn, useReducedMotion } from "react-native-reanimated";

import type { IconName } from "@/icons/iconTypes";
import { IconTile, type IconTileTone } from "~/vaho/data-display/IconTile";
import { haptic } from "~/vaho/haptics/haptics";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { VahoPressable } from "~/vaho/primitives";
import { LARGE_TEXT_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/** DrawerSection: una tarjeta de un panel con su icono, su título y su contenido (ola G). Puede plegarse. */
export interface DrawerSectionProps {
  icon: IconName;
  tone?: IconTileTone;
  title: string;
  hint: string;
  /** Un dato sobre lo de dentro: «4 opciones». */
  badge?: string;
  /** Opera sobre el contenido («Agregar»). Con letra grande baja bajo el título. */
  action?: React.ReactNode;
  collapsible?: boolean;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

const FADE_MS = 180;

export function DrawerSection({ icon, tone = "primary", title, hint, badge, action, collapsible = false, defaultOpen = false, children }: DrawerSectionProps) {
  const [expanded, setExpanded] = React.useState(defaultOpen);
  const reduced = useReducedMotion();
  const stacked = useFontScale() >= LARGE_TEXT_SCALE;
  const open = !collapsible || expanded;
  const head = (
    <>
      <IconTile icon={icon} tone={tone} />
      <View className="flex-1 gap-0.5">
        <Text weight="semibold" accessibilityRole={collapsible ? undefined : "header"}>
          {title}
        </Text>
        <Text size="sm" tone="muted">
          {[hint, badge].filter(Boolean).join(" · ")}
        </Text>
      </View>
      {collapsible ? (
        <View style={{ transform: [{ rotate: open ? "180deg" : "0deg" }] }}>
          <ThemaIcon name="chevronDown" size="sm" tone="muted" />
        </View>
      ) : null}
    </>
  );
  const headBox = "min-h-11 flex-1 flex-row items-center gap-3";
  return (
    <View className="overflow-hidden rounded-2xl border border-border/60 bg-card">
      <View className={cn("gap-3 p-4", !stacked && "flex-row items-center")}>
        {collapsible ? (
          <VahoPressable
            accessibilityRole="button"
            aria-expanded={open}
            accessibilityState={{ expanded: open }}
            accessibilityLabel={[title, badge].filter(Boolean).join(", ")}
            accessibilityHint={hint}
            onPress={() => {
              haptic("selection");
              setExpanded(!expanded);
            }}
            className={headBox}
            pressedClassName="active:opacity-70"
          >
            {head}
          </VahoPressable>
        ) : (
          <View className={headBox}>{head}</View>
        )}
        {action}
      </View>
      {open ? (
        <Animated.View entering={reduced || !collapsible ? undefined : FadeIn.duration(FADE_MS)}>
          <View className="gap-stack border-t border-border/60 p-4">{children}</View>
        </Animated.View>
      ) : null}
    </View>
  );
}
