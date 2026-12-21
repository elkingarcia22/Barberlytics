import * as React from "react";
import { ScrollView, View } from "react-native";

import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SEGMENTS, SegmentedControl } from "~/vaho/selection";
import { LARGE_TEXT_SCALE, MAX_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

/**
 * ThemaTabs en el teléfono (ola A): la misma API que la web, otra forma.
 * - Hasta cinco pestañas: el control segmentado del sistema.
 * - Más de cinco, o más de tres con letra grande: pestañas que se deslizan con raya abajo (Material
 *   y Apple hacen lo mismo cuando no caben).
 * `badge` pasa a un punto junto al nombre; `fitContent` y `scrollable` se deciden solos.
 */
export interface MobileTabItem {
  id: string;
  label: string;
  count?: number;
  /** Algo espera dentro: en el teléfono es un punto, no un número. */
  badge?: number;
}

export interface ThemaTabsProps {
  tabs: readonly MobileTabItem[];
  activeTabId: string;
  onTabChange: (id: string) => void;
  hideEmpty?: boolean;
  accessibilityLabel?: string;
  className?: string;
}

const MAX_SEGMENTS_LARGE_TEXT = 3;

export function ThemaTabs({ tabs, activeTabId, onTabChange, hideEmpty = false, accessibilityLabel, className }: ThemaTabsProps) {
  const fontScale = useFontScale();
  const visible = hideEmpty ? tabs.filter((tab) => tab.count !== 0) : tabs;
  if (visible.length < 2) return null;
  const limit = fontScale >= LARGE_TEXT_SCALE ? MAX_SEGMENTS_LARGE_TEXT : MAX_SEGMENTS;
  const hasDots = visible.some((tab) => (tab.badge ?? 0) > 0);
  if (visible.length <= limit && !hasDots) {
    return (
      <View className={className}>
        <SegmentedControl
          accessibilityLabel={accessibilityLabel}
          options={visible.map((tab) => ({ value: tab.id, label: tab.label, count: tab.count }))}
          value={activeTabId}
          onChange={onTabChange}
        />
      </View>
    );
  }
  return <ScrollingTabs tabs={visible} activeTabId={activeTabId} onTabChange={onTabChange} accessibilityLabel={accessibilityLabel} className={className} />;
}

function ScrollingTabs({ tabs, activeTabId, onTabChange, accessibilityLabel, className }: Omit<ThemaTabsProps, "hideEmpty">) {
  return (
    <View className={cn("border-b border-border", className)}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} role="tablist" accessibilityLabel={accessibilityLabel} contentContainerClassName="gap-1 px-1">
        {tabs.map((tab, index) => {
          const active = tab.id === activeTabId;
          const dot = (tab.badge ?? 0) > 0;
          return (
            <VahoPressable
              key={tab.id}
              role="tab"
              aria-selected={active}
              accessibilityState={{ selected: active }}
              accessibilityLabel={dot ? `${tab.label}, hay novedades` : tab.label}
              accessibilityHint={`${index + 1} de ${tabs.length}`}
              onPress={() => {
                if (active) return;
                haptic("selection");
                onTabChange(tab.id);
              }}
              className="min-h-12 flex-row items-center gap-1.5 px-3"
              pressedClassName="active:opacity-70"
            >
              <Text key={active ? "on" : "off"} maxScale={MAX_SCALE.chrome} weight={active ? "semibold" : "medium"} tone={active ? "default" : "secondary"}>
                {tab.label}
              </Text>
              {tab.count !== undefined ? (
                <Text maxScale={MAX_SCALE.chrome} size="sm" tabular tone="muted">
                  {tab.count}
                </Text>
              ) : null}
              {dot ? <View className="h-2 w-2 rounded-full bg-primary" /> : null}
              {active ? <View className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-primary" /> : null}
            </VahoPressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
