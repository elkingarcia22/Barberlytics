import * as React from "react";
import { FlatList, useWindowDimensions, View } from "react-native";

import type { ScheduleResource, ScheduleTone } from "@/components/scheduling/scheduleTypes";
import { Avatar } from "~/vaho/data-display";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
import { MAX_SCALE, Text, useFontScale } from "~/vaho/typography";
import type { IconName } from "@/icons/iconTypes";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { cn } from "~/vaho/utils";

/** Una entrada de la tira que no es una persona: «Trabajando», «Todo el equipo». */
export interface StripPreset {
  id: string;
  label: string;
  icon: IconName;
}

const FACE_WIDTH = 76;
/** «Todo el equipo» en una línea. */
const PRESET_WIDTH = 100;
const NO_PRESETS: readonly StripPreset[] = [];
/** Lo que mide la cara con su aro. */
const FACE_SIZE = 46;
/** La cara se centra en su ancho: con esto la primera queda en el margen de la pantalla. */
const STRIP_INSET = Math.max(0, SCREEN_MARGIN - (FACE_WIDTH - FACE_SIZE) / 2);
const ALERT_DOT: Record<ScheduleTone, string> = { primary: "bg-primary", positive: "bg-success", warning: "bg-warning", negative: "bg-destructive", info: "bg-info", neutral: "bg-text-muted", accent: "bg-primary" };

export interface ResourceStripProps {
  resources: readonly ScheduleResource[];
  shown: ReadonlySet<string>;
  onPick: (index: number) => void;
  /** Van delante de las caras. */
  presets?: readonly StripPreset[];
  preset?: string;
  onPreset?: (id: string) => void;
  /** Mantener pulsada una cara: sus acciones. */
  onHold?: (resource: ScheduleResource) => void;
}

/** Lo que se abre al mantener, también para el lector. */
export const holdA11y = (onHold: (() => void) | undefined) => (onHold ? { accessibilityActions: [{ name: "menu", label: "Más acciones" }], onAccessibilityAction: onHold } : {});

/** La tira de caras: de quién es la agenda que se mira. El punto avisa de que esa columna pide algo. */
export function ResourceStrip({ resources, shown, onPick, presets = NO_PRESETS, preset, onPreset, onHold }: ResourceStripProps) {
  const list = React.useRef<FlatList<ScheduleResource>>(null);
  const { width } = useWindowDimensions();
  const first = Math.max(0, resources.findIndex((resource) => shown.has(resource.id)));
  const scale = Math.min(useFontScale(), MAX_SCALE.chrome);
  const presetWidth = Math.round(PRESET_WIDTH * Math.max(1, scale));
  const offset = preset ? 0 : Math.max(0, presets.length * presetWidth + first * FACE_WIDTH - (width - FACE_WIDTH) / 2);
  React.useEffect(() => {
    list.current?.scrollToOffset({ offset, animated: true });
  }, [offset]);
  return (
    <FlatList
      ref={list}
      horizontal
      data={resources}
      extraData={shown}
      keyExtractor={(resource) => resource.id}
      showsHorizontalScrollIndicator={false}
      ListHeaderComponent={
        presets.length ? (
          <View className="flex-row">
            {presets.map(({ id, label, icon }) => {
              const selected = id === preset;
              return (
                <VahoPressable
                  key={id}
                  onPress={() => {
                    if (selected) return;
                    haptic("selection");
                    onPreset?.(id);
                  }}
                  role="tab"
                  aria-selected={selected}
                  accessibilityState={{ selected }}
                  accessibilityLabel={label}
                  pressedClassName="active:opacity-70"
                  style={{ width: presetWidth }}
                  className="items-center gap-1 py-2"
                >
                  <View className={cn("rounded-full border-2 p-0.5", selected ? "border-primary" : "border-transparent")}>
                    <View className={cn("h-10 w-10 items-center justify-center rounded-full", selected ? "bg-primary" : "bg-surface-subtle")}>
                      <ThemaIcon name={icon} tone={selected ? "inverse" : undefined} />
                    </View>
                  </View>
                  <Text key={selected ? "on" : "off"} size="xs" weight={selected ? "semibold" : "normal"} maxScale={MAX_SCALE.chrome} numberOfLines={1} className={selected ? "text-text-primary" : "text-text-secondary"}>
                    {label}
                  </Text>
                </VahoPressable>
              );
            })}
          </View>
        ) : undefined
      }
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: STRIP_INSET }}
      role="tablist"
      accessibilityLabel="Agenda de"
      renderItem={({ item, index }) => {
        const selected = shown.has(item.id);
        return (
          <VahoPressable
            onPress={() => {
              if (selected) return;
              haptic("selection");
              onPick(index);
            }}
            onLongPress={onHold && (() => onHold(item))}
            {...holdA11y(onHold && (() => onHold(item)))}
            role="tab"
            aria-selected={selected}
            accessibilityState={{ selected }}
            accessibilityLabel={[item.name, item.subtitle, item.workingHours?.length ? null : "no trabaja", item.alert?.label].filter(Boolean).join(", ")}
            pressedClassName="active:opacity-70"
            style={{ width: FACE_WIDTH }}
            className="items-center gap-1 py-2"
          >
            <View className={cn("rounded-full border-2 p-0.5", selected ? "border-primary" : "border-transparent", !item.workingHours?.length && "opacity-50")}>
              <Avatar name={item.name} src={item.avatarUrl} />
              {item.alert ? <View className={cn("absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-background", ALERT_DOT[item.alert.tone ?? "warning"])} /> : null}
            </View>
            <Text key={selected ? "on" : "off"} size="xs" weight={selected ? "semibold" : "normal"} maxScale={MAX_SCALE.chrome} numberOfLines={1} className={selected ? "text-text-primary" : "text-text-secondary"}>
              {item.name.split(" ")[0]}
            </Text>
          </VahoPressable>
        );
      }}
    />
  );
}
