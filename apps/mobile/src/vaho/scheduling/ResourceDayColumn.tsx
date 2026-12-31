import * as React from "react";
import { AccessibilityInfo, Pressable, View } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";

import type { ScheduleDrop, ScheduleDropValidator, ScheduleEvent, ScheduleResource, ScheduleSlot } from "@/components/scheduling/scheduleTypes";
import { atMinutes, eventMinutes, eventsForResource, formatClock, formatClockRange, layoutEvents, minutesOfDay, slotMinutes as slotsOf, type EventLayout } from "@/components/scheduling/scheduleUtils";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { haptic } from "~/vaho/haptics/haptics";
import type { MenuItem } from "~/vaho/overlays";
import { useMenuSheet } from "~/vaho/overlays";
import { hitSlopFor, VahoPressable } from "~/vaho/primitives";
import { cn } from "~/vaho/utils";

import { canMove, DRAG_STEP_MINUTES, dropAt, resizeAt, slotState } from "./dayGridMath";
import { ResizeGrip } from "./ResizeGrip";
import { Hatch, ScheduleEventCard, spokenEvent } from "./ScheduleEventCard";
import type { DragScroller } from "./useDragScroll";

const LONG_PRESS_MS = 350;
const MOVE_PREFIX = "mover:";
const RESIZE_PREFIX = "duracion:";
/** El dedo tiembla al mantener: hasta aquí no es mover. */
const MOVE_SLOP = 10;
/** Cada cuántos puntos se avisa de por dónde va el dedo. */
const TRACK_STEP = 3;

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
  onEventResize?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  validateDrop?: ScheduleDropValidator;
  onDropRejected?: (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => void;
  /** Dónde cae «ahora», en puntos desde arriba. */
  nowTop: number | null;
  /** Mientras se arrastra, la agenda no se desplaza. */
  onDragging: (active: boolean) => void;
  /** Lado a lado: las tarjetas dicen lo justo. */
  narrow?: boolean;
  /** Las columnas a la vista y lo que mide cada una: de una a otra se arrastra. */
  columns: readonly ScheduleResource[];
  columnWidth: number;
  /** Corre la agenda al arrastrar hasta un borde. */
  scroller: DragScroller;
  /** La tarjeta con los tiradores fuera. */
  editingId: string | null;
  onEdit: (id: string | null) => void;
  /** Se arrastra una tarjeta suya: va por encima de las demás columnas. */
  raised?: boolean;
  /** También se agenda tocando fuera de la jornada. */
  offHours?: boolean;
}

export function ResourceDayColumn({ resource, resources, events, day, startHour, endHour, step, slotHeight, onSlotPress, offHours, raised, onDragging, nowTop, ...actions }: ResourceDayColumnProps) {
  const slots = slotsOf(startHour, endHour, step);
  const dayStart = slots[0];
  const dayEnd = dayStart + slots.length * step;
  const height = slots.length * slotHeight;
  const own = eventsForResource(events, day, resource.id);
  const layouts = layoutEvents(own, dayStart, dayEnd, day);
  // Se pinta y se lee por hora: cada hueco libre entre las citas de antes y las de después.
  const items = [
    ...slots.map((minute) => ({ at: minute, order: 1, node: <Slot key={`hueco-${minute}`} minute={minute} state={slotState(resource, own, minute, step, day)} top={((minute - dayStart) / step) * slotHeight} {...{ resource, day, step, slotHeight, onSlotPress, offHours }} /> })),
    ...layouts.map((layout) => ({ at: layout.visible.start, order: 0, node: <EventItem key={layout.event.id} {...{ layout, height, dayStart, dayEnd, resources, onDragging, slotHeight, step }} {...actions} /> })),
  ].sort((a, b) => a.at - b.at || a.order - b.order);
  return (
    <View style={{ height, zIndex: raised ? 1 : 0 }} className="flex-1 border-l border-border/60">
      {items.map((item) => item.node)}
      {/* Con los tiradores fuera, tocar en cualquier otra parte termina. */}
      {actions.editingId ? <Pressable testID="terminar-duracion" accessibilityLabel="Terminar de cambiar la duración" onPress={() => actions.onEdit(null)} style={{ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, zIndex: 25 }} /> : null}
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
  offHours?: boolean;
}

function Slot({ minute, state, top, resource, day, step, slotHeight, onSlotPress, offHours }: SlotProps) {
  const box = cn("absolute left-0 right-0 border-b", minute % 60 === 60 - step ? "border-border/70" : "border-border/30");
  const place = { top, height: slotHeight };
  const start = atMinutes(day, minute);
  if (state === "off" && offHours && onSlotPress) {
    // No se lee: un hueco fuera de la jornada no es una hora libre. Con el lector se elige en «Otra hora».
    return (
      <VahoPressable accessible={false} aria-hidden importantForAccessibility="no-hide-descendants" testID={`fuera-${minute}`} onPress={() => onSlotPress({ resourceId: resource.id, start, isWorking: false })} pressedClassName="active:bg-primary/10" style={place} className={box}>
        <Hatch />
      </VahoPressable>
    );
  }
  if (state !== "free" || !onSlotPress) {
    return (
      <View style={place} className={box} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        {state === "off" ? <Hatch /> : null}
      </View>
    );
  }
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

type EventItemProps = Pick<ResourceDayColumnProps, "resources" | "slotHeight" | "step" | "onEventPress" | "eventActions" | "onEventAction" | "onEventMove" | "onEventResize" | "validateDrop" | "onDropRejected" | "onDragging" | "narrow" | "columns" | "columnWidth" | "scroller" | "editingId" | "onEdit"> & {
  layout: EventLayout;
  height: number;
  dayStart: number;
  dayEnd: number;
};

type Edge = "start" | "end";
/** Lo que se está haciendo con la tarjeta: llevarla a otra hora o columna, o correr uno de sus bordes. */
type Drag = { kind: "move"; minutes: number; column: number } | { kind: Edge; minutes: number };
interface Finger {
  x: number;
  y: number;
  /** Lo que ha corrido la agenda por debajo. */
  scrolledX: number;
  scrolledY: number;
  moved: boolean;
}
const AT_REST: Finger = { x: 0, y: 0, scrolledX: 0, scrolledY: 0, moved: false };

/**
 * Una cita o un bloqueo en su sitio. Tocar abre; mantener y soltar abre sus acciones; mantener y mover la
 * cambia de hora, de cuarto en cuarto, y de columna si hay varias a la vista. «Cambiar duración» le saca un
 * tirador en cada borde. Todo lo que se arrastra está también en el menú, para el lector.
 */
function EventItem({ layout, height, dayStart, dayEnd, resources, columns: shownColumns, columnWidth, scroller, slotHeight, step, onEventPress, eventActions, onEventAction, onEventMove, onEventResize, validateDrop, onDropRejected, onDragging, narrow, editingId, onEdit }: EventItemProps) {
  const { event, column, columns } = layout;
  const [drag, setDrag] = React.useState<Drag | null>(null);
  const finger = React.useRef<Finger>(AT_REST);
  const current = React.useRef<Drag | null>(null);
  const lastX = useSharedValue(0);
  const lastY = useSharedValue(0);
  const isFree = canMove(event);
  const movable = Boolean(onEventMove) && isFree;
  const resizable = Boolean(onEventResize) && isFree;
  const editing = editingId === event.id && resizable;
  const block = event.kind === "block";
  const home = Math.max(0, shownColumns.findIndex(({ id }) => id === event.resourceId));
  // Un bloqueo es de una persona: solo cambia de columna donde las columnas son días.
  const changesColumn = shownColumns.length > 1 && columnWidth > 0 && (!block || Boolean(shownColumns[home]?.date));

  const tryDrop = (drop: ScheduleDrop, apply: ((event: ScheduleEvent, drop: ScheduleDrop) => void) | undefined) => {
    const reason = validateDrop?.(event, drop) ?? null;
    if (reason) {
      haptic("error");
      AccessibilityInfo.announceForAccessibility(reason);
      onDropRejected?.(event, drop, reason);
      return;
    }
    haptic("success");
    apply?.(event, drop);
  };

  const others = movable && !block ? resources.filter((resource) => resource.id !== event.resourceId && !resource.date) : [];
  const moveItems: MenuItem[] = movable
    ? [
        { id: `${MOVE_PREFIX}-${DRAG_STEP_MINUTES}`, label: `${DRAG_STEP_MINUTES} min antes` },
        { id: `${MOVE_PREFIX}${DRAG_STEP_MINUTES}`, label: `${DRAG_STEP_MINUTES} min después` },
        ...others.map((resource) => ({ id: `${MOVE_PREFIX}a:${resource.id}`, label: `Con ${resource.name}`, disabled: Boolean(validateDrop?.(event, dropAt(event, 0, dayStart, dayEnd, resource.id))) })),
      ]
    : [];
  const resizeItems: MenuItem[] = resizable
    ? [
        { id: `${RESIZE_PREFIX}asas`, label: "Estirar con el dedo" },
        { id: `${RESIZE_PREFIX}${DRAG_STEP_MINUTES}`, label: `${DRAG_STEP_MINUTES} min más` },
        { id: `${RESIZE_PREFIX}-${DRAG_STEP_MINUTES}`, label: `${DRAG_STEP_MINUTES} min menos`, disabled: eventMinutes(event) <= DRAG_STEP_MINUTES },
      ]
    : [];
  const own = eventActions?.(event) ?? [];
  const items: readonly MenuItem[] = [
    ...own.filter((item) => !item.destructive),
    ...(moveItems.length ? [{ id: "mover", label: "Mover", children: moveItems }] : []),
    ...(resizeItems.length ? [{ id: "duracion", label: "Cambiar duración", children: resizeItems }] : []),
    // Lo que no tiene vuelta atrás, al final.
    ...own.filter((item) => item.destructive),
  ];
  const choose = (id: string) => {
    if (id.startsWith(MOVE_PREFIX)) {
      const target = id.slice(MOVE_PREFIX.length);
      return tryDrop(target.startsWith("a:") ? dropAt(event, 0, dayStart, dayEnd, target.slice(2)) : dropAt(event, Number(target), dayStart, dayEnd), onEventMove);
    }
    if (id === `${RESIZE_PREFIX}asas`) return onEdit(event.id);
    if (id.startsWith(RESIZE_PREFIX)) return tryDrop(resizeAt(event, "end", Number(id.slice(RESIZE_PREFIX.length)), dayStart, dayEnd), onEventResize);
    onEventAction?.(event, id);
  };
  const openMenu = useMenuSheet(choose);

  const quarter = (slotHeight / step) * DRAG_STEP_MINUTES;
  const show = (next: Drag | null) => {
    current.current = next;
    setDrag(next);
  };
  /** Lo que marca el dedo, contando lo que la agenda corrió sola. */
  const follow = () => {
    const now = current.current;
    if (!now) return;
    const { x, y, scrolledX, scrolledY } = finger.current;
    const minutes = Math.round((y + scrolledY) / quarter) * DRAG_STEP_MINUTES;
    if (now.kind !== "move") {
      if (minutes === now.minutes) return;
      haptic("selection");
      return show({ ...now, minutes });
    }
    const next = changesColumn ? Math.max(0, Math.min(shownColumns.length - 1, home + Math.round((x + scrolledX) / columnWidth))) : home;
    if (minutes === now.minutes && next === now.column) return;
    haptic("selection");
    show({ kind: "move", minutes, column: next });
  };
  const start = (next: Drag) => {
    finger.current = AT_REST;
    show(next);
    onDragging(true);
    scroller.begin((scrolledX, scrolledY) => {
      finger.current = { ...finger.current, scrolledX, scrolledY };
      follow();
    });
  };
  const track = (x: number, y: number, absoluteX: number, absoluteY: number) => {
    finger.current = { ...finger.current, x, y, moved: finger.current.moved || Math.hypot(x, y) > MOVE_SLOP };
    // Sin moverla no corre: una cita junto al borde se iría al mantenerla.
    if (finger.current.moved) scroller.track(absoluteX, absoluteY);
    follow();
  };
  const finish = (): Drag | null => {
    const last = current.current;
    scroller.end();
    show(null);
    onDragging(false);
    return last;
  };

  const lift = () => {
    haptic("press");
    start({ kind: "move", minutes: 0, column: home });
  };
  const dropOf = (of: Drag): ScheduleDrop => {
    if (of.kind !== "move") return resizeAt(event, of.kind, of.minutes, dayStart, dayEnd);
    const target = shownColumns[of.column];
    return dropAt(event, of.minutes, dayStart, dayEnd, target?.id ?? event.resourceId, target?.date ?? event.start);
  };
  const release = (canceled: boolean) => {
    const last = finish();
    if (canceled || !last) return;
    if (!finger.current.moved) {
      if (items.length) openMenu(items, event.title);
      return;
    }
    const drop = dropOf(last);
    if (movable && (drop.start.getTime() !== event.start.getTime() || drop.resourceId !== event.resourceId)) tryDrop(drop, onEventMove);
  };
  const releaseEdge = (canceled: boolean) => {
    const last = finish();
    if (canceled || !last) return;
    const drop = dropOf(last);
    if (drop.start.getTime() !== event.start.getTime() || drop.end.getTime() !== event.end.getTime()) tryDrop(drop, onEventResize);
  };
  const pan = usePanGesture({
    enabled: !editing && (movable || items.length > 0),
    activateAfterLongPress: LONG_PRESS_MS,
    onActivate: () => {
      lastX.value = 0;
      lastY.value = 0;
      scheduleOnRN(lift);
    },
    onUpdate: (gesture) => {
      if (!movable || Math.hypot(gesture.translationX - lastX.value, gesture.translationY - lastY.value) < TRACK_STEP) return;
      lastX.value = gesture.translationX;
      lastY.value = gesture.translationY;
      scheduleOnRN(track, gesture.translationX, gesture.translationY, gesture.absoluteX, gesture.absoluteY);
    },
    onDeactivate: (gesture) => {
      scheduleOnRN(release, Boolean(gesture.canceled));
    },
  });

  const drop = drag && (drag.minutes !== 0 || (drag.kind === "move" && drag.column !== home)) ? dropOf(drag) : null;
  const shown = drop ? { ...event, start: drop.start, end: drop.end } : event;
  const perMinute = height / (dayEnd - dayStart);
  const top = drop ? (minutesOfDay(drop.start) - dayStart) * perMinute : (layout.top / 100) * height;
  const cardHeight = drop && drag?.kind !== "move" ? eventMinutes(shown) * perMinute : (layout.height / 100) * height;
  const card = (
    <ScheduleEventCard narrow={narrow} event={shown} height={cardHeight - 2} dragging={drag || editing ? { invalid: drop ? (validateDrop?.(event, drop) ?? null) : null } : undefined} />
  );
  const grip = (edge: Edge) => <ResizeGrip edge={edge} onStart={() => { haptic("press"); start({ kind: edge, minutes: 0 }); }} onDrag={(y, absoluteX, absoluteY) => track(0, y, absoluteX, absoluteY)} onEnd={releaseEdge} />;
  return (
    <GestureDetector gesture={pan}>
      <View
        style={{
          position: "absolute",
          top: top + 1,
          height: cardHeight - 2,
          left: `${(column / columns) * 100}%`,
          width: `${100 / columns}%`,
          transform: [{ translateX: drag?.kind === "move" ? (drag.column - home) * columnWidth : 0 }],
          zIndex: drag || editing ? 30 : event.ghost ? 20 : block ? 5 : 10,
        }}
        className="px-1"
      >
        {/* Sin nada que hacer, la cita se lee y ya: deshabilitada se vería apagada. */}
        {!onEventPress && !items.length ? (
          <View className="flex-1" accessible accessibilityLabel={spokenEvent(shown)}>
            {card}
          </View>
        ) : (
          <VahoPressable
            onPress={() => (editing ? onEdit(null) : onEventPress?.(event))}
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
        {editing ? grip("start") : null}
        {editing ? grip("end") : null}
      </View>
    </GestureDetector>
  );
}

/** «9:00 a. m. – 9:30 a. m.» de un destino, para los avisos de quien monta la agenda. */
export const dropText = (drop: ScheduleDrop): string => formatClockRange(drop.start, drop.end, DATE_LOCALE);
