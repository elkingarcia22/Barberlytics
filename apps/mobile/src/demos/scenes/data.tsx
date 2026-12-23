import { addDays, isSameDay } from "date-fns";
import * as React from "react";
import { View } from "react-native";

import { shiftPeriod, toIsoDate } from "@/components/date/periodRange";
import type { ScheduleEvent, ScheduleResource } from "@/components/scheduling/scheduleTypes";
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

import { defineScenes } from "./types";

/** Un miércoles fijo: las muestras no cambian cada día. */
const TODAY = new Date(2026, 11, 16, 10, 20);
const DECEMBER = new Date(2026, 11, 1);
const WEEK = [14, 15, 16, 17, 18, 19, 20].map((day) => new Date(2026, 11, day));
const at = (hour: number, minute = 0, day: Date = TODAY) => atMinutes(day, hour * 60 + minute);
const isSunday = (day: Date) => day.getDay() === 0;

/* ——— Listas y menús ——— */

const SERVICES = [
  { id: "corte", name: "Corte clásico", detail: "30 min", price: "US$ 35", icon: "scissors" },
  { id: "barba", name: "Arreglo de barba", detail: "20 min", price: "US$ 20", icon: "mustache" },
  { id: "combo", name: "Corte y barba", detail: "50 min", price: "US$ 50", icon: "grooming" },
] as const;

const APPOINTMENT_ACTIONS: readonly MenuItem[] = [
  { id: "open", label: "Ver la cita" },
  { id: "charge", label: "Cobrar" },
  { id: "cancel", label: "Cancelar la cita", destructive: true },
];
const CHARGED_ACTIONS: readonly MenuItem[] = [{ id: "open", label: "Ver la cita" }, { id: "receipt", label: "Enviar el recibo" }];
/** «Cobrar» está apagada: el servicio no ha terminado. */
const BLOCKED_ACTIONS: readonly MenuItem[] = [
  { id: "open", label: "Ver la cita" },
  { id: "charge", label: "Cobrar", disabled: true },
  { id: "cancel", label: "Cancelar la cita", destructive: true },
];
const sayAction = (id: string) => void toast(`Elegiste «${id === "charge" ? "Cobrar" : id === "cancel" ? "Cancelar la cita" : id === "receipt" ? "Enviar el recibo" : "Ver la cita"}»`);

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

const CLIENTS = ["Carlos Pérez", "Mateo Vargas", "Andrés Gómez"];

function SelectingClients() {
  const [picked, setPicked] = React.useState<readonly string[]>(["Carlos Pérez"]);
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
  { value: "recent", label: "Última visita, la más reciente" },
  { value: "oldest", label: "Última visita, la más antigua" },
  { value: "name", label: "Nombre, de la A a la Z" },
];
const BARBER_OPTIONS = [
  { value: "all", label: "Todos" },
  { value: "emilio", label: "Emilio Rojas" },
  { value: "andres", label: "Andrés Beltrán" },
];
const CONDITION_OPTIONS = [
  { value: "all", label: "Todas" },
  { value: "onRhythm", label: "Al día" },
  { value: "late", label: "Toca volver" },
  { value: "lost", label: "En riesgo" },
];

function SortAndFilter() {
  const [barber, setBarber] = React.useState("emilio");
  const [sort, setSort] = React.useState("recent");
  const clear = () => setBarber("all");
  return (
    <View className="gap-3">
      <FilterSheet count={barber === "all" ? 0 : 1} noun="cliente" onClear={clear}>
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

function ConditionFilter() {
  const [condition, setCondition] = React.useState("late");
  return (
    <Field label="Condición">
      <RadioGroup aria-label="Condición" options={CONDITION_OPTIONS} value={condition} onValueChange={setCondition} />
    </Field>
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

function TicketStub() {
  return (
    <>
      <Text size="xs" weight="semibold">Parte</Text>
      <Text size="xl" weight="semibold" tabular>1</Text>
      <Text size="xs">de 2</Text>
    </>
  );
}

/* ——— Agenda del día ——— */

const HOURS = [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }];
const EMILIO: ScheduleResource = { id: "emilio", name: "Emilio Rojas", subtitle: "9:00 a. m. a 7:00 p. m.", workingHours: HOURS };
const ANDRES: ScheduleResource = { id: "andres", name: "Andrés Beltrán", subtitle: "9:00 a. m. a 7:00 p. m.", workingHours: HOURS };
const TOMAS: ScheduleResource = { id: "tomas", name: "Tomás Peña", workingHours: [] };
const NICOLAS: ScheduleResource = { id: "nicolas", name: "Nicolás Duarte", workingHours: HOURS, alert: { label: "Hueco 12:00 · 2 en espera", tone: "warning" } };
const BARBERS = [EMILIO, ANDRES, TOMAS];

const DAY_EVENTS: readonly ScheduleEvent[] = [
  { id: "1", resourceId: "emilio", start: at(9), end: at(9, 45), title: "Carlos Pérez", subtitle: "Corte y barba", tone: "positive", fill: "tone", status: { label: "Cobrada", tone: "positive" }, locked: true },
  { id: "2", resourceId: "emilio", start: at(10), end: at(11), title: "Mateo Vargas", subtitle: "Corte clásico", tone: "info", fill: "tone", status: { label: "En silla", tone: "info" }, meta: "US$ 35", badge: { label: "VIP" } },
  { id: "3", resourceId: "emilio", start: at(11, 30), end: at(12, 30), title: "Samuel Ruiz", subtitle: "Arreglo de barba", color: 3, fill: "category" },
  { id: "4", resourceId: "emilio", start: at(13), end: at(14), title: "Almuerzo", kind: "block", locked: true },
  { id: "5", resourceId: "andres", start: at(10, 30), end: at(11, 30), title: "Felipe Cano", subtitle: "Corte y barba", color: 1, fill: "category" },
];
const PROPOSAL_EVENTS: readonly ScheduleEvent[] = [
  { id: "1", resourceId: "nicolas", start: at(10), end: at(11), title: "Mateo Vargas", subtitle: "Corte clásico", flexible: true, status: { label: "Ya ingresó", tone: "info" }, markers: [{ id: "online", icon: "online", label: "Reservó en línea" }] },
  { id: "2", resourceId: "nicolas", start: at(12), end: at(13), title: "Hueco para Julián Mora", note: "Sin dejar hueco entre citas", tone: "primary", ghost: true, intent: "book" },
];
const LINKED_EVENTS: readonly ScheduleEvent[] = [
  { id: "g1", resourceId: "emilio", start: at(10), end: at(10, 45), title: "Andrés Ruiz", subtitle: "Corte clásico", group: { id: "ruiz", index: 1, size: 3, color: 1, highlight: true } },
  { id: "g2", resourceId: "emilio", start: at(11), end: at(11, 45), title: "Samuel Ruiz (hijo)", subtitle: "Corte de niño", group: { id: "ruiz", index: 2, size: 3, color: 1, highlight: true } },
  { id: "g3", resourceId: "andres", start: at(10), end: at(10, 45), title: "Tomás Ruiz", subtitle: "Barba", group: { id: "ruiz", index: 3, size: 3, color: 1, highlight: true } },
  { id: "g4", resourceId: "emilio", start: at(12), end: at(12, 45), title: "Pedro Gil", subtitle: "Corte", group: { id: "gil", index: 1, size: 2, color: 2, highlight: true } },
];
const MULTI_SERVICE_EVENTS: readonly ScheduleEvent[] = [
  {
    id: "s1",
    resourceId: "emilio",
    start: at(10),
    end: at(11),
    title: "Mateo Vargas",
    segments: [{ id: "corte", label: "Corte clásico", minutes: 30, color: 1 }, { id: "barba", label: "Barba", minutes: 30, color: 2 }],
    meta: "US$ 55",
  },
];
const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
/** Cada columna es un día de la misma persona. */
const WEEK_RESOURCES: readonly ScheduleResource[] = WEEKDAYS.map((name, index) => ({ id: toIsoDate(WEEK[index]), name, subtitle: `${WEEK[index].getDate()} de diciembre`, date: WEEK[index], workingHours: HOURS }));
const WEEK_EVENTS: readonly ScheduleEvent[] = [
  { id: "w1", resourceId: "2026-12-14", start: at(9, 0, WEEK[0]), end: at(10, 0, WEEK[0]), title: "Felipe Cano", subtitle: "Corte" },
  { id: "w2", resourceId: "2026-12-16", start: at(10), end: at(11), title: "Mateo Vargas", subtitle: "Corte clásico", tone: "info", fill: "tone" },
  { id: "w3", resourceId: "2026-12-16", start: at(11, 30), end: at(12, 30), title: "Samuel Ruiz", subtitle: "Barba" },
  { id: "w4", resourceId: "2026-12-17", start: at(10, 0, WEEK[3]), end: at(11, 0, WEEK[3]), title: "Julián Mora", subtitle: "Color" },
];

function WeekOfOne() {
  const [day, setDay] = React.useState("2026-12-16");
  return <ResourceDayGrid date={TODAY} now={TODAY} resources={WEEK_RESOURCES} resourceId={day} onResourceChange={setDay} events={WEEK_EVENTS} startHour={8} endHour={20} />;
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
        picker={{ selected: day, onSelect: setDay, ariaLabel: "Ir a una fecha" }}
      />
      <ResourceDayGrid date={day} now={TODAY} resources={BARBERS} events={isSameDay(day, TODAY) ? DAY_EVENTS : []} startHour={8} endHour={20} onDayStep={step} />
    </View>
  );
}

function MovableDay() {
  const [events, setEvents] = React.useState(DAY_EVENTS);
  return (
    <ResourceDayGrid
      date={TODAY}
      now={TODAY}
      resources={BARBERS}
      events={events}
      startHour={8}
      endHour={20}
      onEventMove={(event, drop) => {
        setEvents(events.map((item) => (item.id === event.id ? { ...item, ...drop } : item)));
        toast.success(`${event.title}: ${dropText(drop)}`);
      }}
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

/** Una ocupación por día de la semana, de domingo a sábado; `null`, no trabaja. */
const monthDays = (load: readonly (number | null)[], off: readonly number[] = [], marker?: { day: number; text: string }): readonly MonthOccupancyDay[] =>
  Array.from({ length: 31 }, (_, index) => addDays(DECEMBER, index)).map((date) => {
    const base = off.includes(date.getDate()) ? null : load[date.getDay()];
    const occupancy = base === null ? null : Math.min(1, base + (date.getDate() % 4) * 0.05);
    return { date, occupancy, count: occupancy === null ? 0 : Math.round(occupancy * 16), marker: marker?.day === date.getDate() ? marker.text : undefined };
  });
const NORMAL_MONTH = monthDays([null, 0.35, 0.42, 0.48, 0.55, 0.66, 0.84]);
const FULL_MONTH = monthDays([null, 0.8, 0.82, 0.85, 0.88, 0.95, 1]);
const CALM_MONTH = monthDays([null, 0.05, 0.1, 0.12, 0.15, 0.2, 0.3]);
const HEAVY_DAY_MONTH = monthDays([null, 0.35, 0.42, 0.48, 0.55, 0.66, 0.84], [], { day: 19, text: "Día pesado" });
const VACATION_WEEK_MONTH = monthDays([null, 0.35, 0.42, 0.48, 0.55, 0.66, 0.84], [7, 8, 9, 10, 11, 12]);
const OFF_MONTH = monthDays([null, null, null, null, null, null, null]);

function OneBarberMonth() {
  const [selected, setSelected] = React.useState<Date | null>(TODAY);
  return <MonthOccupancyGrid month={DECEMBER} days={VACATION_WEEK_MONTH} today={TODAY} selected={selected} onSelectDay={setSelected} />;
}

/* ——— Día y hora ——— */

const BUSY_HOURS = [10, 10.5, 13, 13.5, 15];
const isBusy = (date: Date) => BUSY_HOURS.includes(date.getHours() + date.getMinutes() / 60);

function PickDayAndTime() {
  const [value, setValue] = React.useState<Date | null>(null);
  return <TimeSlotPicker startDate={TODAY} value={value} onChange={setValue} startHour={8} endHour={20} />;
}

function PickAvailable() {
  const [value, setValue] = React.useState<Date | null>(null);
  return <TimeSlotPicker startDate={TODAY} value={value} onChange={setValue} startHour={9} endHour={19} isSlotDisabled={isBusy} />;
}

function PickAsClient() {
  const [value, setValue] = React.useState<Date | null>(null);
  const [day, setDay] = React.useState(TODAY);
  return (
    <TimeSlotPicker
      startDate={TODAY}
      value={value}
      onChange={setValue}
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

const IN_CART = new Set(["2026-12-17", "2026-12-19"]);

function MarkedDays() {
  const [day, setDay] = React.useState(TODAY);
  return <DayStrip first={TODAY} count={21} value={day} onChange={setDay} marked={IN_CART} />;
}

const MORNING = [
  { time: "09:00", label: "9:00 a. m." },
  { time: "09:30", label: "9:30 a. m." },
  { time: "10:30", label: "10:30 a. m." },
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
        onChange={(next) => {
          setDay(next);
          setTime(null);
        }}
      />
      <TimeSlotGroups groups={groupsWith(time)} onPick={setTime} />
    </View>
  );
}

function PickTime() {
  const [time, setTime] = React.useState<string | null>(null);
  return <TimeSlotGroups groups={groupsWith(time)} onPick={setTime} />;
}

function PickTimeWithBarbers() {
  const [time, setTime] = React.useState<string | null>(null);
  return (
    <TimeSlotGroups
      onPick={setTime}
      groups={[
        {
          id: "morning",
          label: "Mañana",
          options: [
            { time: "09:00", label: "9:00 a. m.", selected: time === "09:00", trailing: <Avatar size="sm" name="Emilio Rojas" /> },
            { time: "10:00", label: "10:00 a. m.", disabled: true, reason: "Ya está ocupada" },
            { time: "11:00", label: "11:00 a. m.", selected: time === "11:00", trailing: <Avatar size="sm" name="Andrés Beltrán" /> },
          ],
        },
      ]}
    />
  );
}

/* ——— Turnos ——— */

const shiftRow = (id: string, name: string, start: string, end: string, offDay: number): ShiftRow => ({ id, name, days: WEEK.map((date, index) => ({ date, range: index === offDay ? null : { start, end } })) });
const EMILIO_SHIFTS = shiftRow("emilio", "Emilio Rojas", "09:00", "18:00", 6);
const SHIFTS: readonly ShiftRow[] = [EMILIO_SHIFTS, shiftRow("andres", "Andrés Beltrán", "11:00", "20:00", 2), shiftRow("daniela", "Daniela Osorio", "10:00", "19:00", 6)];
const CHANGED_SHIFTS: readonly ShiftRow[] = [
  EMILIO_SHIFTS,
  {
    id: "daniela",
    name: "Daniela Osorio",
    days: WEEK.map((date, index) => ({ date, range: { start: "10:00", end: index === 3 ? "15:00" : "19:00" }, overridden: index === 3 })),
  },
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
            <ListItem leading={<Avatar name="Santiago Pérez" />} title="Santiago Pérez" description="Vino hace 12 días" />
            <ListItem leading={<Avatar name="Mateo Vargas" />} title="Mateo Vargas" description="Vino hace 20 días" />
          </ListSection>
        ),
      },
      clickable: {
        note: "onPress: la fila entera abre. La flecha dice que lleva a otra pantalla.",
        render: () => (
          <ListSection>
            <ListItem title="Corte clásico" description="30 min" meta="US$ 35" accessory="chevron" onPress={() => undefined} />
          </ListSection>
        ),
      },
      actions: {
        note: "actions va al lado de la parte que se toca, no encima.",
        render: () => (
          <ListSection>
            <ListItem title="Corte clásico" description="30 min" onPress={() => undefined} actions={<Menu items={[{ id: "edit", label: "Editar" }]} onSelect={() => undefined} accessibilityLabel="Acciones de Corte clásico" />} />
          </ListSection>
        ),
      },
      plain: { note: "Fuera de una sección no lleva borde: para paneles y hojas.", render: () => <ListItem title="Daniela Osorio" description="Barbera · sucursal Centro" separator={false} /> },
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
              actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Andrés Gómez" accessibilityLabel="Acciones de Andrés Gómez" />}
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
            <ListItem size="sm" title="Sus citas" meta="12" accessory="chevron" onPress={() => undefined} />
            <ListItem size="sm" title="Sus notas" meta="3" accessory="chevron" onPress={() => undefined} />
          </ListSection>
        ),
      },
      "inside-shell": {
        label: "En una sección con título",
        note: "La sección pone el título, el marco y el pie; las filas, solo su línea.",
        render: () => (
          <ListSection title="Metas" footer="Se actualizan cada noche.">
            <NavRow title="Meta de diciembre" description="Ventas · 3 barberos" meta="68 %" onPress={() => undefined} />
            <NavRow title="Clientes nuevos" description="Mes · 10 por semana" meta="30 %" onPress={() => undefined} />
          </ListSection>
        ),
      },
    },
    estados: {
      rest: { note: "Superficie de tarjeta, sin adornos.", render: () => <ListSection><ListItem title="Corte clásico" description="30 min" meta="US$ 35" onPress={() => undefined} /></ListSection> },
      hover: { skip: "Con el dedo no hay «encima»: la fila responde al pulsarla." },
      focus: { skip: "En el teléfono no hay foco de teclado que dibujar." },
      selected: { note: "selected: tinte primario y la marca a la derecha.", render: () => <ListSection><ListItem title="Corte clásico" description="30 min" meta="US$ 35" selected accessory="check" onPress={() => undefined} /></ListSection> },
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
      row: {
        note: "A la derecha de la fila, en `badge`. Uno solo por fila.",
        render: () => (
          <ListSection>
            <ListItem title="Carlos Pérez" description="10:30 a. m." badge={<StatusBadge status="pending" label="Sin confirmar" />} />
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
          <ListSection title="Citas de hoy">
            <ListItem title="Carlos Pérez" description="10:30 a. m. · Corte y barba" meta="US$ 50" />
            <ListItem title="Mateo Vargas" description="11:15 a. m. · Corte" meta="US$ 35" />
          </ListSection>
        ),
      },
      header: { skip: "En la app el marco siempre rodea las filas: ellas no traen borde propio." },
      footer: {
        note: "footer: el resumen, debajo del marco y en texto apagado.",
        render: () => (
          <ListSection title="Citas de hoy" footer="2 citas · US$ 85">
            <ListItem title="Carlos Pérez" description="10:30 a. m. · Corte y barba" meta="US$ 50" />
            <ListItem title="Mateo Vargas" description="11:15 a. m. · Corte" meta="US$ 35" />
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
          <ListSection title="Servicios">
            <ListItem title="Corte clásico" description="30 min" meta="US$ 35" />
            <ListItem title="Arreglo de barba" description="20 min" meta="US$ 20" />
          </ListSection>
        ),
      },
      loading: {
        note: "Filas de skeleton dentro del marco, con el alto de las de verdad.",
        render: () => (
          <ListSection title="Servicios">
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
            <EmptyState icon="calendar" title="Sin citas hoy" description="Cuando alguien reserve, aparece aquí." action={<Button variant="outline" size="sm">Crear cita</Button>} />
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
            <RadioGroup aria-label="Ordenar por" options={SORT_OPTIONS} defaultValue="recent" />
          </Field>
        ),
      },
      filter: {
        label: "Filtrar",
        note: "Un solo botón «Filtros» para todos los criterios. Al tocarlo se abre la hoja.",
        hug: true,
        render: () => (
          <FilterSheet count={0} noun="cliente" onClear={() => undefined}>
            <Field label="Barbero">
              <RadioGroup aria-label="Barbero" options={BARBER_OPTIONS} defaultValue="all" />
            </Field>
          </FilterSheet>
        ),
      },
      selection: {
        note: "Al tocar «Seleccionar», cada fila enseña su casilla y se toca entera.",
        render: () => (
          <ListSection>
            <ListItem leading={<SelectMark kind="checkbox" />} title="Carlos Pérez" onPress={() => undefined} />
            <ListItem leading={<SelectMark kind="checkbox" />} title="Mateo Vargas" onPress={() => undefined} />
          </ListSection>
        ),
      },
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
            <RadioGroup aria-label="Ordenar por" options={SORT_OPTIONS} defaultValue="oldest" />
          </Field>
        ),
      },
      filtered: {
        note: "El botón cuenta los filtros puestos y cada uno sale debajo, para quitarlo de un toque.",
        render: () => (
          <View className="gap-3">
            <FilterSheet count={2} noun="cliente" onClear={() => undefined}>
              <Field label="Barbero">
                <RadioGroup aria-label="Barbero" options={BARBER_OPTIONS} defaultValue="emilio" />
              </Field>
            </FilterSheet>
            <FilterChips
              filters={[
                { id: "barber", label: "Emilio Rojas", onRemove: () => undefined },
                { id: "condition", label: "Toca volver", onRemove: () => undefined },
              ]}
            />
          </View>
        ),
      },
      partial: {
        note: "Cada fila marcada se tiñe. En la cabecera de la lista se lee cuántas van.",
        render: () => (
          <ListSection>
            <ListItem leading={<SelectMark kind="checkbox" checked />} title="Carlos Pérez" selected onPress={() => undefined} />
            <ListItem leading={<SelectMark kind="checkbox" />} title="Mateo Vargas" onPress={() => undefined} />
          </ListSection>
        ),
      },
      all: {
        note: "Todas las filas teñidas. «Listo», en la cabecera, sale de la selección.",
        render: () => (
          <ListSection>
            <ListItem leading={<SelectMark kind="checkbox" checked />} title="Carlos Pérez" selected onPress={() => undefined} />
            <ListItem leading={<SelectMark kind="checkbox" checked />} title="Mateo Vargas" selected onPress={() => undefined} />
          </ListSection>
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
            <ListItem title="Santiago Pérez" description="10:00 a. m. · Corte" actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={() => undefined} title="Santiago Pérez" accessibilityLabel="Acciones de Santiago Pérez" />} />
          </ListSection>
        ),
      },
      single: {
        note: "También va en el «⋯»: así todas las filas se abren igual.",
        render: () => (
          <ListSection>
            <ListItem title="Santiago Pérez" description="10:00 a. m. · Corte" actions={<Menu items={[{ id: "charge", label: "Cobrar" }]} onSelect={() => undefined} accessibilityLabel="Acciones de Santiago Pérez" />} />
          </ListSection>
        ),
      },
      "single-danger": { skip: "En la app el «⋯» no cambia de color: lo destructivo sale en rojo al abrirlo." },
    },
    casos: {
      basic: {
        note: "El «⋯» nombra la fila para el lector: «Acciones de Carlos Pérez». Tócalo para ver el menú.",
        render: () => (
          <ListSection>
            <ListItem title="Carlos Pérez" description="10:30 a. m. · Corte y barba" actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Carlos Pérez" accessibilityLabel="Acciones de Carlos Pérez" />} />
            <ListItem title="Mateo Vargas" description="11:15 a. m. · Corte" actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Mateo Vargas" accessibilityLabel="Acciones de Mateo Vargas" />} />
          </ListSection>
        ),
      },
      blocked: {
        note: "Con `disabled`, «Cobrar» no se puede elegir mientras el servicio no termine. La razón va en la fila.",
        render: () => (
          <ListSection>
            <ListItem title="Mateo Vargas" description="En silla · se cobra al terminar" actions={<Menu items={BLOCKED_ACTIONS} onSelect={sayAction} title="Mateo Vargas" accessibilityLabel="Acciones de Mateo Vargas" />} />
          </ListSection>
        ),
      },
      single: {
        note: "Con una sola, el «⋯» se mantiene: el botón no cambia de forma entre una fila y otra.",
        render: () => (
          <ListSection>
            <ListItem title="Cierre de caja de ayer" description="US$ 640" actions={<Menu items={[{ id: "receipt", label: "Enviar el recibo" }]} onSelect={sayAction} accessibilityLabel="Acciones del cierre de caja" />} />
          </ListSection>
        ),
      },
    },
    estados: {
      rest: { note: "El «⋯» en reposo, con todo su menú detrás.", hug: true, render: () => <Menu items={APPOINTMENT_ACTIONS} onSelect={() => undefined} accessibilityLabel="Acciones de Carlos Pérez" /> },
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
          <ContextMenu title="Santiago Pérez · 10:00 a. m." items={APPOINTMENT_ACTIONS} onSelect={() => undefined}>
            <ListItem leading={<Avatar name="Santiago Pérez" />} title="Santiago Pérez" description="10:00 a. m. · Corte" separator={false} onPress={() => undefined} />
          </ContextMenu>
        ),
      },
      blocked: { skip: "El menú solo se ve al mantener pulsada la fila; en Casos hay una con otras acciones." },
      none: {
        note: "Con la lista vacía no envuelve nada: mantener pulsada la fila no hace nada.",
        render: () => (
          <ContextMenu items={[]} onSelect={() => undefined}>
            <ListItem leading={<Avatar name="Santiago Pérez" />} title="Santiago Pérez" description="10:00 a. m. · Corte" separator={false} />
          </ContextMenu>
        ),
      },
    },
    casos: {
      basic: {
        label: "Mantener pulsada una fila",
        note: "Es un atajo: las mismas acciones están en el «⋯», a la vista.",
        render: () => (
          <ContextMenu title="Carlos Pérez" items={APPOINTMENT_ACTIONS} onSelect={sayAction}>
            <ListItem
              title="Carlos Pérez"
              description="10:30 a. m. · Corte y barba"
              separator={false}
              onPress={() => toast("Abre la cita de Carlos")}
              actions={<Menu items={APPOINTMENT_ACTIONS} onSelect={sayAction} title="Carlos Pérez" accessibilityLabel="Acciones de Carlos Pérez" />}
            />
          </ContextMenu>
        ),
      },
      "by-row": {
        note: "La primera ya se cobró: su menú ofrece el recibo y no «Cobrar».",
        render: () => (
          <ListSection>
            <ContextMenu title="Carlos Pérez" items={CHARGED_ACTIONS} onSelect={sayAction}>
              <ListItem title="Carlos Pérez" description="9:00 a. m." badge={<StatusBadge status="completed" label="Cobrada" />} onPress={() => toast("Abre la cita de Carlos")} />
            </ContextMenu>
            <ContextMenu title="Mateo Vargas" items={APPOINTMENT_ACTIONS} onSelect={sayAction}>
              <ListItem title="Mateo Vargas" description="10:00 a. m." separator={false} onPress={() => toast("Abre la cita de Mateo")} />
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
            <TimelineItem icon="smsCode" title="Recibió el recordatorio" time="6:00 p. m." />
            <TimelineItem tone="positive" icon="check" title="Confirmó la cita" time="6:04 p. m." />
          </Timeline>
        ),
      },
      alternate: { skip: "En el teléfono no hay ancho para los dos lados: la línea va siempre a la izquierda." },
      dots: {
        render: () => (
          <Timeline>
            <TimelineItem tone="primary" title="Llegó" time="10:28 a. m." />
            <TimelineItem title="Pasó a la silla" time="10:35 a. m." />
            <TimelineItem tone="positive" title="Pagó" time="11:20 a. m." />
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
      positive: { render: () => <Timeline><TimelineItem tone="positive" icon="check" title="Pagó US$ 50" time="11:20 a. m." /></Timeline> },
      warning: { render: () => <Timeline><TimelineItem tone="warning" icon="clock" title="Cambió la hora" time="8:40 a. m." /></Timeline> },
      negative: { render: () => <Timeline><TimelineItem tone="negative" icon="close" title="No vino" time="10:45 a. m." /></Timeline> },
    },
  },
  sortable: {
    tipos: {
      handle: {
        note: "Con `editing` salen las asas: se arrastra desde ellas y el resto de la fila queda libre.",
        render: () => (
          <View className="overflow-hidden rounded-2xl border border-border/60">
            <Sortable items={TEAM_NAMES} getId={(name) => name} getLabel={(name) => name} editing onReorder={() => undefined} renderItem={(name) => <ListItem leading={<Avatar name={name} />} title={name} />} />
          </View>
        ),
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
            <Sortable items={TEAM_NAMES} getId={(name) => name} getLabel={(name) => name} editing onReorder={() => undefined} renderItem={(name) => <ListItem title={name} />} />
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
      primary: { hug: true, render: () => <ProgressRing value={7} max={10} label="7 de 10 visitas" /> },
      pending: { hug: true, render: () => <ProgressRing value={7} max={10} pending={1} label="7 de 10 visitas y una por sumar" /> },
      success: { hug: true, render: () => <ProgressRing color="success" value={10} max={10} label="10 de 10 visitas" /> },
      warning: { hug: true, render: () => <ProgressRing color="warning" value={2} max={5} label="Quedan 2 de 5 sesiones" /> },
      destructive: { hug: true, render: () => <ProgressRing color="destructive" value={1} max={5} label="Queda 1 de 5 sesiones" /> },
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
          <TicketCard stub={<TicketStub />} accessibilityLabel="Parte 1 de 2 de tu visita">
            <Text weight="semibold">Corte clásico</Text>
            <Text variant="caption">Con Emilio, a las 10:30 a. m.</Text>
          </TicketCard>
        ),
      },
      neutral: {
        render: () => (
          <TicketCard tone="neutral" stub={<TicketStub />} accessibilityLabel="Parte 1 de 2 de tu visita">
            <Text weight="semibold">Arreglo de barba</Text>
            <Text variant="caption">Con Andrés, a las 11:00 a. m.</Text>
          </TicketCard>
        ),
      },
      icon: {
        render: () => (
          <TicketCard stub={<ThemaIcon name="ticket" tone="inverse" />} accessibilityLabel="Bono de regalo">
            <Text weight="semibold">Bono de regalo</Text>
            <Text variant="caption">US$ 50 para usar en cualquier servicio</Text>
          </TicketCard>
        ),
      },
    },
    casos: {
      neutral: {
        note: "Con `tone=\"neutral\"` el talón es gris suave: para cuando el color de la marca ya está en otra parte de la pantalla.",
        render: () => (
          <TicketCard tone="neutral" stub={<TicketStub />} accessibilityLabel="Parte 1 de 2 de tu visita">
            <Text weight="semibold">Corte clásico</Text>
            <Text variant="caption">Luego: corte de niño</Text>
            <Button variant="outline" size="sm">Juntar todo</Button>
          </TicketCard>
        ),
      },
    },
  },
  "journey-loop": {
    tipos: {
      leak: {
        note: "weakTransition y highlight señalan dónde se pierde más. En el teléfono, el camino baja en dos listas.",
        render: () => <JourneyLoop path={LEAKY_PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} outLabel="Se alejan desde cualquier etapa" backLabel="Vuelven al camino" accessibilityLabel="El camino del cliente" />,
      },
      plain: { render: () => <JourneyLoop path={PATH} transitions={TRANSITIONS} loop={LOOP} outLabel="Se alejan desde cualquier etapa" backLabel="Vuelven al camino" accessibilityLabel="El camino del cliente" /> },
      short: {
        render: () => (
          <JourneyLoop
            path={[{ id: "new", label: "Nuevo", value: "120" }, { id: "repeat", label: "Recurrente", value: "41" }]}
            loop={[{ id: "atRisk", label: "Se alejan", value: "14", tone: "warning" }, { id: "wonBack", label: "Recuperados", value: "5", tone: "brand" }]}
            outLabel="Se alejan"
            backLabel="Vuelven"
            accessibilityLabel="De nuevo a recurrente"
          />
        ),
      },
    },
    casos: {
      "two-steps": {
        note: "Dos etapas de ida y dos de vuelta, con lo que pasa de una a otra escrito entre las dos.",
        render: () => (
          <JourneyLoop
            path={[{ id: "first", label: "Primera visita", value: "80" }, { id: "second", label: "Segunda", value: "52" }]}
            transitions={["Pasa el 65 %"]}
            loop={[{ id: "late", label: "Tarde", value: "12", tone: "warning" }, { id: "back", label: "Volvieron", value: "7", tone: "brand" }]}
            outLabel="Pasan su ventana"
            backLabel="Vuelven"
            accessibilityLabel="De la primera a la segunda visita"
          />
        ),
      },
    },
    estados: {
      leak: { render: () => <JourneyLoop path={LEAKY_PATH} transitions={TRANSITIONS} weakTransition={0} loop={LOOP} outLabel="Se alejan" backLabel="Vuelven" accessibilityLabel="El camino del cliente, con su fuga" /> },
      calm: { render: () => <JourneyLoop path={PATH} transitions={TRANSITIONS} loop={LOOP} outLabel="Se alejan" backLabel="Vuelven" accessibilityLabel="El camino del cliente" /> },
    },
  },
  "resource-day-grid": {
    tipos: {
      team: { full: true, note: "Un barbero por página, elegido en las caras de arriba. Deslizar pasa al siguiente o, con `onDayStep`, de día.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} events={DAY_EVENTS} startHour={8} endHour={20} /> },
      week: { full: true, note: "Con resource.date, cada página es un día de la misma persona.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={WEEK_RESOURCES} resourceId="2026-12-16" events={WEEK_EVENTS} startHour={8} endHour={20} /> },
      proposal: { full: true, render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[NICOLAS, EMILIO]} events={PROPOSAL_EVENTS} startHour={8} endHour={20} /> },
      compact: { skip: "En la app cada franja mide 56 puntos: más baja no se acierta con el dedo." },
    },
    casos: {
      basic: {
        full: true,
        note: "Fuera de la jornada la columna se raya. El almuerzo va tachado y no se mueve. Tomás no trabaja y su página lo dice.",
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
      week: { full: true, note: "Cada página es un día: toca arriba o desliza de lado para cambiar. Abre en hoy.", render: () => <WeekOfOne /> },
      drag: { full: true, label: "Mover con el dedo", note: "Mantén pulsada una cita y muévela: cambia de hora de 15 en 15 minutos. Suéltala sin mover y salen sus acciones.", render: () => <MovableDay /> },
      nobody: { full: true, note: "Quien no trabaja ese día tiene la columna rayada entera y el aviso junto a su nombre.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[TOMAS]} events={[]} startHour={8} endHour={20} /> },
      grouped: { full: true, note: "Las citas de un mismo agendamiento llevan el enlace con «1/3» y un borde discontinuo del color de su grupo.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} events={LINKED_EVENTS} startHour={8} endHour={20} /> },
      segments: { full: true, note: "Es una sola cita en un solo hueco: los servicios se leen en una línea y el total va abajo.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={BARBERS} events={MULTI_SERVICE_EVENTS} startHour={8} endHour={20} /> },
      proposals: {
        full: true,
        note: "La propuesta va translúcida y punteada, con su porqué; tocarla la acepta. El aviso del barbero sale junto a su nombre.",
        render: () => (
          <ResourceDayGrid
            date={TODAY}
            now={TODAY}
            resources={[NICOLAS, EMILIO]}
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
      day: { full: true, render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[EMILIO]} events={DAY_EVENTS} startHour={8} endHour={20} /> },
      alert: { full: true, note: "resource.alert: un punto en su cara y el texto junto al nombre.", render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[NICOLAS, EMILIO]} events={[]} startHour={8} endHour={20} /> },
      nobody: { full: true, render: () => <ResourceDayGrid date={TODAY} now={TODAY} resources={[TOMAS]} events={[]} startHour={8} endHour={20} /> },
    },
  },
  "month-occupancy-grid": {
    tipos: {
      normal: { render: () => <MonthOccupancyGrid month={DECEMBER} days={NORMAL_MONTH} today={TODAY} onSelectDay={() => undefined} /> },
      full: { render: () => <MonthOccupancyGrid month={DECEMBER} days={FULL_MONTH} today={TODAY} onSelectDay={() => undefined} /> },
      markers: {
        note: "marker: un punto en el día; su texto, como «Día pesado», sale al elegirlo.",
        render: () => <MonthOccupancyGrid month={DECEMBER} days={HEAVY_DAY_MONTH} today={TODAY} selected={new Date(2026, 11, 19)} onSelectDay={() => undefined} />,
      },
      calm: { render: () => <MonthOccupancyGrid month={DECEMBER} days={CALM_MONTH} today={TODAY} onSelectDay={() => undefined} /> },
    },
    casos: {
      basic: { label: "Diciembre de un barbero", note: "Descansa los domingos y estuvo de vacaciones del 7 al 12: esos días van sin porcentaje. Toca un día para ver su detalle.", render: () => <OneBarberMonth /> },
    },
    estados: {
      selected: { note: "Debajo sale el día elegido, con su ocupación y sus citas.", render: () => <MonthOccupancyGrid month={DECEMBER} days={NORMAL_MONTH} today={TODAY} selected={new Date(2026, 11, 18)} onSelectDay={() => undefined} /> },
      none: { render: () => <MonthOccupancyGrid month={DECEMBER} days={NORMAL_MONTH} today={TODAY} selected={null} onSelectDay={() => undefined} /> },
      off: { render: () => <MonthOccupancyGrid month={DECEMBER} days={OFF_MONTH} today={TODAY} onSelectDay={() => undefined} /> },
    },
  },
  "time-slot-picker": {
    tipos: {
      desk: { render: () => <TimeSlotPicker startDate={TODAY} value={null} onChange={() => undefined} startHour={9} endHour={17} isSlotDisabled={isBusy} /> },
      client: { note: "hideUnavailable: solo lo libre. En la app el tamaño ya es el del dedo.", render: () => <TimeSlotPicker startDate={TODAY} value={null} onChange={() => undefined} startHour={9} endHour={17} isSlotDisabled={isBusy} hideUnavailable /> },
      step: { render: () => <TimeSlotPicker startDate={TODAY} value={null} onChange={() => undefined} startHour={9} endHour={12} slotMinutes={15} /> },
    },
    casos: {
      basic: { note: "La tira de días se desliza con el dedo. Las horas van de media en media y se agrupan en mañana, tarde y noche.", render: () => <PickDayAndTime /> },
      availability: { render: () => <PickAvailable /> },
      client: { note: "Solo las horas libres, con los domingos apagados. La pantalla lleva el día para pedir sus horas al servidor.", render: () => <PickAsClient /> },
    },
    estados: {
      empty: { render: () => <TimeSlotPicker startDate={TODAY} value={null} onChange={() => undefined} startHour={9} endHour={17} /> },
      picked: { render: () => <TimeSlotPicker startDate={TODAY} value={at(11)} onChange={() => undefined} startHour={9} endHour={17} /> },
      loading: { render: () => <TimeSlotPicker startDate={TODAY} value={null} onChange={() => undefined} loading /> },
      emptyDay: {
        render: () => (
          <TimeSlotPicker
            startDate={TODAY}
            value={null}
            onChange={() => undefined}
            hideUnavailable
            isSlotDisabled={() => true}
            emptyDay={
              <View className="gap-3">
                <Text tone="muted">Este día ya no tiene horas libres.</Text>
                <Button variant="outline">Ver el siguiente día</Button>
              </View>
            }
          />
        ),
      },
    },
  },
  "day-strip": {
    tipos: {
      default: { render: () => <DayStrip first={TODAY} count={14} value={TODAY} onChange={() => undefined} /> },
      marked: { render: () => <DayStrip first={TODAY} count={14} value={TODAY} onChange={() => undefined} marked={IN_CART} /> },
      lg: { skip: "En la app hay un solo tamaño, y ya es el del dedo." },
    },
    casos: {
      marked: { note: "`marked` lleva las fechas que ya tienen una cita en el carrito: un punto bajo el número, que también se lee en voz alta.", render: () => <MarkedDays /> },
      "with-slots": { render: () => <DayWithSlots /> },
    },
    estados: {
      first: { render: () => <DayStrip first={TODAY} count={14} value={TODAY} onChange={() => undefined} /> },
      other: { render: () => <DayStrip first={TODAY} count={14} value={new Date(2026, 11, 22)} onChange={() => undefined} /> },
      marked: { render: () => <DayStrip first={TODAY} count={14} value={new Date(2026, 11, 17)} onChange={() => undefined} marked={IN_CART} /> },
    },
  },
  "time-slot-groups": {
    tipos: {
      plain: { render: () => <TimeSlotGroups groups={SLOT_GROUPS} onPick={() => undefined} /> },
      faces: {
        render: () => (
          <TimeSlotGroups
            onPick={() => undefined}
            groups={[
              {
                id: "morning",
                label: "Mañana",
                options: [
                  { time: "09:00", label: "9:00 a. m.", trailing: <Avatar size="sm" name="Emilio Rojas" /> },
                  { time: "09:30", label: "9:30 a. m.", trailing: <Avatar size="sm" name="Andrés Beltrán" /> },
                ],
              },
            ]}
          />
        ),
      },
      lg: { skip: "En la app hay un solo tamaño, y ya es el del dedo." },
    },
    casos: {
      plain: { render: () => <PickTime /> },
      touch: { label: "Con quién atiende", note: "`trailing` enseña qué barbero tiene libre esa hora; la de las 10:00 está ocupada.", render: () => <PickTimeWithBarbers /> },
    },
    estados: {
      none: { render: () => <TimeSlotGroups groups={[{ id: "morning", label: "Mañana", options: MORNING }]} onPick={() => undefined} /> },
      picked: {
        render: () => (
          <TimeSlotGroups
            onPick={() => undefined}
            groups={[{ id: "morning", label: "Mañana", options: [{ time: "09:00", label: "9:00 a. m." }, { time: "09:30", label: "9:30 a. m.", selected: true }] }]}
          />
        ),
      },
      taken: {
        render: () => (
          <TimeSlotGroups
            onPick={() => undefined}
            groups={[
              {
                id: "morning",
                label: "Mañana",
                options: [
                  { time: "09:00", label: "9:00 a. m.", disabled: true, reason: "Ya está ocupada" },
                  { time: "09:30", label: "9:30 a. m.", disabled: true, reason: "Ya está ocupada" },
                  { time: "10:30", label: "10:30 a. m." },
                ],
              },
            ]}
          />
        ),
      },
    },
  },
  "shift-week-compact": {
    tipos: {
      hours: { note: "Arriba se elige el día; debajo, cuántas horas trabaja cada persona.", render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} cellValue={hoursText} onSelect={() => undefined} /> },
      start: { render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} cellValue={startText} onSelect={() => undefined} /> },
      note: {
        note: "El día marcado lleva un punto y, al elegirlo, un aviso con su nombre.",
        render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={WEEK[5]} dayNote={(date) => (isSameDay(date, WEEK[5]) ? { name: "Inventario de fin de año", closed: true } : undefined)} onSelect={() => undefined} />,
      },
    },
    casos: {
      one: { note: "En la ficha de un barbero: su semana, día por día.", render: () => <ShiftWeekCompact days={WEEK} rows={[EMILIO_SHIFTS]} today={TODAY} onSelect={openShift} /> },
      locked: { note: "Un barbero abre el suyo y ve los demás, que van sin flecha.", render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} isDisabled={(row) => row.id !== "emilio"} onSelect={openShift} /> },
    },
    estados: {
      normal: { render: () => <ShiftWeekCompact days={WEEK} rows={SHIFTS} today={TODAY} onSelect={() => undefined} /> },
      override: { note: "El jueves de Daniela dice «Cambiado solo este día» bajo sus horas.", render: () => <ShiftWeekCompact days={WEEK} rows={CHANGED_SHIFTS} today={WEEK[3]} onSelect={() => undefined} /> },
      off: { note: "Todos en «No trabaja»: se tocan para empezar.", render: () => <ShiftWeekCompact days={WEEK} rows={NO_SHIFTS} today={TODAY} onSelect={() => undefined} /> },
    },
  },
});
