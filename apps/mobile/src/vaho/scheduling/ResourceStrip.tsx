import * as React from "react";
import { FlatList, useWindowDimensions, View } from "react-native";

import type { ScheduleResource, ScheduleTone } from "@/components/scheduling/scheduleTypes";
import { Avatar } from "~/vaho/data-display";
import { haptic } from "~/vaho/haptics/haptics";
import { VahoPressable } from "~/vaho/primitives";
import { MAX_SCALE, Text } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

const FACE_WIDTH = 76;
const ALERT_DOT: Record<ScheduleTone, string> = { primary: "bg-primary", positive: "bg-success", warning: "bg-warning", negative: "bg-destructive", info: "bg-info", neutral: "bg-text-muted", accent: "bg-primary" };

/** La tira de caras: de quién es la agenda que se mira. El punto avisa de que esa columna pide algo. */
export function ResourceStrip({ resources, shown, onPick }: { resources: readonly ScheduleResource[]; shown: ReadonlySet<string>; onPick: (index: number) => void }) {
  const list = React.useRef<FlatList<ScheduleResource>>(null);
  const { width } = useWindowDimensions();
  const first = Math.max(0, resources.findIndex((resource) => shown.has(resource.id)));
  const offset = Math.max(0, first * FACE_WIDTH - (width - FACE_WIDTH) / 2);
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
      getItemLayout={(_, index) => ({ length: FACE_WIDTH, offset: FACE_WIDTH * index, index })}
      style={{ flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: 8 }}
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
