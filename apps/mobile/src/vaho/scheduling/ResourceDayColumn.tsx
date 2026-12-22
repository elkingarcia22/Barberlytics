import * as React from "react";
import { AccessibilityInfo, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import type { ScheduleDrop, ScheduleDropValidator, ScheduleEvent, ScheduleResource, ScheduleSlot } from "@/components/scheduling/scheduleTypes";
import { atMinutes, eventsForResource, formatClock, formatClockRange, layoutEvents, minutesOfDay, slotMinutes as slotsOf, type EventLayout } from "@/components/scheduling/scheduleUtils";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { haptic } from "~/vaho/haptics/haptics";
import type { MenuItem } from "~/vaho/overlays";
import { useMenuSheet } from "~/vaho/overlays";
import { hitSlopFor, VahoPressable } from "~/vaho/primitives";
import { cn } from "~/vaho/utils";

import { canMove, DRAG_STEP_MINUTES, dropAt, slotState } from "./dayGridMath";
import { Hatch, ScheduleEventCard, spokenEvent } from "./ScheduleEventCard";

const LONG_PRESS_MS = 350;
const MOVE_PREFIX = "mover:";

export interface ResourceDayColumnProps {
  resource: ScheduleResource;
  resources: readonly ScheduleResource[];
  events: readonly ScheduleEvent[];
  day: Date;
  startHour: number;
  endHour: number;
  step: number;
  slotHeight: number;
  onSlotPress?: (slot: ScheduleSlot) => void;
  onEventPress?: (event: ScheduleEvent) => void;
  eventActions?: (event: ScheduleEvent) => readonly MenuItem[];
  onEventAction?: (event: ScheduleEvent, id: string) => void;
  onEventMove?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  validateDrop?: ScheduleDropValidator;
  onDropRejected?: (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => void;
  /** Dónde cae «ahora», en puntos desde arriba. */
  nowTop: number | null;
  /** Mientras se arrastra, la agenda no se desplaza. */
  onDragging: (active: boolean) => void;
}

export function ResourceDayColumn({ resource, resources, events, day, startHour, endHour, step, slotHeight, onSlotPress, onDragging, nowTop, ...actions }: ResourceDayColumnProps) {
  const slots = slotsOf(startHour, endHour, step);
  const dayStart = slots[0];
  const dayEnd = dayStart + slots.length * step;
  const height = slots.length * slotHeight;
  const own = eventsForResource(events, day, resource.id);
  const layouts = layoutEvents(own, dayStart, dayEnd);
  // Se pinta y se lee por hora: cada hueco libre entre las citas de antes y las de después.
  const items = [
    ...slots.map((minute) => ({ at: minute, order: 1, node: <Slot key={`hueco-${minute}`} minute={minute} state={slotState(resource, own, minute, step)} top={((minute - dayStart) / step) * slotHeight} {...{ resource, day, step, slotHeight, onSlotPress }} /> })),
    ...layouts.map((layout) => ({ at: minutesOfDay(layout.event.start), order: 0, node: <EventItem key={layout.event.id} {...{ layout, height, dayStart, dayEnd, resources, onDragging, slotHeight, step }} {...actions} /> })),
  ].sort((a, b) => a.at - b.at || a.order - b.order);
  return (
    <View style={{ height }} className="flex-1 border-l border-border/60">
      {items.map((item) => item.node)}
      {/* Por debajo de las citas (10) y encima de los huecos: sobre una cita tacharía su hora. */}
      {nowTop === null ? null : <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: nowTop - 1, height: 2, zIndex: 8 }} className="bg-destructive" />}
    </View>
  );
}

interface SlotProps {
  minute: number;
  state: "free" | "busy" | "off";
  top: number;
  resource: ScheduleResource;
  day: Date;
  step: number;
  slotHeight: number;
  onSlotPress?: (slot: ScheduleSlot) => void;
}

function Slot({ minute, state, top, resource, day, step, slotHeight, onSlotPress }: SlotProps) {
  const box = cn("absolute left-0 right-0 border-b", minute % 60 === 60 - step ? "border-border/70" : "border-border/30");
  const place = { top, height: slotHeight };
  if (state !== "free" || !onSlotPress) {
    return (
      <View style={place} className={box} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {state === "off" ? <Hatch /> : null}
      </View>
    );
  }
  const start = atMinutes(day, minute);
  const clock = (at: Date) => formatClock(at, DATE_LOCALE);
  return (
    <VahoPressable
      accessibilityRole="button"
      accessibilityLabel={`Libre de ${clock(start)} a ${clock(atMinutes(day, minute + step))} con ${resource.name}, agendar`}
      onPress={() => onSlotPress({ resourceId: resource.id, start, isWorking: true })}
      pressedClassName="active:bg-primary/10"
      style={place}
      className={box}
    />
  );
}

type EventItemProps = Pick<ResourceDayColumnProps, "resources" | "slotHeight" | "step" | "onEventPress" | "eventActions" | "onEventAction" | "onEventMove" | "validateDrop" | "onDropRejected" | "onDragging"> & {
  layout: EventLayout;
  height: number;
  dayStart: number;
  dayEnd: number;
};

/**
 * Una cita en su sitio. Tocar la abre; mantener y soltar abre sus acciones; mantener y mover la cambia de
 * hora, de cuarto en cuarto. A otra persona se pasa desde el menú: de lado se cambia de página.
 */
function EventItem({ layout, height, dayStart, dayEnd, resources, slotHeight, step, onEventPress, eventActions, onEventAction, onEventMove, validateDrop, onDropRejected, onDragging }: EventItemProps) {
  const { event, column, columns } = layout;
  const [delta, setDelta] = React.useState<number | null>(null);
  const snapped = useSharedValue(0);
  const movable = Boolean(onEventMove) && canMove(event);
  const block = event.kind === "block";

  const tryMove = (drop: ScheduleDrop) => {
    const reason = validateDrop?.(event, drop) ?? null;
    if (reason) {
      haptic("error");
      AccessibilityInfo.announceForAccessibility(reason);
      onDropRejected?.(event, drop, reason);
      return;
    }
    haptic("success");
    onEventMove?.(event, drop);
  };

  const others = movable ? resources.filter((resource) => resource.id !== event.resourceId && !resource.date) : [];
  const moveItems: MenuItem[] = movable
    ? [
        { id: `${MOVE_PREFIX}-${DRAG_STEP_MINUTES}`, label: `${DRAG_STEP_MINUTES} min antes` },
        { id: `${MOVE_PREFIX}${DRAG_STEP_MINUTES}`, label: `${DRAG_STEP_MINUTES} min después` },
        ...others.map((resource) => ({ id: `${MOVE_PREFIX}a:${resource.id}`, label: `Con ${resource.name}`, disabled: Boolean(validateDrop?.(event, dropAt(event, 0, dayStart, dayEnd, resource.id))) })),
      ]
    : [];
  const items: readonly MenuItem[] = [...(eventActions?.(event) ?? []), ...(moveItems.length ? [{ id: "mover", label: "Mover", children: moveItems }] : [])];
  const choose = (id: string) => {
    if (!id.startsWith(MOVE_PREFIX)) return onEventAction?.(event, id);
    const target = id.slice(MOVE_PREFIX.length);
    tryMove(target.startsWith("a:") ? dropAt(event, 0, dayStart, dayEnd, target.slice(2)) : dropAt(event, Number(target), dayStart, dayEnd));
  };
  const openMenu = useMenuSheet(choose);

  const lift = () => {
    haptic("press");
    setDelta(0);
    onDragging(true);
  };
  const move = (next: number) => {
    haptic("selection");
    setDelta(next);
  };
  const release = (next: number, canceled: boolean) => {
    setDelta(null);
    onDragging(false);
    if (canceled) return;
    if (next === 0) {
      if (items.length) openMenu(items, event.title);
      return;
    }
    const drop = dropAt(event, next, dayStart, dayEnd);
    if (drop.start.getTime() !== event.start.getTime()) tryMove(drop);
  };
  const quarter = (slotHeight / step) * DRAG_STEP_MINUTES;
  const pan = usePanGesture({
    enabled: movable || items.length > 0,
    activateAfterLongPress: LONG_PRESS_MS,
    onActivate: () => {
      snapped.value = 0;
      scheduleOnRN(lift);
    },
    onUpdate: (gesture) => {
      if (!movable) return;
      const next = Math.round(gesture.translationY / quarter) * DRAG_STEP_MINUTES;
      if (next === snapped.value) return;
      snapped.value = next;
      scheduleOnRN(move, next);
    },
    onDeactivate: (gesture) => {
      scheduleOnRN(release, snapped.value, Boolean(gesture.canceled));
    },
  });

  const drop = delta ? dropAt(event, delta, dayStart, dayEnd) : null;
  const shown = drop ? { ...event, start: drop.start, end: drop.end } : event;
  const top = drop ? ((minutesOfDay(drop.start) - dayStart) / (dayEnd - dayStart)) * height : (layout.top / 100) * height;
  const cardHeight = (layout.height / 100) * height;
  const card = (
    <ScheduleEventCard event={shown} height={cardHeight - 2} dragging={delta !== null ? { invalid: drop ? (validateDrop?.(event, drop) ?? null) : null } : undefined} />
  );
  return (
    <GestureDetector gesture={pan}>
      <View
        style={{ position: "absolute", top: top + 1, height: cardHeight - 2, left: `${(column / columns) * 100}%`, width: `${100 / columns}%`, zIndex: delta !== null ? 30 : event.ghost ? 20 : block ? 5 : 10 }}
        className="px-1"
      >
        {/* Sin nada que hacer, la cita se lee y ya: deshabilitada se vería apagada. */}
        {!onEventPress && !items.length ? (
          <View className="flex-1" accessible accessibilityLabel={spokenEvent(shown)}>
            {card}
          </View>
        ) : (
          <VahoPressable
            onPress={() => onEventPress?.(event)}
            // Con pulsación larga propia, soltar tras mantener no cuenta como un toque.
            onLongPress={() => undefined}
            delayLongPress={LONG_PRESS_MS}
            hitSlop={hitSlopFor(cardHeight, slotHeight)}
            accessibilityRole="button"
            accessibilityLabel={spokenEvent(shown)}
            accessibilityHint={movable ? "Mantén pulsada para moverla o ver sus acciones" : items.length ? "Mantén pulsada para ver sus acciones" : undefined}
            accessibilityActions={items.length ? [{ name: "menu", label: "Más acciones" }] : undefined}
            onAccessibilityAction={() => openMenu(items, event.title)}
            pressedClassName="active:opacity-80"
            className="flex-1"
          >
            {card}
          </VahoPressable>
        )}
      </View>
    </GestureDetector>
  );
}

/** «9:00 a. m. – 9:30 a. m.» de un destino, para los avisos de quien monta la agenda. */
export const dropText = (drop: ScheduleDrop): string => formatClockRange(drop.start, drop.end, DATE_LOCALE);
