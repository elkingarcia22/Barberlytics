import { isSameDay } from "date-fns";
import * as React from "react";
import { ScrollView, View } from "react-native";

import type { ScheduleDrop, ScheduleDropValidator, ScheduleEvent, ScheduleResource, ScheduleSlot } from "@/components/scheduling/scheduleTypes";
import { atMinutes, earliestWorkingMinute, minutesOfDay, nowPercent, slotMinutes as slotsOf } from "@/components/scheduling/scheduleUtils";
import { FAB_CLEARANCE } from "~/vaho/actions";
import { Avatar } from "~/vaho/data-display";
import { DATE_LOCALE, shortWeekday } from "~/vaho/date/dateText";
import { PeriodSwipe } from "~/vaho/date/PeriodSwipe";
import { Alert, LoadingRegion, Skeleton } from "~/vaho/feedback";
import { haptic } from "~/vaho/haptics/haptics";
import { useMenuSheet, type MenuItem } from "~/vaho/overlays";
import { SCREEN_MARGIN } from "~/vaho/theme/spacing";
import { MAX_SCALE, Text, useFontScale } from "~/vaho/typography";
import { cn } from "~/vaho/utils";

import { VahoPressable } from "~/vaho/primitives";

import { columnsPerPage, GUTTER, sideColumnWidth } from "./dayGridMath";
import { ResourceDayColumn } from "./ResourceDayColumn";
import { holdA11y, ResourceStrip, type StripPreset } from "./ResourceStrip";
import { useDragScroll } from "./useDragScroll";

/**
 * ResourceDayGrid: la agenda del día (ola E). En el teléfono, una persona por página: arriba la tira de
 * caras y debajo su día. Deslizar de lado pasa de día (`onDayStep`) o, sin él, a la siguiente persona. Tocar un hueco agenda y tocar una cita la
 * abre; mantenerla abre sus acciones, y mantener y mover la cambia de hora o, con varias columnas, de columna. Sin conexión, solo se lee.
 * Lado a lado (`sideBySide`, o con uno de los `presets` puesto) van todas las columnas, angostas, y deslizar las
 * recorre: el equipo de un vistazo, o la semana de una persona con un día por columna (`resource.date`).
 */
export interface ResourceDayGridProps {
  date: Date;
  resources: readonly ScheduleResource[];
  events: readonly ScheduleEvent[];
  startHour?: number;
  endHour?: number;
  slotMinutes?: number;
  now?: Date;
  /** A qué hora abrir. Sin ella, en «ahora» si es hoy o al empezar la jornada. */
  openAt?: Date;
  /** De quién es la primera columna. Sin él, la pieza lo lleva sola. */
  resourceId?: string;
  onResourceChange?: (id: string) => void;
  /** «Trabajando», «Todo el equipo»: van delante de las caras. Con uno elegido (`resourceId`), las columnas van lado a lado. */
  presets?: readonly StripPreset[];
  /** Todas las columnas a la vez, sin tira. */
  sideBySide?: boolean;
  /** Tocar la cabecera de una columna lado a lado. Sin él, con `presets`, deja solo a esa persona. */
  onHeaderPress?: (resource: ScheduleResource) => void;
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
  /** Se cambió la duración, por cualquiera de los dos bordes. Con él sale «Cambiar duración» en sus acciones. */
  onEventResize?: (event: ScheduleEvent, drop: ScheduleDrop) => void;
  /** Lo que sale al mantener pulsada a una persona, en la tira o en su cabecera. */
  resourceActions?: (resource: ScheduleResource) => readonly MenuItem[];
  onResourceAction?: (resource: ScheduleResource, id: string) => void;
  /** Tocar fuera de la jornada también agenda (`slot.isWorking` llega en falso). */
  offHours?: boolean;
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

export function ResourceDayGrid({ date, resources, events, startHour = 6, endHour = 24, slotMinutes: step = 30, now: nowProp, openAt, resourceId, onResourceChange, presets, sideBySide = false, onHeaderPress, onDayStep, onSlotPress, offline = false, loading = false, onEventMove, onEventResize, eventActions, resourceActions, onResourceAction, ...actions }: ResourceDayGridProps) {
  const now = useNow(nowProp);
  const scale = Math.min(Math.max(1, useFontScale()), MAX_SCALE.chrome);
  const slotHeight = Math.round(SLOT_HEIGHT * scale);
  // Las horas crecen con la letra: con el ancho fijo, «11 a. m.» acababa en «…».
  const gutter = Math.round(GUTTER * scale);
  const [width, setWidth] = React.useState(0);
  const [inner, setInner] = React.useState(0);
  // De quién es la columna de la que se arrastra algo.
  const [lifted, setLifted] = React.useState<string | null>(null);
  const dragging = lifted !== null;
  const [editingId, setEditingId] = React.useState<string | null>(null);
  // La hoja es una para todas las columnas: cada opción lleva delante de quién es.
  const openMenu = useMenuSheet((choice) => {
    const held = resources.find(({ id }) => choice.startsWith(`${id}:`));
    if (held) onResourceAction?.(held, choice.slice(held.id.length + 1));
  });
  const preset = presets?.find(({ id }) => id === resourceId)?.id;
  const isWide = sideBySide || preset !== undefined;
  const perPage = isWide ? resources.length : presets ? 1 : columnsPerPage(width, resources.length);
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
  const [opensAt] = React.useState(() => Math.max(0, openAt ? minuteTop(minutesOfDay(openAt)) - LEAD : isSameDay(now, date) || resources.some((resource) => resource.date && isSameDay(resource.date, now)) ? minuteTop(minutesOfDay(now)) - LEAD : minuteTop(earliestWorkingMinute(resources) ?? dayStart) - 8));
  const scroll = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const placed = React.useRef(false);
  const side = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const sideHeader = React.useRef<React.ComponentRef<typeof ScrollView>>(null);
  const frame = React.useRef<React.ComponentRef<typeof View>>(null);
  const scrolled = React.useRef({ offset: 0, max: 0 });
  const sideScrolled = React.useRef({ offset: 0, max: 0 });
  const viewHeight = React.useRef(0);
  const contentHeight = React.useRef(0);
  const scroller = useDragScroll(frame, { scroll, position: scrolled }, { scroll: side, position: sideScrolled });
  const measure = () => {
    scrolled.current = { ...scrolled.current, max: Math.max(0, contentHeight.current - viewHeight.current) };
  };
  const columnWidth = sideColumnWidth(width, gutter, resources.length, scale);
  // En la semana, si no caben los siete días, se empieza por hoy. Una vez, al saber cuánto mide la pantalla.
  const todayIndex = resources.findIndex((resource) => resource.date && isSameDay(resource.date, now));
  const openSideAt = React.useEffectEvent(() => {
    if (isWide && todayIndex > 0) side.current?.scrollTo({ x: todayIndex * columnWidth, animated: false });
  });
  const isMeasured = width > 0;
  React.useEffect(() => {
    if (isMeasured) openSideAt();
  }, [isMeasured]);

  if (loading) return <GridSkeleton />;
  if (resources.length === 0) return <Text tone="muted" className="p-page">Todavía no hay nadie en el equipo.</Text>;

  const [only] = page;
  const nowTop = (resource: ScheduleResource) => {
    const percent = nowPercent(now, dayOf(resource), dayStart, dayEnd);
    return percent === null ? null : (percent / 100) * height;
  };
  // El punto va en el borde de las horas, fuera de las columnas: se ve aunque una cita tape la línea.
  const today = page.find((resource) => nowTop(resource) !== null);
  const nowDot = today ? nowTop(today) : null;
  const readOnly = offline;
  const pickHeader = onHeaderPress ?? (presets && onResourceChange ? (resource: ScheduleResource) => onResourceChange(resource.id) : undefined);
  const holdResource =
    resourceActions && !readOnly
      ? (resource: ScheduleResource) => {
          const items = resourceActions(resource);
          if (!items.length) return;
          haptic("press");
          openMenu(items.map((item) => ({ ...item, id: `${resource.id}:${item.id}` })), resource.name);
        }
      : undefined;
  const columns = page.map((resource) => {
    const column = (
      <ResourceDayColumn
        key={resource.id}
        resource={resource}
        day={dayOf(resource)}
        {...{ resources, events, startHour, endHour, step, slotHeight }}
        {...actions}
        onSlotPress={readOnly ? undefined : onSlotPress}
        onEventMove={readOnly ? undefined : onEventMove}
        onEventResize={readOnly ? undefined : onEventResize}
        eventActions={readOnly ? undefined : eventActions}
        nowTop={nowTop(resource)}
        onDragging={(active) => setLifted(active ? resource.id : null)}
        narrow={isWide}
        columns={page}
        columnWidth={isWide ? columnWidth : (width - gutter) / Math.max(1, perPage)}
        scroller={scroller}
        editingId={readOnly ? null : editingId}
        onEdit={setEditingId}
        raised={lifted === resource.id || events.some((event) => event.id === editingId && event.resourceId === resource.id)}
      />
    );
    return isWide ? (
      <View key={resource.id} style={{ width: columnWidth, zIndex: lifted === resource.id ? 1 : 0 }}>
        {column}
      </View>
    ) : (
      column
    );
  });
  return (
    <View className="flex-1" onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
      {presets || (!isWide && resources.length > perPage) ? (
        <ResourceStrip resources={resources} shown={new Set(isWide ? [] : page.map((resource) => resource.id))} onPick={(index) => (presets ? onResourceChange?.(resources[index].id) : go(index))} presets={presets} preset={preset} onPreset={onResourceChange} onHold={holdResource} />
      ) : null}
      {offline ? (
        <Alert tone="warning" title="Sin conexión" className="mx-page mb-3">
          Puedes ver la agenda. Para cambiarla, espera a que vuelva el internet.
        </Alert>
      ) : null}
      {isWide ? (
        // Sigue a las columnas: se mueve con ellas y no por su cuenta.
        <View style={{ paddingLeft: gutter }} className="border-b border-border/60">
          <ScrollView ref={sideHeader} horizontal scrollEnabled={false} showsHorizontalScrollIndicator={false}>
            {page.map((resource) => (
              <SideHeader key={resource.id} resource={resource} width={columnWidth} isToday={Boolean(resource.date && isSameDay(resource.date, now))} onPress={pickHeader && (() => pickHeader(resource))} onHold={holdResource && (() => holdResource(resource))} />
            ))}
          </ScrollView>
        </View>
      ) : perPage > 1 ? (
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
      <View ref={frame} collapsable={false} className="flex-1">
      <ScrollView
        ref={scroll}
        className="flex-1"
        scrollEnabled={!dragging}
        scrollEventThrottle={16}
        onScroll={({ nativeEvent }) => {
          scrolled.current = { ...scrolled.current, offset: nativeEvent.contentOffset.y };
        }}
        onLayout={({ nativeEvent }) => {
          viewHeight.current = nativeEvent.layout.height;
          measure();
        }}
        onContentSizeChange={(_, size) => {
          contentHeight.current = size;
          measure();
          if (placed.current) return;
          placed.current = true;
          scroll.current?.scrollTo({ y: opensAt, animated: false });
        }}
        contentContainerStyle={{ paddingBottom: FAB_CLEARANCE, paddingTop: 8 }}
      >
        <PeriodSwipe enabled={!dragging && !isWide && (Boolean(onDayStep) || resources.length > perPage)} onStep={onDayStep ?? ((direction) => go(first + direction * perPage))} nextDisabled={!onDayStep && first + perPage >= resources.length}>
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
            {isWide ? (
              <ScrollView
                ref={side}
                horizontal
                className="flex-1"
                scrollEnabled={!dragging}
                nestedScrollEnabled
                showsHorizontalScrollIndicator={false}
                scrollEventThrottle={16}
                onScroll={({ nativeEvent }) => {
                  const { x } = nativeEvent.contentOffset;
                  sideScrolled.current = { offset: x, max: Math.max(0, columnWidth * resources.length - (width - gutter)) };
                  sideHeader.current?.scrollTo({ x, animated: false });
                }}
                onLayout={() => {
                  sideScrolled.current = { ...sideScrolled.current, max: Math.max(0, columnWidth * resources.length - (width - gutter)) };
                }}
              >
                {columns}
              </ScrollView>
            ) : (
              columns
            )}
            {nowDot === null ? null : <View pointerEvents="none" style={{ position: "absolute", left: gutter - 5, top: nowDot - 5 }} className="h-2.5 w-2.5 rounded-full bg-destructive" />}
          </View>
        </PeriodSwipe>
      </ScrollView>
      </View>
    </View>
  );
}

/** Quién es la columna o, en la semana de una persona, qué día. */
function SideHeader({ resource, width, isToday, onPress, onHold }: { resource: ScheduleResource; width: number; isToday: boolean; onPress?: () => void; onHold?: () => void }) {
  const { date } = resource;
  const content = date ? (
    <View className="items-center">
      <Text size="xs" tone="muted" maxScale={MAX_SCALE.chrome} numberOfLines={1} className="capitalize">
        {shortWeekday(date)}
      </Text>
      <View className={cn("h-7 min-w-7 items-center justify-center rounded-full px-1", isToday && "bg-primary")}>
        <Text key={isToday ? "hoy" : "otro"} weight="semibold" maxScale={MAX_SCALE.chrome} className={cn("tabular-nums", isToday && "text-primary-foreground")}>
          {String(date.getDate())}
        </Text>
      </View>
      {resource.subtitle ? (
        <Text size="xs" tone="muted" maxScale={MAX_SCALE.chrome} numberOfLines={1}>
          {resource.subtitle}
        </Text>
      ) : null}
    </View>
  ) : (
    <View className="flex-row items-center gap-2">
      <Avatar size="sm" name={resource.name} src={resource.avatarUrl} />
      <Text size="sm" weight="semibold" maxScale={MAX_SCALE.chrome} numberOfLines={1} className="flex-1">
        {resource.name.split(" ")[0]}
      </Text>
    </View>
  );
  const box = "min-h-11 justify-center px-2 py-1.5";
  if (!onPress) {
    return (
      <View style={{ width }} className={box}>
        {content}
      </View>
    );
  }
  return (
    <VahoPressable onPress={onPress} onLongPress={onHold} {...holdA11y(onHold)} accessibilityRole="button" accessibilityLabel={date ? `${resource.name}, ver el día` : `Ver solo a ${resource.name}`} pressedClassName="active:opacity-70" style={{ width }} className={box}>
      {content}
    </VahoPressable>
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
