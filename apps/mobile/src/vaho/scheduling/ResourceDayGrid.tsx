import { isSameDay } from "date-fns";
import * as React from "react";
import { ScrollView, View } from "react-native";

import type { ScheduleDrop, ScheduleDropValidator, ScheduleEvent, ScheduleResource, ScheduleSlot } from "@/components/scheduling/scheduleTypes";
import { atMinutes, earliestWorkingMinute, minutesOfDay, nowPercent, slotMinutes as slotsOf } from "@/components/scheduling/scheduleUtils";
import { FAB_CLEARANCE } from "~/vaho/actions";
import { Avatar } from "~/vaho/data-display";
import { DATE_LOCALE } from "~/vaho/date/dateText";
import { PeriodSwipe } from "~/vaho/date/PeriodSwipe";
import { Alert, LoadingRegion, Skeleton } from "~/vaho/feedback";
import type { MenuItem } from "~/vaho/overlays";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
import { MAX_SCALE, Text, useFontScale } from "~/vaho/typography";

import { columnsPerPage, GUTTER } from "./dayGridMath";
import { ResourceDayColumn } from "./ResourceDayColumn";
import { ResourceStrip } from "./ResourceStrip";

/**
 * ResourceDayGrid: la agenda del día (ola E). En el teléfono, una persona por página: arriba la tira de
 * caras y debajo su día. Deslizar de lado pasa de día (`onDayStep`) o, sin él, a la siguiente persona. Tocar un hueco agenda y tocar una cita la
 * abre; mantenerla abre sus acciones, y mantener y mover la cambia de hora. Sin conexión, solo se lee.
 */
export interface ResourceDayGridProps {
  date: Date;
  resources: readonly ScheduleResource[];
  events: readonly ScheduleEvent[];
  startHour?: number;
  endHour?: number;
  slotMinutes?: number;
  now?: Date;
  /** De quién es la primera columna. Sin él, la pieza lo lleva sola. */
  resourceId?: string;
  onResourceChange?: (id: string) => void;
  /** Deslizar de lado pasa de día y la persona se elige en la tira. Las flechas de la fecha hacen lo mismo. */
  onDayStep?: (direction: 1 | -1) => void;
  onSlotPress?: (slot: ScheduleSlot) => void;
  onEventPress?: (event: ScheduleEvent) => void;
  /** Lo que sale al mantener una cita. «Mover» lo pone la pieza si hay `onEventMove`. */
  eventActions?: (event: ScheduleEvent) => readonly MenuItem[];
  onEventAction?: (event: ScheduleEvent, id: string) => void;
  onEventMove?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  /** Por qué no cabe ahí («Se pisa con Mateo Vargas»), o `null` si cabe. */
  validateDrop?: ScheduleDropValidator;
  onDropRejected?: (event: ScheduleEvent, drop: ScheduleDrop, reason: string) => void;
  offline?: boolean;
  loading?: boolean;
}

const SLOT_HEIGHT = 56;
const NOW_REFRESH_MS = 60_000;
/** Lo que queda por encima de «ahora» al abrir. */
const LEAD = 120;

function useNow(fixed: Date | undefined): Date {
  const [now, setNow] = React.useState(() => new Date());
  React.useEffect(() => {
    if (fixed) return;
    const timer = setInterval(() => setNow(new Date()), NOW_REFRESH_MS);
    return () => clearInterval(timer);
  }, [fixed]);
  return fixed ?? now;
}

const hourText = (day: Date, minute: number) => new Intl.DateTimeFormat(DATE_LOCALE, { hour: "numeric" }).format(atMinutes(day, minute)).replace(/\s/g, " ");

export function ResourceDayGrid({ date, resources, events, startHour = 6, endHour = 24, slotMinutes: step = 30, now: nowProp, resourceId, onResourceChange, onDayStep, onSlotPress, offline = false, loading = false, onEventMove, eventActions, ...actions }: ResourceDayGridProps) {
  const now = useNow(nowProp);
  const scale = Math.min(Math.max(1, useFontScale()), MAX_SCALE.chrome);
  const slotHeight = Math.round(SLOT_HEIGHT * scale);
  // Las horas crecen con la letra: con el ancho fijo, «11 a. m.» acababa en «…».
  const gutter = Math.round(GUTTER * scale);
  const [width, setWidth] = React.useState(0);
  const [inner, setInner] = React.useState(0);
  const [dragging, setDragging] = React.useState(false);
  const perPage = columnsPerPage(width, resources.length);
  const wanted = resourceId === undefined ? inner : Math.max(0, resources.findIndex((resource) => resource.id === resourceId));
  const first = Math.max(0, Math.min(wanted, resources.length - perPage));
  const page = resources.slice(first, first + perPage);
  const go = (index: number) => {
    const next = Math.max(0, Math.min(index, resources.length - perPage));
    if (next === first || !resources[next]) return;
    setInner(next);
    onResourceChange?.(resources[next].id);
  };

  const slots = slotsOf(startHour, endHour, step);
  const dayStart = slots[0];
  const dayEnd = dayStart + slots.length * step;
  const height = slots.length * slotHeight;
  const dayOf = (resource: ScheduleResource) => resource.date ?? date;
  const minuteTop = (minute: number) => ((minute - dayStart) / (dayEnd - dayStart)) * height;

  // Abre en «ahora» si es hoy; si no, donde empieza la primera jornada.
  const [opensAt] = React.useState(() => Math.max(0, isSameDay(now, date) ? minuteTop(minutesOfDay(now)) - LEAD : minuteTop(earliestWorkingMinute(resources) ?? dayStart) - 8));
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const placed = React.useRef(false);

  if (loading) return <GridSkeleton />;
  if (resources.length === 0) return <Text tone="muted" className="p-page">Todavía no hay nadie en el equipo.</Text>;

  const [only] = page;
  const nowTop = (resource: ScheduleResource) => {
    const percent = nowPercent(now, dayOf(resource), dayStart, dayEnd);
    return percent === null ? null : (percent / 100) * height;
  };
  // El punto va en el borde de las horas, fuera de las columnas: se ve aunque una cita tape la línea.
  const nowDot = only ? nowTop(only) : null;
  const readOnly = offline;
  return (
    <View className="flex-1" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {resources.length > perPage ? <ResourceStrip resources={resources} shown={new Set(page.map((resource) => resource.id))} onPick={go} /> : null}
      {offline ? (
        <Alert tone="warning" title="Sin conexión" className="mx-page mb-3">
          Puedes ver la agenda. Para cambiarla, espera a que vuelva el internet.
        </Alert>
      ) : null}
      {perPage > 1 ? (
        <View style={{ paddingLeft: gutter }} className="flex-row border-b border-border/60 py-2">
          {page.map((resource) => (
            <View key={resource.id} className="flex-1 flex-row items-center gap-2 px-2">
              <Avatar size="sm" name={resource.name} src={resource.avatarUrl} />
              <View className="flex-1">
                <Text size="sm" weight="semibold" numberOfLines={1}>
                  {resource.name}
                </Text>
                <Subtitle resource={resource} />
              </View>
            </View>
          ))}
        </View>
      ) : only ? (
        <View className="flex-row flex-wrap items-baseline gap-x-2 border-b border-border/60 px-page pb-2.5">
          <Text weight="semibold" numberOfLines={1} className="shrink">
            {only.name}
          </Text>
          <Subtitle resource={only} />
        </View>
      ) : null}
      <ScrollView
        ref={scroll}
        className="flex-1"
        scrollEnabled={!dragging}
        onContentSizeChange={() => {
          if (placed.current) return;
          placed.current = true;
          scroll.current?.scrollTo({ y: opensAt, animated: false });
        }}
        contentContainerStyle={{ paddingBottom: FAB_CLEARANCE, paddingTop: 8 }}
      >
        <PeriodSwipe enabled={!dragging && (Boolean(onDayStep) || resources.length > perPage)} onStep={onDayStep ?? ((direction) => go(first + direction * perPage))} nextDisabled={!onDayStep && first + perPage >= resources.length}>
          <View className="flex-row">
            <View style={{ width: gutter, height }} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {slots
                .filter((minute) => minute % 60 === 0)
                .map((minute) => (
                  <Text key={minute} size="xs" tone="muted" tabular maxScale={MAX_SCALE.chrome} numberOfLines={1} style={{ position: "absolute", right: 6, top: minute === dayStart ? 0 : minuteTop(minute) - 8 }}>
                    {hourText(date, minute)}
                  </Text>
                ))}
            </View>
            {page.map((resource) => (
              <ResourceDayColumn
                key={resource.id}
                resource={resource}
                day={dayOf(resource)}
                {...{ resources, events, startHour, endHour, step, slotHeight }}
                {...actions}
                onSlotPress={readOnly ? undefined : onSlotPress}
                onEventMove={readOnly ? undefined : onEventMove}
                eventActions={readOnly ? undefined : eventActions}
                nowTop={nowTop(resource)}
                onDragging={setDragging}
              />
            ))}
            {nowDot === null ? null : <View pointerEvents="none" style={{ position: "absolute", left: gutter - 5, top: nowDot - 5 }} className="h-2.5 w-2.5 rounded-full bg-destructive" />}
          </View>
        </PeriodSwipe>
      </ScrollView>
    </View>
  );
}

function Subtitle({ resource }: { resource: ScheduleResource }) {
  const text = resource.alert?.label ?? resource.subtitle ?? (resource.workingHours?.length ? null : "No trabaja este día");
  return text ? (
    <Text size="xs" tone="muted" numberOfLines={1} className="shrink">
      {text}
    </Text>
  ) : null;
}

/** Los huecos de una mañana cualquiera, en franjas. */
const SKELETON_CARDS = [1, 2, 1.5, 1] as const;

function GridSkeleton() {
  return (
    <LoadingRegion className="flex-1 gap-4 p-page">
      <View className="flex-row gap-4">
        {SKELETON_CARDS.map((_, index) => (
          <Skeleton key={index} circle height={40} />
        ))}
      </View>
      <View style={{ paddingLeft: GUTTER - SCREEN_MARGIN }} className="gap-3">
        {SKELETON_CARDS.map((size, index) => (
          <Skeleton key={index} height={size * SLOT_HEIGHT} className="rounded-lg" />
        ))}
      </View>
    </LoadingRegion>
  );
}
