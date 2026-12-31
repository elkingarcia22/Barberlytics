import { addDays, isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { shiftPeriod, toIsoDate } from "@/components/date/periodRange";
import type { ScheduleDrop, ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
import { atMinutes, findConflicts } from "@/components/scheduling/scheduleUtils";
import { Avatar, Badge, IconTile, JourneyLoop, ProgressRing, StatusBadge, TicketCard, Timeline, TimelineItem, type JourneyLoopStep } from "~/vaho/data-display";
import { PeriodStepper } from "~/vaho/date";
import { shortDate } from "~/vaho/date/dateText";
import { EmptyState, LoadingRegion, SkeletonRow, toast } from "~/vaho/feedback";
import { FilterChips, FilterSheet } from "~/vaho/filters";
import { Field } from "~/vaho/forms";
import { ThemaIcon } from "~/vaho/icons/ThemaIcon";
import { ListItem, ListSection, NavRow } from "~/vaho/lists";
import { ContextMenu, Menu, type MenuItem } from "~/vaho/overlays";
import { Button } from "~/vaho/primitives";
import { DayStrip, dropText, MonthOccupancyGrid, ResourceDayGrid, ShiftWeekCompact, TimeSlotGroups, TimeSlotPicker, type MonthOccupancyDay, type ShiftDay, type ShiftRow } from "~/vaho/scheduling";
import { SearchField } from "~/vaho/search";
import { RadioGroup, SelectMark } from "~/vaho/selection";
import { Sortable } from "~/vaho/sortable";
import { Heading, Text } from "~/vaho/typography";

import { Live } from "../Live";
import { DANIELA_ROW_PHOTO } from "../photos";
import { say } from "../samples";
import { defineScenes } from "./types";

/** Un viernes fijo: las muestras no cambian cada día. */
const TODAY = new Date(2026, 8, 25, 11, 20);
const SEPTEMBER = new Date(2026, 8, 1);
const WEEK = [21, 22, 23, 24, 25, 26, 27].map((day) => new Date(2026, 8, day));
const at = (hour: number, minute = 0, day: Date = TODAY) => atMinutes(day, hour * 60 + minute);
const isSunday = (day: Date) => day.getDay() === 0;

/* ——— Listas y menús ——— */

const SERVICES = [
  { id: "corte", name: "Corte clásico", detail: "30 min", price: "$35.000", icon: "scissors" },
  { id: "barba", name: "Arreglo de barba", detail: "30 min", price: "$25.000", icon: "mustache" },
  { id: "combo", name: "Corte y barba", detail: "60 min", price: "$45.000", icon: "grooming" },
] as const;

const APPOINTMENT_ACTIONS: readonly MenuItem[] = [
  { id: "charge", label: "Cobrar" },
  { id: "move", label: "Reagendar" },
  { id: "remind", label: "Enviar recordatorio" },
  { id: "cancel", label: "Cancelar cita", destructive: true },
];
const CHARGED_ACTIONS: readonly MenuItem[] = [{ id: "open", label: "Ver la cita" }, { id: "receipt", label: "Enviar el recibo" }];
/** «Cobrar» está apagada: el servicio no ha terminado. */
const BLOCKED_ACTIONS: readonly MenuItem[] = APPOINTMENT_ACTIONS.map((action) => (action.id === "charge" ? { ...action, disabled: true } : action));
const sayAction = (id: string) => void toast(`Elegiste «${[...APPOINTMENT_ACTIONS, ...CHARGED_ACTIONS].find((action) => action.id === id)?.label ?? id}»`);

/** Marca o desmarca uno. */
const toggled = (list: readonly string[], id: string) => (list.includes(id) ? list.filter((item) => item !== id) : [...list, id]);

function SelectableServices() {
  const [selected, setSelected] = React.useState("corte");
  return (
    <ListSection>
      {SERVICES.map((service) => (
        <ListItem
          key={service.id}
          leading={<IconTile icon={service.icon} />}
          title={service.name}
          description={service.detail}
          meta={service.price}
          accessory="check"
          selected={selected === service.id}
          onPress={() => setSelected(service.id)}
        />
      ))}
    </ListSection>
  );
}

const TEAM_NAMES = ["Daniela Osorio", "Julián Restrepo", "Camilo Henao", "Santiago Ríos"];

function SearchableTeam() {
  const [query, setQuery] = React.useState("Rodrigo");
  const found = TEAM_NAMES.filter((name) => name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <View className="gap-section">
      <SearchField value={query} onChangeText={setQuery} placeholder="Buscar en el equipo" />
      <ListSection title={`${found.length} de ${TEAM_NAMES.length}`}>
        {found.length > 0 ? (
          found.map((name) => <ListItem key={name} leading={<Avatar name={name} />} title={name} />)
        ) : (
          <EmptyState icon="search" title="Nadie coincide" action={<Button variant="outline" size="sm" onPress={() => setQuery("")}>Limpiar</Button>} />
        )}
      </ListSection>
    </View>
  );
}

const CLIENTS = ["Santiago Pérez", "Mateo Rojas", "Andrés Gómez", "Julián Torres", "Felipe Castro"];

function SelectingClients() {
  const [picked, setPicked] = React.useState<readonly string[]>(["Santiago Pérez", "Mateo Rojas"]);
  const toggle = (name: string) => setPicked(picked.includes(name) ? picked.filter((item) => item !== name) : [...picked, name]);
  return (
    <View className="gap-3">
      <View className="flex-row items-center justify-between">
        <Button variant="ghost" size="sm" onPress={() => setPicked(CLIENTS)}>Todos</Button>
        <Text weight="semibold">{`${picked.length} de ${CLIENTS.length}`}</Text>
        <Button variant="ghost" size="sm" onPress={() => setPicked([])}>Ninguno</Button>
      </View>
      <ListSection>
        {CLIENTS.map((name) => (
          <ListItem key={name} leading={<SelectMark kind="checkbox" checked={picked.includes(name)} />} title={name} selected={picked.includes(name)} onPress={() => toggle(name)} />
        ))}
      </ListSection>
    </View>
  );
}

const SORT_OPTIONS = [
  { value: "early", label: "Hora, de la más temprana a la más tarde" },
  { value: "late", label: "Hora, de la más tarde a la más temprana" },
  { value: "name", label: "Cliente, de la A a la Z" },
];
const BARBER_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "mateo", label: "Mateo" },
  { value: "camilo", label: "Camilo" },
  { value: "daniela", label: "Daniela" },
];
const CONDITION_OPTIONS = [
  { value: "all", label: "Todas" },
  { value: "onRhythm", label: "Al día" },
  { value: "late", label: "Toca volver" },
  { value: "lost", label: "En riesgo" },
];

function SortAndFilter() {
  const [barber, setBarber] = React.useState("mateo");
  const [sort, setSort] = React.useState("early");
  const clear = () => setBarber("all");
  return (
    <View className="gap-3">
      <FilterSheet count={barber === "all" ? 0 : 1} noun="cita" onClear={clear}>
        <Field label="Barbero">
          <RadioGroup aria-label="Barbero" options={BARBER_OPTIONS} value={barber} onValueChange={setBarber} />
        </Field>
      </FilterSheet>
      <Field label="Ordenar por">
        <RadioGroup aria-label="Ordenar por" options={SORT_OPTIONS} value={sort} onValueChange={setSort} />
      </Field>
    </View>
  );
}

const labelOf = (options: readonly { value: string; label: string }[], value: string) => options.find((option) => option.value === value)?.label ?? value;

function FilteredClients() {
  const [barber, setBarber] = React.useState("mateo");
  const [condition, setCondition] = React.useState("late");
  const applied = [
    ...(barber === "all" ? [] : [{ id: "barber", label: labelOf(BARBER_OPTIONS, barber), onRemove: () => setBarber("all") }]),
    ...(condition === "all" ? [] : [{ id: "condition", label: labelOf(CONDITION_OPTIONS, condition), onRemove: () => setCondition("all") }]),
  ];
  const clear = () => {
    setBarber("all");
    setCondition("all");
  };
  return (
    <View className="gap-3">
      <FilterSheet count={applied.length} noun="cliente" onClear={clear}>
        <Field label="Barbero">
          <RadioGroup aria-label="Barbero" options={BARBER_OPTIONS} value={barber} onValueChange={setBarber} />
        </Field>
        <Field label="Condición">
          <RadioGroup aria-label="Condición" options={CONDITION_OPTIONS} value={condition} onValueChange={setCondition} />
        </Field>
      </FilterSheet>
      <FilterChips filters={applied} />
    </View>
  );
}

function ConditionFilter() {
  const [condition, setCondition] = React.useState("late");
  return (
    <Field label="Condición">
      <RadioGroup aria-label="Condición" options={CONDITION_OPTIONS} value={condition} onValueChange={setCondition} />
    </Field>
  );
}

const STEPS = [
  { id: "lavado", name: "Lavado", minutes: 5 },
  { id: "corte", name: "Corte", minutes: 25 },
];

function SortableSteps() {
  const [steps, setSteps] = React.useState(STEPS);
  return (
    <View className="overflow-hidden rounded-2xl border border-border/60">
      <Sortable items={steps} getId={(step) => step.id} getLabel={(step) => step.name} editing onReorder={setSteps} renderItem={(step) => <ListItem title={`${steps.indexOf(step) + 1}. ${step.name}`} meta={`${step.minutes} min`} />} />
    </View>
  );
}

function SortableServices() {
  const [services, setServices] = React.useState(["Corte clásico", "Arreglo de barba", "Corte y barba", "Perfilado de cejas"]);
  return (
    <View className="overflow-hidden rounded-2xl border border-border/60">
      <Sortable items={services} getId={(name) => name} getLabel={(name) => name} editing onReorder={setServices} renderItem={(name) => <ListItem title={name} />} />
    </View>
  );
}

/* ——— Camino del cliente ——— */

const PATH: readonly JourneyLoopStep[] = [
  { id: "new", label: "Nuevo", value: "120", caption: "Llegaron" },
  { id: "retained", label: "Retenido", value: "64" },
  { id: "repeat", label: "Recurrente", value: "41" },
  { id: "vip", label: "VIP", value: "18" },
];
const LEAKY_PATH: readonly JourneyLoopStep[] = [
  { id: "new", label: "Nuevo", value: "120", caption: "Llegaron" },
  { id: "retained", label: "Retenido", value: "64", caption: "Aquí se pierden más", highlight: true },
  { id: "repeat", label: "Recurrente", value: "41" },
  { id: "vip", label: "VIP", value: "18" },
];
const TRANSITIONS = ["Pasa el 53 %", "Pasa el 64 %", "Pasa el 44 %"];
const LOOP: readonly JourneyLoopStep[] = [
  { id: "atRisk", label: "Se alejan", value: "14", tone: "warning" },
  { id: "lost", label: "Perdidos", value: "9", tone: "negative" },
  { id: "wonBack", label: "Recuperados", value: "5", tone: "brand" },
];

function TicketStub({ part = 1, total = 3 }: { part?: number; total?: number }) {
  return (
    <>
      <Text size="xs" weight="semibold">Parte</Text>
      <Text size="xl" weight="semibold" tabular>{part}</Text>
      <Text size="xs">{`de ${total}`}</Text>
    </>
  );
}

/* ——— Agenda del día ——— */

const MATEO: ScheduleResource = { id: "mateo", name: "Mateo", subtitle: "09:00–19:00 · 4 citas", workingHours: [{ start: "09:00", end: "19:00" }] };
const DANIELA: ScheduleResource = { id: "daniela", name: "Daniela", subtitle: "10:00–18:00 · 3 citas", workingHours: [{ start: "10:00", end: "13:00" }, { start: "14:00", end: "18:00" }] };
const CAMILO: ScheduleResource = { id: "camilo", name: "Camilo", subtitle: "08:00–16:00 · 2 citas", workingHours: [{ start: "08:00", end: "16:00" }] };
const SEBASTIAN: ScheduleResource = { id: "sebastian", name: "Sebastián", subtitle: "No trabaja", workingHours: [] };
const CAMILO_WITH_GAP: ScheduleResource = { ...CAMILO, alert: { label: "Hueco 11:00 · 2 en espera", tone: "warning" } };
const BARBERS = [MATEO, DANIELA, CAMILO, SEBASTIAN];

const DAY_EVENTS: readonly ScheduleEvent[] = [
  { id: "1", resourceId: "mateo", start: at(9), end: at(9, 30), title: "Santiago Pérez", subtitle: "Corte clásico · $ 35.000", tone: "positive", status: { label: "Cobrada", tone: "positive" }, locked: true },
  { id: "2", resourceId: "mateo", start: at(10), end: at(11), title: "Julián Torres", subtitle: "Corte + barba · $ 55.000", tone: "warning", status: { label: "Por cobrar", tone: "warning" } },
  { id: "3", resourceId: "mateo", start: at(11, 30), end: at(12, 15), title: "Andrés Gómez", subtitle: "Fade · $ 40.000", tone: "primary", status: { label: "Agendada", tone: "neutral" }, badge: { label: "Nuevo", tone: "info" } },
  { id: "4", resourceId: "mateo", start: at(13), end: at(14), title: "Almuerzo", kind: "block", locked: true },
  { id: "5", resourceId: "daniela", start: at(10, 30), end: at(11, 30), title: "Felipe Ruiz", subtitle: "Ritual premium · $ 95.000", tone: "info", status: { label: "Ya ingresó", tone: "info" } },
  { id: "6", resourceId: "daniela", start: at(12), end: at(12, 30), title: "Nicolás Herrera", subtitle: "Arreglo de barba · $ 25.000", tone: "primary", status: { label: "12 min tarde", tone: "negative" }, flexible: true },
  { id: "7", resourceId: "camilo", start: at(9), end: at(9, 45), title: "Mateo Rojas", subtitle: "Afeitado clásico · $ 45.000", tone: "positive", status: { label: "Cobrada", tone: "positive" }, locked: true },
  { id: "8", resourceId: "camilo", start: at(10), end: at(10, 30), title: "Tomás Rojas (niño)", subtitle: "Corte niño · $ 25.000", tone: "primary", status: { label: "Agendada", tone: "neutral" } },
];
const PROPOSAL_EVENTS: readonly ScheduleEvent[] = [
  ...DAY_EVENTS,
  { id: "p", resourceId: "camilo", start: at(11), end: at(11, 45), title: "Hueco para Andrés Gómez", note: "Camilo está libre y es 15 min antes", badge: { label: "Sugerido", tone: "primary" }, tone: "primary", ghost: true },
];
const LINKED_EVENTS: readonly ScheduleEvent[] = [
  { id: "g1", resourceId: "mateo", start: at(10), end: at(10, 45), title: "Andrés Ruiz", subtitle: "Corte clásico", group: { id: "ruiz", index: 1, size: 3, color: 1, highlight: true } },
  { id: "g2", resourceId: "mateo", start: at(11), end: at(11, 45), title: "Samuel Ruiz (hijo)", subtitle: "Corte de niño", group: { id: "ruiz", index: 2, size: 3, color: 1, highlight: true } },
  { id: "g3", resourceId: "daniela", start: at(10), end: at(10, 45), title: "Tomás Ruiz", subtitle: "Barba", group: { id: "ruiz", index: 3, size: 3, color: 1, highlight: true } },
  { id: "g4", resourceId: "mateo", start: at(12), end: at(12, 45), title: "Pedro Gil", subtitle: "Corte", group: { id: "gil", index: 1, size: 2, color: 2, highlight: true } },
];
const MULTI_SERVICE_EVENTS: readonly ScheduleEvent[] = [
  {
    id: "s1",
    resourceId: "mateo",
    start: at(10),
    end: at(11),
    title: "Julián Torres",
    segments: [{ id: "corte", label: "Corte clásico", minutes: 30, color: 1 }, { id: "barba", label: "Barba", minutes: 30, color: 2 }],
    meta: "$ 55.000",
  },
];
const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes"];
/** Cada columna es un día de la misma persona. */
const WEEK_RESOURCES: readonly ScheduleResource[] = WEEKDAYS.map((name, index) => ({ id: toIsoDate(WEEK[index]), name, subtitle: `${WEEK[index].getDate()} de septiembre`, date: WEEK[index], workingHours: MATEO.workingHours }));
const WEEK_EVENTS: readonly ScheduleEvent[] = [
  { id: "w1", resourceId: "2026-09-21", start: at(9, 0, WEEK[0]), end: at(9, 45, WEEK[0]), title: "Santiago Pérez", subtitle: "Corte clásico" },
  { id: "w2", resourceId: "2026-09-23", start: at(10, 0, WEEK[2]), end: at(11, 0, WEEK[2]), title: "Julián Torres", subtitle: "Corte + barba" },
  { id: "w3", resourceId: "2026-09-25", start: at(11, 30), end: at(12, 15), title: "Andrés Gómez", subtitle: "Fade" },
];

const openSlot = () => void toast("Abre la cita nueva");
const openEvent = (event: ScheduleEvent) => void toast(event.ghost ? "Aceptaste la propuesta" : event.kind === "block" ? `Abre el bloqueo: ${event.title}` : `Abre la cita de ${event.title}`);

/** Abre en Camilo, que es quien tiene el hueco. */
function DayWithProposal() {
  const [barber, setBarber] = React.useState("camilo");
  return <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} resourceId={barber} onResourceChange={setBarber} events={PROPOSAL_EVENTS} startHour={9} endHour={14} onSlotPress={openSlot} onEventPress={openEvent} />;
}

function WeekOfOne() {
  return <ResourceDayGrid sideBySide date={TODAY} now={TODAY} resources={WEEK_RESOURCES} events={WEEK_EVENTS} startHour={9} endHour={14} onSlotPress={openSlot} onEventPress={openEvent} />;
}

const TEAM_PRESETS = [{ id: "working", label: "Trabajando", icon: "scissors" as const }];

function TeamSideBySide() {
  const [who, setWho] = React.useState("working");
  return <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} presets={TEAM_PRESETS} resourceId={who} onResourceChange={setWho} events={DAY_EVENTS} startHour={9} endHour={14} onSlotPress={openSlot} onEventPress={openEvent} />;
}

function DayByDay() {
  const [day, setDay] = React.useState(TODAY);
  const step = (direction: -1 | 1) => setDay((current) => shiftPeriod(current, "day", direction));
  return (
    <View className="flex-1">
      <PeriodStepper
        label={shortDate(day, TODAY)}
        onStep={step}
        previousLabel="Día anterior"
        nextLabel="Día siguiente"
        picker={{ selected: day, onSelect: setDay, "aria-label": "Ir a una fecha" }}
      />
      <ResourceDayGrid date={day} now={TODAY} resources={BARBERS} events={isSameDay(day, TODAY) ? DAY_EVENTS : []} startHour={9} endHour={14} onDayStep={step} />
    </View>
  );
}

function MovableDay() {
  const [events, setEvents] = React.useState(DAY_EVENTS);
  const change = (event: ScheduleEvent, drop: ScheduleDrop) => {
    setEvents(events.map((item) => (item.id === event.id ? { ...item, ...drop } : item)));
    toast.success(`${event.title}: ${dropText(drop)}`);
  };
  return (
    <ResourceDayGrid
      date={TODAY}
      now={TODAY}
      resources={BARBERS}
      events={events}
      startHour={8}
      endHour={20}
      onSlotPress={openSlot}
      onEventPress={openEvent}
      onEventMove={change}
      onEventResize={change}
    />
  );
}

function ValidatedDay() {
  const [events, setEvents] = React.useState(DAY_EVENTS);
  return (
    <ResourceDayGrid
      date={TODAY}
      now={TODAY}
      resources={BARBERS}
      events={events}
      startHour={8}
      endHour={20}
      onSlotPress={openSlot}
      onEventPress={openEvent}
      validateDrop={(event, drop) => {
        const [clash] = findConflicts(events, drop.resourceId, drop.start, drop.end, event.id);
        return clash ? `Se pisa con ${clash.title}` : null;
      }}
      onDropRejected={(_event, _drop, reason) => void toast.error(reason)}
      onEventMove={(event, drop) => setEvents(events.map((item) => (item.id === event.id ? { ...item, ...drop } : item)))}
    />
  );
}

/* ——— Ocupación del mes ——— */

interface MonthOptions {
  /** Días de vacaciones: van sin jornada. */
  off?: readonly number[];
  /** Marca los días pesados. */
  markers?: boolean;
}

/** Sube y baja a lo largo del mes, con los sábados más llenos. Los domingos no se trabaja. */
const monthDays = (load: number, { off = [], markers = false }: MonthOptions = {}): readonly MonthOccupancyDay[] =>
  Array.from({ length: 30 }, (_, index) => {
    const date = addDays(SEPTEMBER, index);
    if (isSunday(date) || off.includes(date.getDate())) return { date, occupancy: null, count: 0 };
    const occupancy = Math.min(1, Math.max(0.05, (0.4 + 0.25 * Math.sin(index / 2.5) + (date.getDay() === 6 ? 0.3 : 0)) * load));
    return { date, occupancy, count: Math.round(occupancy * 14), marker: markers && occupancy >= 0.9 ? "Día pesado" : undefined };
  });
const NORMAL_MONTH = monthDays(1);
const FULL_MONTH = monthDays(1.5);
const CALM_MONTH = monthDays(0.5);
const HEAVY_DAY_MONTH = monthDays(1.3, { markers: true });
const VACATION_WEEK_MONTH = monthDays(1, { off: [7, 8, 9, 10, 11, 12] });
const OFF_MONTH = NORMAL_MONTH.map(({ date }): MonthOccupancyDay => ({ date, occupancy: null, count: 0 }));

/** Con un filtro puesto: cuántas citas de cada día lo cumplen. */
const FILTERED_MONTH = NORMAL_MONTH.map((day, index) => {
  const matching = day.count ? (index * 3) % 5 : 0;
  return { ...day, figure: { value: String(matching), share: day.count ? matching / day.count : null, spoken: `${matching} de ${day.count} citas`, empty: matching === 0 } };
});

function SelectableMonth({ days, start = TODAY }: { days: readonly MonthOccupancyDay[]; start?: Date | null }) {
  const [selected, setSelected] = React.useState<Date | null>(start);
  return <MonthOccupancyGrid month={SEPTEMBER} days={days} today={TODAY} selected={selected} onSelectDay={setSelected} />;
}

/* ——— Día y hora ——— */

const BUSY_HOURS = [10, 10.5, 15];
/** Fuera de la jornada, o ya ocupada hoy. */
const isBusy = (date: Date) => {
  const hour = date.getHours() + date.getMinutes() / 60;
  const isOpen = (hour >= 9 && hour < 13) || (hour >= 14 && hour < 19);
  return !isOpen || (isSameDay(date, TODAY) && BUSY_HOURS.includes(hour));
};

function PickDayAndTime() {
  const [value, setValue] = React.useState<Date | null>(null);
  return <TimeSlotPicker startDate={TODAY} value={value} onValueChange={setValue} startHour={8} endHour={20} />;
}

function PickAvailable() {
  const [value, setValue] = React.useState<Date | null>(null);
  return <TimeSlotPicker startDate={TODAY} value={value} onValueChange={setValue} startHour={9} endHour={19} isSlotDisabled={isBusy} />;
}

function PickAsClient() {
  const [value, setValue] = React.useState<Date | null>(null);
  const [day, setDay] = React.useState(TODAY);
  return (
    <TimeSlotPicker
      startDate={TODAY}
      value={value}
      onValueChange={setValue}
      day={day}
      onDayChange={setDay}
      startHour={9}
      endHour={19}
      hideUnavailable
      isDayDisabled={isSunday}
      isSlotDisabled={isBusy}
    />
  );
}

const IN_CART = new Set(["2026-09-27", "2026-09-30"]);

function MarkedDays() {
  const [day, setDay] = React.useState(TODAY);
  return <DayStrip first={TODAY} count={21} value={day} onValueChange={setDay} marked={IN_CART} />;
}

const MORNING = [
  { time: "09:00", label: "9:00 a. m." },
  { time: "09:30", label: "9:30 a. m." },
  { time: "10:00", label: "10:00 a. m.", disabled: true, reason: "Ya está ocupada" },
];
const AFTERNOON = [
  { time: "14:00", label: "2:00 p. m." },
  { time: "15:30", label: "3:30 p. m." },
];
const SLOT_GROUPS = [
  { id: "morning", label: "Mañana", options: MORNING },
  { id: "afternoon", label: "Tarde", options: AFTERNOON },
];
const groupsWith = (picked: string | null) => SLOT_GROUPS.map((group) => ({ ...group, options: group.options.map((option) => ({ ...option, selected: option.time === picked })) }));

function DayWithSlots() {
  const [day, setDay] = React.useState(TODAY);
  const [time, setTime] = React.useState<string | null>("09:30");
  return (
    <View className="gap-5">
      <DayStrip
        first={TODAY}
        count={14}
        value={day}
        onValueChange={(next) => {
          setDay(next);
          setTime(null);
        }}
      />
      <TimeSlotGroups groups={groupsWith(time)} onPick={setTime} />
    </View>
  );
}

function PickTime({ start = null }: { start?: string | null }) {
  const [time, setTime] = React.useState(start);
  return <TimeSlotGroups groups={groupsWith(time)} onPick={setTime} />;
}

function PickMorning() {
  const [time, setTime] = React.useState<string | null>(null);
  return <TimeSlotGroups groups={groupsWith(time).slice(0, 1)} onPick={setTime} />;
}

/** Quién puede a cada hora. */
const FREE_BARBERS: Readonly<Record<string, readonly string[]>> = {
  "09:00": ["Mateo", "Camilo"],
  "09:30": ["Mateo"],
  "14:00": ["Daniela"],
  "15:30": ["Mateo", "Daniela", "Camilo"],
};

function PickTimeWithBarbers({ start = null }: { start?: string | null }) {
  const [time, setTime] = React.useState(start);
  const facesAt = (slot: string) => {
    const names = FREE_BARBERS[slot];
    return names ? <View className="flex-row gap-0.5">{names.map((name) => <Avatar key={name} size="sm" name={name} />)}</View> : undefined;
  };
  const groups = groupsWith(time).map((group) => ({ ...group, options: group.options.map((option) => ({ ...option, trailing: facesAt(option.time) })) }));
  return <TimeSlotGroups groups={groups} onPick={setTime} />;
}

/* ——— Turnos ——— */

interface ShiftOptions {
  off: readonly number[];
  /** El día que se cambió aparte de su horario. */
  changed?: number;
}

const shiftRow = (id: string, name: string, start: string, end: string, { off, changed }: ShiftOptions): ShiftRow => ({
  id,
  name,
  days: WEEK.map((date, index) => ({ date, range: off.includes(index) ? null : { start, end }, overridden: index === changed })),
});
const MATEO_SHIFTS = shiftRow("mateo", "Mateo Ruiz", "09:00", "19:00", { off: [6] });
const SHIFTS: readonly ShiftRow[] = [
  MATEO_SHIFTS,
  shiftRow("daniela", "Daniela Osorio", "10:00", "18:00", { off: [0, 6], changed: 3 }),
  shiftRow("camilo", "Camilo Díaz", "08:00", "16:00", { off: [5, 6] }),
];
const NO_SHIFTS: readonly ShiftRow[] = SHIFTS.map((row) => ({ ...row, days: WEEK.map((date) => ({ date, range: null })) }));
const hoursText = ({ range }: ShiftDay) => (range ? `${Number(range.end.slice(0, 2)) - Number(range.start.slice(0, 2))} horas` : "No trabaja");
const startText = ({ range }: ShiftDay) => (range ? `Entra a las ${Number(range.start.slice(0, 2))}:00 a. m.` : "No trabaja");
const openShift = (row: ShiftRow) => void toast(`Abre el turno de ${row.name}`);

export const DATA_SCENES = defineScenes({
  "list-item": {
    tipos: {
      group: {
        note: "ListSection: las filas comparten un marco y las separa una línea.",
        render: () => (
          <ListSection>
            <ListItem leading={<Avatar name="Santiago Pérez" />} title="Santiago Pérez" description="Corte y barba · cada 3 semanas" meta="hace 12 días" />
            <ListItem leading={<Avatar name="Mateo Rojas" />} title="Mateo Rojas" description="Fade · siempre con Camilo" meta="hace 20 días" />
          </ListSection>
        ),
      },
      clickable: {
        note: "onPress: la fila entera abre. La flecha dice que lleva a otra pantalla.",
        render: () => (
          <ListSection>
            <ListItem leading={<IconTile icon="scissors" />} title="Corte clásico" description="30 min · $35.000" meta="128 este mes" accessory="chevron" onPress={say("Abre Corte clásico")} />
          </ListSection>
        ),
      },
      actions: {
        note: "actions va al lado de la parte que se toca, no encima.",
        render: () => (
          <ListSection>
            <ListItem leading={<Avatar name="Julián Torres" />} title="Julián Torres" description="Mañana 9:00 a. m. · con Daniela" onPress={say("Abre la cita de Julián")} actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Julián Torres" aria-label="Más acciones de Julián Torres" />} />
          </ListSection>
        ),
      },
      plain: { note: "Fuera de una sección no lleva borde: para paneles y hojas.", render: () => <ListItem leading={<Avatar name="Daniela Osorio" src={DANIELA_ROW_PHOTO} />} title="Daniela Osorio" description="Barbera · sede Centro" separator={false} /> },
    },
    casos: {
      plans: { label: "Elegir de una lista", note: "Con `selected`, la fila elegida se tiñe y lleva la marca a la derecha.", render: () => <SelectableServices /> },
      actions: {
        note: "La fila abre la ficha y el «⋯» actúa por su lado. El estado va en `badge`.",
        render: () => (
          <ListSection>
            <ListItem
              leading={<Avatar name="Andrés Gómez" />}
              title="Andrés Gómez"
              description="10:30 a. m."
              badge={<StatusBadge status="active" label="Confirmada" />}
              onPress={() => toast("Abre la cita de Andrés")}
              actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Andrés Gómez" aria-label="Acciones de Andrés Gómez" />}
            />
          </ListSection>
        ),
      },
      static: {
        note: "Sin `onPress` la fila solo informa: no responde al toque y se lee de una vez.",
        render: () => <ListItem leading={<IconTile icon="users" tone="neutral" />} title="Equipo del Centro" description="8 barberos" meta="Hoy" separator={false} />,
      },
      compact: {
        note: "Filas de 44 puntos, lo mínimo para el dedo. La flecha indica que navegan.",
        render: () => (
          <ListSection>
            <ListItem size="sm" title="Sus citas" meta="12" accessory="chevron" onPress={say("Abre sus citas")} />
            <ListItem size="sm" title="Sus notas" meta="3" accessory="chevron" onPress={say("Abre sus notas")} />
          </ListSection>
        ),
      },
      "inside-shell": {
        label: "En una sección con título",
        note: "La sección pone el título, el marco y el pie; las filas, solo su línea.",
        render: () => (
          <ListSection title="Metas" footer="Se actualizan cada noche.">
            <NavRow title="Meta de diciembre" description="Ventas · 3 barberos" meta="68 %" onPress={say("Abre la meta de diciembre")} />
            <NavRow title="Clientes nuevos" description="Mes · 10 por semana" meta="30 %" onPress={say("Abre la meta de clientes nuevos")} />
          </ListSection>
        ),
      },
    },
    estados: {
      rest: { note: "Superficie de tarjeta, sin adornos.", render: () => <ListSection><ListItem leading={<Avatar name="Andrés Gómez" />} title="Andrés Gómez" description="Corte clásico" onPress={say("Abre la ficha de Andrés")} /></ListSection> },
      hover: { skip: "Con el dedo no hay «encima»: la fila responde al pulsarla." },
      focus: { skip: "En el teléfono no hay foco de teclado que dibujar." },
      selected: { note: "selected: tinte primario y la marca a la derecha.", render: () => <Live start={true}>{(value, setValue) => <ListSection><ListItem leading={<Avatar name="Andrés Gómez" />} title="Andrés Gómez" description="Corte clásico" selected={value} accessory="check" onPress={() => setValue(!value)} /></ListSection>}</Live> },
    },
  },
  "status-badge": {
    tipos: {
      active: { hug: true, render: () => <StatusBadge status="active" label="Activo" /> },
      completed: { hug: true, render: () => <StatusBadge status="completed" label="Cobrada" /> },
      pending: { hug: true, render: () => <StatusBadge status="pending" label="Sin confirmar" /> },
      warning: { hug: true, render: () => <StatusBadge status="warning" label="Llega tarde" /> },
      error: { hug: true, render: () => <StatusBadge status="error" label="No vino" /> },
      info: { hug: true, render: () => <StatusBadge status="info" label="Primera visita" /> },
      inactive: { hug: true, render: () => <StatusBadge status="inactive" label="Archivado" /> },
    },
    casos: {
      "import-pending": { hug: true, label: "Pendiente", render: () => <StatusBadge status="pending" label="Pendiente" /> },
      "import-success": { hug: true, label: "Completado", render: () => <StatusBadge status="completed" label="Completado" /> },
      "import-failed": { hug: true, label: "Con error", render: () => <StatusBadge status="error" label="Con error" /> },
      "import-info": { hug: true, label: "Información", render: () => <StatusBadge status="info" label="Información" /> },
      row: {
        note: "A la derecha de la fila, en `badge`. Uno solo por fila.",
        render: () => (
          <ListSection>
            <ListItem title="Santiago Pérez" description="10:30 a. m." badge={<StatusBadge status="pending" label="Sin confirmar" />} />
          </ListSection>
        ),
      },
      title: {
        render: () => (
          <View className="flex-row flex-wrap items-center gap-2">
            <Heading level={3}>Corte clásico</Heading>
            <StatusBadge status="active" label="En la reserva" />
          </View>
        ),
      },
      default: { hug: true, render: () => <StatusBadge status="pending" /> },
    },
  },
  "table-shell": {
    tipos: {
      card: {
        label: "Sección",
        note: "En la app la tabla es una sección de filas con su título y su marco.",
        render: () => (
          <ListSection title="Citas de hoy · 5">
            <ListItem title="Santiago Pérez" description="10:00" badge={<StatusBadge status="completed" label="Cobrada" />} />
          </ListSection>
        ),
      },
      header: { skip: "En la app el marco siempre rodea las filas: ellas no traen borde propio." },
      footer: {
        note: "footer: el resumen, debajo del marco y en texto apagado.",
        render: () => (
          <ListSection title="Citas de hoy" footer="1 de 5 citas · $45.000">
            <ListItem title="Santiago Pérez" description="10:00" badge={<StatusBadge status="completed" label="Cobrada" />} />
          </ListSection>
        ),
      },
    },
    casos: {
      filterable: { note: "El campo va encima de la sección. Si nadie coincide, el vacío ofrece limpiar la búsqueda.", render: () => <SearchableTeam /> },
      "empty-default": { skip: "En la app la sección no trae un vacío propio: se le pone un EmptyState con lo que falta." },
      sticky: { skip: "En la app no hay columnas ni encabezado que dejar fijo." },
    },
    estados: {
      data: {
        render: () => (
          <ListSection title="Citas de hoy">
            <ListItem title="Santiago Pérez" description="10:00 · Corte y barba · Mateo" meta="$45.000" badge={<StatusBadge status="completed" label="Cobrada" />} />
            <ListItem title="Mateo Rojas" description="10:45 · Fade · Camilo" meta="$35.000" badge={<StatusBadge status="active" label="En la silla" />} />
            <ListItem title="Andrés Gómez" description="11:30 · Corte clásico · Daniela" meta="$30.000" badge={<StatusBadge status="pending" label="Sin confirmar" />} />
          </ListSection>
        ),
      },
      loading: {
        note: "Filas de skeleton dentro del marco, con el alto de las de verdad.",
        render: () => (
          <ListSection title="Citas de hoy">
            <LoadingRegion className="px-4">
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </LoadingRegion>
          </ListSection>
        ),
      },
      empty: {
        note: "Un EmptyState dentro del marco: qué falta y qué hacer.",
        render: () => (
          <ListSection title="Citas de hoy">
            <EmptyState icon="calendar" title="No hay citas hoy" description="Comparte el enlace de reserva para llenar la agenda." action={<Button variant="outline" size="sm" onPress={say("Abre la cita nueva")}>Crear cita</Button>} />
          </ListSection>
        ),
      },
    },
  },
  "table-header-controls": {
    tipos: {
      sort: {
        note: "Sin columnas, el orden se elige en una lista de opciones con nombre.",
        render: () => (
          <Field label="Ordenar por">
            <RadioGroup aria-label="Ordenar por" options={SORT_OPTIONS} defaultValue="early" />
          </Field>
        ),
      },
      filter: {
        label: "Filtrar",
        note: "Un solo botón «Filtros» para todos los criterios. Al tocarlo se abre la hoja.",
        hug: true,
        render: () => (
          <Live start="all">
            {(value, setValue) => (
              <FilterSheet count={value === "all" ? 0 : 1} noun="cita" onClear={() => setValue("all")}>
                <Field label="Barbero">
                  <RadioGroup aria-label="Barbero" options={BARBER_OPTIONS} value={value} onValueChange={setValue} />
                </Field>
              </FilterSheet>
            )}
          </Live>
        ),
      },
      selection: { note: "Al tocar «Seleccionar», cada fila enseña su casilla y se toca entera. Arriba se lee cuántas van.", render: () => <SelectingClients /> },
    },
    casos: {
      selection: { note: "La lista carga al bajar, así que no hay «esta página»: «Todos» marca lo que ya está cargado.", render: () => <SelectingClients /> },
      "filter-sort": { note: "El filtro vive en la hoja y el botón dice cuántos hay puestos. El orden es otra elección, aparte.", render: () => <SortAndFilter /> },
      "filter-only": { note: "Opciones de una sola elección, a la vista en la hoja. «Todas» quita el filtro.", render: () => <ConditionFilter /> },
    },
    estados: {
      unsorted: { skip: "En la app una lista siempre tiene un orden elegido." },
      sorted: {
        note: "La opción elegida dice el campo y la dirección.",
        render: () => (
          <Field label="Ordenar por">
            <RadioGroup aria-label="Ordenar por" options={SORT_OPTIONS} defaultValue="late" />
          </Field>
        ),
      },
      filtered: {
        note: "El botón cuenta los filtros puestos y cada uno sale debajo, para quitarlo de un toque.",
        render: () => (
          <FilteredClients />
        ),
      },
      partial: {
        note: "Cada fila marcada se tiñe. En la cabecera de la lista se lee cuántas van.",
        render: () => (
          <Live<readonly string[]> start={["Santiago Pérez"]}>
            {(value, setValue) => (
              <ListSection>
                {["Santiago Pérez", "Mateo Rojas"].map((name) => (
                  <ListItem key={name} leading={<SelectMark kind="checkbox" checked={value.includes(name)} />} title={name} selected={value.includes(name)} onPress={() => setValue(toggled(value, name))} />
                ))}
              </ListSection>
            )}
          </Live>
        ),
      },
      all: {
        note: "Todas las filas teñidas. «Listo», en la cabecera, sale de la selección.",
        render: () => (
          <Live<readonly string[]> start={["Santiago Pérez", "Mateo Rojas"]}>
            {(value, setValue) => (
              <ListSection>
                {["Santiago Pérez", "Mateo Rojas"].map((name) => (
                  <ListItem key={name} leading={<SelectMark kind="checkbox" checked={value.includes(name)} />} title={name} selected={value.includes(name)} onPress={() => setValue(toggled(value, name))} />
                ))}
              </ListSection>
            )}
          </Live>
        ),
      },
    },
  },
  "row-actions-menu": {
    tipos: {
      menu: {
        note: "Un «⋯» al final de la fila. Abre el menú del sistema en iOS y una hoja en Android.",
        render: () => (
          <ListSection>
            <ListItem title="Santiago Pérez" description="10:00 · Corte y barba" actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Santiago Pérez" aria-label="Acciones de Santiago Pérez" />} />
          </ListSection>
        ),
      },
      single: {
        note: "También va en el «⋯»: así todas las filas se abren igual.",
        render: () => (
          <ListSection>
            <ListItem title="Mateo Rojas" description="10:45 · Fade" actions={<Menu items={[{ id: "charge", label: "Cobrar" }]} onSelect={sayAction} aria-label="Acciones de Mateo Rojas" />} />
          </ListSection>
        ),
      },
      "single-danger": { skip: "En la app el «⋯» no cambia de color: lo destructivo sale en rojo al abrirlo." },
    },
    casos: {
      basic: {
        note: "El «⋯» nombra la fila para el lector: «Acciones de Santiago Pérez». Tócalo para ver el menú.",
        render: () => (
          <ListSection>
            <ListItem title="Santiago Pérez" description="10:30 a. m. · Corte y barba" actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Santiago Pérez" aria-label="Acciones de Santiago Pérez" />} />
            <ListItem title="Mateo Rojas" description="11:15 a. m. · Corte" actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Mateo Rojas" aria-label="Acciones de Mateo Rojas" />} />
          </ListSection>
        ),
      },
      blocked: {
        note: "Con `disabled`, «Cobrar» no se puede elegir mientras el servicio no termine. La razón va en la fila.",
        render: () => (
          <ListSection>
            <ListItem title="Mateo Rojas" description="En silla · se cobra al terminar" actions={<Menu items={BLOCKED_ACTIONS} onSelect={sayAction} title="Mateo Rojas" aria-label="Acciones de Mateo Rojas" />} />
          </ListSection>
        ),
      },
      single: {
        note: "Con una sola, el «⋯» se mantiene: el botón no cambia de forma entre una fila y otra.",
        render: () => (
          <ListSection>
            <ListItem title="Cierre de caja de ayer" description="$640.000" actions={<Menu items={[{ id: "receipt", label: "Enviar el recibo" }]} onSelect={sayAction} aria-label="Acciones del cierre de caja" />} />
          </ListSection>
        ),
      },
    },
    estados: {
      rest: { note: "El «⋯» en reposo, con todo su menú detrás.", hug: true, render: () => <Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} aria-label="Acciones de Santiago Pérez" /> },
      blocked: { skip: "Cerrado, el «⋯» se ve igual: lo bloqueado se nota al abrirlo, en Casos." },
      "single-blocked": { skip: "En la app una acción sola también va dentro del «⋯», que se ve igual cerrado." },
    },
  },
  "row-context-menu": {
    tipos: {
      card: {
        label: "Sobre una fila",
        note: "Mantén pulsada la cita y salen sus acciones.",
        render: () => (
          <ContextMenu title="Santiago Pérez · 10:00" items={APPOINTMENT_ACTIONS} onSelect={sayAction}>
            <ListItem title="Santiago Pérez" description="Corte y barba · Mateo" meta="10:00" badge={<StatusBadge status="completed" label="Cobrada" />} separator={false} onPress={say("Abre la cita de Santiago")} />
          </ContextMenu>
        ),
      },
      blocked: { skip: "El menú solo se ve al mantener pulsada la fila; en Casos hay una con otras acciones." },
      none: {
        note: "Con la lista vacía no envuelve nada: mantener pulsada la fila no hace nada.",
        render: () => (
          <ContextMenu items={[]} onSelect={() => undefined}>
            <ListItem title="Julián Torres" description="Barba · Mateo" meta="12:15" badge={<StatusBadge status="error" label="No vino" />} separator={false} onPress={say("Abre la cita de Julián")} />
          </ContextMenu>
        ),
      },
    },
    casos: {
      basic: {
        label: "Mantener pulsada una fila",
        note: "Es un atajo: las mismas acciones están en el «⋯», a la vista.",
        render: () => (
          <ContextMenu title="Santiago Pérez" items={APPOINTMENT_ACTIONS} onSelect={sayAction}>
            <ListItem
              title="Santiago Pérez"
              description="10:30 a. m. · Corte y barba"
              separator={false}
              onPress={() => toast("Abre la cita de Santiago")}
              actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Santiago Pérez" aria-label="Acciones de Santiago Pérez" />}
            />
          </ContextMenu>
        ),
      },
      "by-row": {
        note: "La primera ya se cobró: su menú ofrece el recibo y no «Cobrar».",
        render: () => (
          <ListSection>
            <ContextMenu title="Santiago Pérez" items={CHARGED_ACTIONS} onSelect={sayAction}>
              <ListItem title="Santiago Pérez" description="9:00 a. m." badge={<StatusBadge status="completed" label="Cobrada" />} onPress={() => toast("Abre la cita de Santiago")} />
            </ContextMenu>
            <ContextMenu title="Mateo Rojas" items={APPOINTMENT_ACTIONS} onSelect={sayAction}>
              <ListItem title="Mateo Rojas" description="10:00 a. m." separator={false} onPress={() => toast("Abre la cita de Mateo")} />
            </ContextMenu>
          </ListSection>
        ),
      },
    },
  },
  timeline: {
    tipos: {
      left: {
        render: () => (
          <Timeline>
            <TimelineItem tone="primary" icon="calendarAdd" title="Reservó en línea" time="9:12 a. m." />
            <TimelineItem icon="notification" title="Recordatorio por SMS" time="2:30 p. m." />
            <TimelineItem tone="positive" icon="check" title="Llegó a tiempo" time="4:27 p. m." />
          </Timeline>
        ),
      },
      alternate: { skip: "En el teléfono no hay ancho para los dos lados: la línea va siempre a la izquierda." },
      dots: {
        render: () => (
          <Timeline>
            <TimelineItem tone="primary" title="Cita creada" time="9:12" />
            <TimelineItem tone="negative" title="Cancelada por el cliente" time="11:40" description="Avisó con 5 horas" />
          </Timeline>
        ),
      },
    },
    casos: {
      candidate: {
        label: "Historial de una cita",
        note: "Los tonos señalan el hito. Dentro cabe cualquier cosa: aquí, lo que escribió el cliente.",
        render: () => (
          <Timeline>
            <TimelineItem icon="userAdd" tone="primary" title="Primera reserva" time="12 dic, 9:14 a. m." description="Llegó desde Instagram." />
            <TimelineItem icon="smsCode" title="Recordatorio enviado" time="13 dic, 10:02 a. m." />
            <TimelineItem icon="calendar" tone="positive" title="Vino a su cita" time="14 dic, 3:30 p. m.">
              <Text variant="muted">«Muy buen corte. Vuelvo en un mes.»</Text>
            </TimelineItem>
            <TimelineItem icon="clock" tone="warning" title="Falta agendar la próxima" time="Antes del 14 ene" />
          </Timeline>
        ),
      },
      tones: {
        note: "Sin icono, el punto toma el color del tono. Reserva `negative` para lo que falló o se perdió.",
        render: () => (
          <Timeline>
            <TimelineItem title="Nota agregada" />
            <TimelineItem tone="primary" title="Cita creada" />
            <TimelineItem tone="positive" title="Cita confirmada" />
            <TimelineItem tone="warning" title="Llega 12 min tarde" />
            <TimelineItem tone="negative" icon="error" title="No vino" />
          </Timeline>
        ),
      },
      alternate: { skip: "En el teléfono no hay ancho para los dos lados: la línea va siempre a la izquierda." },
      "with-body": {
        note: "Lo que va dentro sale bajo la descripción: etiquetas, una foto o el resumen del cambio.",
        render: () => (
          <Timeline>
            <TimelineItem icon="edit" title="Cambió los servicios" time="Hace 2 h" description="Se agregaron 2 a la cita.">
              <View className="flex-row flex-wrap gap-1.5">
                <Badge variant="secondary">Arreglo de barba</Badge>
                <Badge variant="secondary">Perfilado de cejas</Badge>
              </View>
            </TimelineItem>
          </Timeline>
        ),
      },
    },
    estados: {
      primary: { render: () => <Timeline><TimelineItem tone="primary" icon="calendarAdd" title="Reservó en línea" time="9:12 a. m." /></Timeline> },
      positive: { render: () => <Timeline><TimelineItem tone="positive" icon="check" title="Pagó $45.000" time="5:10 p. m." /></Timeline> },
      warning: { render: () => <Timeline><TimelineItem tone="warning" icon="clock" title="Cambió la hora" time="8:40 a. m." /></Timeline> },
      negative: { render: () => <Timeline><TimelineItem tone="negative" icon="close" title="No vino" time="10:45 a. m." /></Timeline> },
    },
  },
  sortable: {
    tipos: {
      handle: {
        note: "Con `editing` salen las asas: se arrastra desde ellas y el resto de la fila queda libre.",
        render: () => <SortableSteps />,
      },
      row: { skip: "En la app se arrastra solo desde el asa: mantener pulsada la fila abre su menú." },
      horizontal: { skip: "En la app el orden se cambia siempre en vertical." },
    },
    casos: {
      "training-plan": { label: "Orden de los servicios", note: "Arrastra desde el asa. Con el lector, cada fila ofrece «Subir» y «Bajar».", render: () => <SortableServices /> },
      "no-handle": { skip: "En la app se arrastra solo desde el asa: mantener pulsada la fila abre su menú." },
      horizontal: { skip: "En la app el orden se cambia siempre en vertical." },
      compound: { skip: "En la app las filas salen siempre de `renderItem` y miden lo mismo." },
    },
    estados: {
      rest: {
        label: "Editando",
        note: "Las asas a la vista: lista para mover.",
        render: () => (
          <View className="overflow-hidden rounded-2xl border border-border/60">
            <Live<readonly string[]> start={TEAM_NAMES}>{(value, setValue) => <Sortable items={value} getId={(name) => name} getLabel={(name) => name} editing onReorder={setValue} renderItem={(name) => <ListItem title={name} />} />}</Live>
          </View>
        ),
      },
      disabled: {
        label: "Sin editar",
        note: "editing en falso: el orden se ve, pero no se cambia.",
        render: () => (
          <View className="overflow-hidden rounded-2xl border border-border/60">
            <Sortable items={TEAM_NAMES} getId={(name) => name} getLabel={(name) => name} editing={false} onReorder={() => undefined} renderItem={(name) => <ListItem title={name} />} />
          </View>
        ),
      },
    },
  },
  "progress-ring": {
    tipos: {
      primary: { hug: true, render: () => <ProgressRing value={7} max={10} label="7 de 10 visitas"><Text size="xs" weight="semibold" tabular>7</Text></ProgressRing> },
      pending: { hug: true, render: () => <ProgressRing value={7} max={10} pending={1} label="7 de 10 visitas y una por sumar"><Text size="xs" weight="semibold" tabular>7</Text></ProgressRing> },
      success: { hug: true, render: () => <ProgressRing color="success" value={10} max={10} label="10 de 10 visitas"><ThemaIcon name="check" size="sm" tone="positive" /></ProgressRing> },
      warning: { hug: true, render: () => <ProgressRing color="warning" value={2} max={5} label="2 de 5 sesiones"><Text size="xs" weight="semibold" tabular>2</Text></ProgressRing> },
      destructive: { hug: true, render: () => <ProgressRing color="destructive" value={1} max={5} label="Queda 1 de 5 sesiones"><Text size="xs" weight="semibold" tabular>1</Text></ProgressRing> },
    },
    casos: {
      membership: {
        hug: true,
        render: () => (
          <ProgressRing value={6} pending={1} max={10} label="7 de 10 visitas">
            <Text size="xs" weight="semibold" tabular>7/10</Text>
          </ProgressRing>
        ),
      },
      earned: {
        hug: true,
        render: () => (
          <ProgressRing value={10} max={10} label="Cortesía lista">
            <ThemaIcon name="award" size="sm" tone="primary" />
          </ProgressRing>
        ),
      },
    },
    estados: {
      zero: { hug: true, render: () => <ProgressRing value={0} max={10} label="0 de 10 visitas" /> },
      half: { hug: true, render: () => <ProgressRing value={5} max={10} label="5 de 10 visitas" /> },
      adding: { hug: true, render: () => <ProgressRing value={5} max={10} pending={1} label="5 de 10 visitas y una por sumar" /> },
      full: { hug: true, render: () => <ProgressRing value={10} max={10} label="10 de 10 visitas" /> },
    },
  },
  "ticket-card": {
    tipos: {
      brand: {
        render: () => (
          <TicketCard stub={<TicketStub />} aria-label="Parte 1 de 3 de tu visita">
            <Text weight="semibold">Corte clásico con Mateo</Text>
            <Text variant="caption">Jueves 19 · 4:30 p. m. · 30 min</Text>
          </TicketCard>
        ),
      },
      neutral: {
        render: () => (
          <TicketCard tone="neutral" stub={<TicketStub part={2} />} aria-label="Parte 2 de 3 de tu visita">
            <Text weight="semibold">Perfilado de barba con Mateo</Text>
            <Text variant="caption">Jueves 19 · 5:00 p. m. · 20 min</Text>
          </TicketCard>
        ),
      },
      icon: {
        render: () => (
          <TicketCard stub={<ThemaIcon name="ticket" tone="inverse" />} aria-label="Paquete de 5 cortes">
            <Text weight="semibold">Paquete de 5 cortes</Text>
            <Text variant="caption">Quedan 3 · vence el 30 de enero</Text>
          </TicketCard>
        ),
      },
    },
    casos: {
      neutral: {
        note: "Con `tone=\"neutral\"` el talón es gris suave: para cuando el color de la marca ya está en otra parte de la pantalla.",
        render: () => (
          <TicketCard tone="neutral" stub={<TicketStub total={2} />} aria-label="Parte 1 de 2 de tu visita">
            <Text weight="semibold">Corte clásico</Text>
            <Text variant="caption">Luego: corte de niño</Text>
            <Button variant="outline" size="sm" onPress={say("Junta las dos partes en una visita")}>Juntar todo</Button>
          </TicketCard>
        ),
      },
    },
  },
  "journey-loop": {
    tipos: {
      leak: {
        note: "weakTransition y highlight señalan dónde se pierde más. En el teléfono, el camino baja en dos listas.",
        render: () => <JourneyLoop path={LEAKY_PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} outLabel="Se alejan desde cualquier etapa" backLabel="Vuelven al camino" aria-label="El camino del cliente" />,
      },
      plain: { render: () => <JourneyLoop path={PATH} transitions={TRANSITIONS} loop={LOOP} outLabel="Se alejan desde cualquier etapa" backLabel="Vuelven al camino" aria-label="El camino del cliente" /> },
      short: {
        render: () => (
          <JourneyLoop
            path={[{ id: "new", label: "Nuevo", value: "120", caption: "Llegaron" }, { id: "repeat", label: "Recurrente", value: "41" }]}
            transitions={["Pasa el 34 %"]}
            loop={[{ id: "atRisk", label: "Se alejan", value: "14", tone: "warning" }, { id: "wonBack", label: "Recuperados", value: "5", tone: "brand" }]}
            outLabel="Se alejan desde cualquier etapa"
            backLabel="Vuelven al camino"
            aria-label="De nuevo a recurrente"
          />
        ),
      },
    },
    casos: {
      exits: { skip: "En la app el camino todavía no lleva las salidas de cada etapa (`exit`)." },
      "two-steps": {
        note: "Dos etapas de ida y dos de vuelta, con lo que pasa de una a otra escrito entre las dos.",
        render: () => (
          <JourneyLoop
            path={[{ id: "first", label: "Primera visita", value: "80" }, { id: "second", label: "Segunda", value: "52" }]}
            transitions={["Pasa el 65 %"]}
            loop={[{ id: "late", label: "Tarde", value: "12", tone: "warning" }, { id: "back", label: "Volvieron", value: "7", tone: "brand" }]}
            outLabel="Pasan su ventana"
            backLabel="Vuelven"
            aria-label="De la primera a la segunda visita"
          />
        ),
      },
    },
    estados: {
      leak: { render: () => <JourneyLoop path={LEAKY_PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} outLabel="Se alejan" backLabel="Vuelven" aria-label="El camino del cliente, con su fuga" /> },
      calm: { render: () => <JourneyLoop path={PATH} transitions={TRANSITIONS} loop={LOOP} outLabel="Se alejan" backLabel="Vuelven" aria-label="El camino del cliente" /> },
    },
  },
  "resource-day-grid": {
    tipos: {
      team: { full: true, note: "Con `presets`, «Trabajando» pone a todos lado a lado y se recorren deslizando. Una cara deja solo a esa persona.", render: () => <TeamSideBySide /> },
      week: { full: true, note: "Con `sideBySide` y resource.date, cada columna es un día de la misma persona.", render: () => <WeekOfOne /> },
      proposal: { full: true, render: () => <DayWithProposal /> },
      compact: { skip: "En la app cada franja mide 56 puntos: más baja no se acierta con el dedo." },
    },
    casos: {
      basic: {
        full: true,
        note: "Fuera de la jornada la columna se raya. El almuerzo va tachado. Sebastián no trabaja y su página lo dice.",
        render: () => (
          <ResourceDayGrid
            date={TODAY}
            now={TODAY}
            resources={BARBERS}
            events={DAY_EVENTS}
            startHour={8}
            endHour={20}
            onSlotPress={() => toast("Abre la cita nueva")}
            onEventPress={(event) => toast(`Abre la cita de ${event.title}`)}
          />
        ),
      },
      phone: { full: true, label: "Pasar de día", note: "Con `onDayStep`, deslizar la agenda pasa de día. La persona se elige en las caras de arriba.", render: () => <DayByDay /> },
      week: { full: true, note: "Un día por columna, y se recorren deslizando de lado. Abre en hoy.", render: () => <WeekOfOne /> },
      drag: { full: true, label: "Mover con el dedo", note: "Mantén pulsada una cita y muévela: cambia de hora de 15 en 15 minutos. Suéltala sin mover y salen sus acciones.", render: () => <MovableDay /> },
      nobody: { full: true, note: "Quien no trabaja ese día tiene la columna rayada entera y el aviso junto a su nombre.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[SEBASTIAN]} events={[]} startHour={8} endHour={20} onSlotPress={openSlot} onEventPress={openEvent} /> },
      grouped: { full: true, note: "Las citas de un mismo agendamiento llevan el enlace con «1/3» y un borde discontinuo del color de su grupo.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} events={LINKED_EVENTS} startHour={8} endHour={20} onSlotPress={openSlot} onEventPress={openEvent} /> },
      segments: { full: true, note: "Es una sola cita en un solo hueco: los servicios se leen en una línea y el total va abajo.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} events={MULTI_SERVICE_EVENTS} startHour={8} endHour={20} onSlotPress={openSlot} onEventPress={openEvent} /> },
      proposals: {
        full: true,
        note: "La propuesta va translúcida y punteada, con su porqué; tocarla la acepta. El aviso del barbero sale junto a su nombre.",
        render: () => (
          <ResourceDayGrid
            date={TODAY}
            now={TODAY}
            resources={[CAMILO_WITH_GAP, MATEO]}
            events={PROPOSAL_EVENTS}
            startHour={8}
            endHour={20}
            onEventPress={(event) => toast(event.ghost ? "Aceptaste la propuesta" : `Abre la cita de ${event.title}`)}
          />
        ),
      },
      validate: { full: true, label: "Validar al mover", note: "Con `validateDrop`, si el destino no sirve la cita se pone roja y dice por qué. Al soltarla, vuelve a su sitio.", render: () => <ValidatedDay /> },
    },
    estados: {
      day: { full: true, render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[MATEO]} events={DAY_EVENTS} startHour={8} endHour={20} onSlotPress={openSlot} onEventPress={openEvent} /> },
      alert: { full: true, note: "resource.alert: un punto en su cara y el texto junto al nombre.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[CAMILO_WITH_GAP, MATEO]} events={[]} startHour={8} endHour={20} onSlotPress={openSlot} onEventPress={openEvent} /> },
      nobody: { full: true, render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[SEBASTIAN]} events={[]} startHour={8} endHour={20} onSlotPress={openSlot} onEventPress={openEvent} /> },
    },
  },
  "month-occupancy-grid": {
    tipos: {
      normal: { render: () => <SelectableMonth days={NORMAL_MONTH} /> },
      full: { render: () => <SelectableMonth days={FULL_MONTH} /> },
      markers: {
        note: "marker: un punto en el día; su texto, como «Día pesado», sale al elegirlo.",
        render: () => <SelectableMonth days={HEAVY_DAY_MONTH} />,
      },
      calm: { render: () => <SelectableMonth days={CALM_MONTH} start={null} /> },
    },
    casos: {
      basic: { label: "Septiembre de un barbero", note: "Descansa los domingos y estuvo de vacaciones del 7 al 12: esos días van sin porcentaje. Toca un día para ver su detalle.", render: () => <SelectableMonth days={VACATION_WEEK_MONTH} /> },
      figure: { note: "figure: la cifra del filtro en lugar del porcentaje. Los días sin ninguna cita van atenuados.", render: () => <SelectableMonth days={FILTERED_MONTH} /> },
    },
    estados: {
      selected: { note: "Debajo sale el día elegido, con su ocupación y sus citas.", render: () => <SelectableMonth days={NORMAL_MONTH} /> },
      none: { render: () => <SelectableMonth days={NORMAL_MONTH} start={null} /> },
      off: { render: () => <SelectableMonth days={OFF_MONTH} /> },
    },
  },
  "time-slot-picker": {
    tipos: {
      desk: { render: () => <Live<Date | null> start={at(11)}>{(value, setValue) => <TimeSlotPicker startDate={TODAY} value={value} onValueChange={setValue} startHour={9} endHour={14} isSlotDisabled={isBusy} />}</Live> },
      client: { note: "hideUnavailable: solo lo libre. En la app el tamaño ya es el del dedo.", render: () => <Live<Date | null> start={null}>{(value, setValue) => <TimeSlotPicker startDate={TODAY} value={value} onValueChange={setValue} startHour={9} endHour={14} isSlotDisabled={isBusy} hideUnavailable />}</Live> },
      step: { render: () => <Live<Date | null> start={null}>{(value, setValue) => <TimeSlotPicker startDate={TODAY} value={value} onValueChange={setValue} startHour={9} endHour={12} slotMinutes={15} isSlotDisabled={isBusy} />}</Live> },
    },
    casos: {
      basic: { note: "La tira de días se desliza con el dedo. Las horas van de media en media y se agrupan en mañana, tarde y noche.", render: () => <PickDayAndTime /> },
      availability: { render: () => <PickAvailable /> },
      client: { note: "Solo las horas libres, con los domingos apagados. La pantalla lleva el día para pedir sus horas al servidor.", render: () => <PickAsClient /> },
    },
    estados: {
      empty: { render: () => <Live<Date | null> start={null}>{(value, setValue) => <TimeSlotPicker startDate={TODAY} value={value} onValueChange={setValue} startHour={9} endHour={17} />}</Live> },
      picked: { render: () => <Live start={at(11)}>{(value, setValue) => <TimeSlotPicker startDate={TODAY} value={value} onValueChange={setValue} startHour={9} endHour={17} />}</Live> },
      loading: { render: () => <TimeSlotPicker startDate={TODAY} value={null} onValueChange={() => undefined} loading /> },
      emptyDay: {
        render: () => (
          <Live<Date | null> start={null}>{(value, setValue) => <TimeSlotPicker
            startDate={TODAY}
            value={value}
            onValueChange={setValue}
            hideUnavailable
            isSlotDisabled={() => true}
            emptyDay={
              <View className="gap-3">
                <Text tone="muted">Este día ya no tiene horas libres.</Text>
                <Button variant="outline" onPress={say("Pasa al día siguiente")}>Ver el siguiente día</Button>
              </View>
            }
          />}</Live>
        ),
      },
    },
  },
  "day-strip": {
    tipos: {
      default: { render: () => <Live start={TODAY}>{(value, setValue) => <DayStrip first={TODAY} count={14} value={value} onValueChange={setValue} />}</Live> },
      marked: { render: () => <Live start={WEEK[6]}>{(value, setValue) => <DayStrip first={TODAY} count={14} value={value} onValueChange={setValue} marked={IN_CART} />}</Live> },
      lg: { skip: "En la app hay un solo tamaño, y ya es el del dedo." },
    },
    casos: {
      marked: { note: "`marked` lleva las fechas que ya tienen una cita en el carrito: un punto bajo el número, que también se lee en voz alta.", render: () => <MarkedDays /> },
      "with-slots": { render: () => <DayWithSlots /> },
    },
    estados: {
      first: { render: () => <Live start={TODAY}>{(value, setValue) => <DayStrip first={TODAY} count={14} value={value} onValueChange={setValue} />}</Live> },
      other: { render: () => <Live start={new Date(2026, 8, 29)}>{(value, setValue) => <DayStrip first={TODAY} count={14} value={value} onValueChange={setValue} />}</Live> },
      marked: { render: () => <Live start={WEEK[6]}>{(value, setValue) => <DayStrip first={TODAY} count={14} value={value} onValueChange={setValue} marked={IN_CART} />}</Live> },
    },
  },
  "time-slot-groups": {
    tipos: {
      plain: { render: () => <PickTime start="09:30" /> },
      faces: { render: () => <PickTimeWithBarbers start="09:30" /> },
      lg: { skip: "En la app hay un solo tamaño, y ya es el del dedo." },
    },
    casos: {
      plain: { render: () => <PickTime /> },
      touch: { label: "Con quién atiende", note: "`trailing` enseña qué barbero tiene libre esa hora; la de las 10:00 está ocupada.", render: () => <PickTimeWithBarbers /> },
    },
    estados: {
      none: { render: () => <PickMorning /> },
      picked: {
        render: () => (
          <Live<string | null> start="09:30">
            {(value, setValue) => (
              <TimeSlotGroups
                onPick={setValue}
                groups={[{ id: "morning", label: "Mañana", options: [{ time: "09:00", label: "9:00 a. m.", selected: value === "09:00" }, { time: "09:30", label: "9:30 a. m.", selected: value === "09:30" }] }]}
              />
            )}
          </Live>
        ),
      },
      taken: {
        render: () => (
          <Live start={false}>
            {(value, setValue) => (
              <TimeSlotGroups
                onPick={() => setValue(!value)}
                groups={[
                  {
                    id: "morning",
                    label: "Mañana",
                    options: [
                      { time: "09:00", label: "9:00 a. m.", disabled: true, reason: "Ya está ocupada" },
                      { time: "09:30", label: "9:30 a. m.", disabled: true, reason: "Ya está ocupada" },
                      { time: "10:30", label: "10:30 a. m.", selected: value },
                    ],
                  },
                ]}
              />
            )}
          </Live>
        ),
      },
    },
  },
  "shift-week-compact": {
    tipos: {
      hours: { note: "Arriba se elige el día; debajo, cuántas horas trabaja cada persona.", render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} cellValue={hoursText} onSelect={openShift} /> },
      start: { render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} cellValue={startText} onSelect={openShift} /> },
      note: {
        note: "El día marcado lleva un punto y, al elegirlo, un aviso con su nombre.",
        render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={WEEK[3]} dayNote={(date) => (isSameDay(date, WEEK[3]) ? { name: "Cierre por inventario", closed: true } : undefined)} onSelect={openShift} />,
      },
    },
    casos: {
      one: { note: "En la ficha de un barbero: su semana, día por día.", render: () => <ShiftWeekCompact days={WEEK} rows={[MATEO_SHIFTS]} today={TODAY} onSelect={openShift} /> },
      locked: { note: "Un barbero abre el suyo y ve los demás, que van sin flecha.", render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} isDisabled={(row) => row.id !== "mateo"} onSelect={openShift} /> },
    },
    estados: {
      normal: { render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} onSelect={openShift} /> },
      override: { note: "El jueves de Daniela dice «Cambiado solo este día» bajo sus horas.", render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={WEEK[3]} onSelect={openShift} /> },
      off: { note: "Todos en «No trabaja»: se tocan para empezar.", render: () => <ShiftWeekCompact days={WEEK} rows={NO_SHIFTS} today={TODAY} onSelect={openShift} /> },
    },
  },
});
