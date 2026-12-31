import * as React from "react";
import { EventCalendar } from "@/components/date";
import type { CalendarEvent, CalendarView } from "@/components/date";
import { defineEntry, definePlayground } from "../types";
import { eventCalendarVisual } from "./visuals/periodVisuals";
import { ValueReadout } from "./_shared";

/**
 * Todas las fechas de la doc salen de esta base fija (martes 15 de septiembre
 * de 2026). Con `new Date()` suelto el preview cambiaría cada día y los
 * ejemplos dejarían de coincidir con el código que muestran.
 */
const YEAR = 2026;
const SEPTEMBER = 8;
const at = (day: number, hour = 0, minute = 0) => new Date(YEAR, SEPTEMBER, day, hour, minute);

const BASE = at(15, 9);

/** Marco alto: el calendario necesita sitio para las seis semanas. */
const MONTH_FRAME = "min-h-[640px] items-start";
const TIME_FRAME = "min-h-[560px] items-start";

/** Agenda del mes: citas, turnos especiales y un cierre del local. */
const MONTH_EVENTS: readonly CalendarEvent[] = [
  { id: "apertura", title: "Corte + barba · Andrés Gómez", start: at(15, 9), end: at(15, 10, 30), tone: "primary", location: "Sucursal Centro" },
  { id: "fade-1", title: "Fade · Julián Ríos", start: at(2, 8), end: at(2, 10), tone: "primary" },
  { id: "fade-2", title: "Fade · Felipe Cano", start: at(9, 8), end: at(9, 10), tone: "primary" },
  { id: "nino", title: "Corte niño · Samuel Ruiz", start: at(9, 14), end: at(9, 16), tone: "info" },
  { id: "afeitado", title: "Afeitado · Carlos Pérez", start: at(9, 16, 30), end: at(9, 18), tone: "warning" },
  { id: "barba", title: "Arreglo de barba · Hernán Moreno", start: at(9, 11), end: at(9, 12), tone: "positive" },
  { id: "inventario", title: "Pedido de productos", start: at(18), allDay: true, tone: "warning" },
  { id: "festivo", title: "Cerrado por festivo", start: at(30), allDay: true, tone: "negative" },
  { id: "equipo", title: "Reunión del equipo", start: at(23, 15), end: at(23, 16), tone: "neutral", meta: "Mensual" },
  { id: "turno", title: "Turno de Emilio", start: at(24, 9), end: at(24, 12, 30), tone: "primary" },
];

/** Semana de citas de Mateo, con dos franjas que se solapan. */
const WEEK_EVENTS: readonly CalendarEvent[] = [
  { id: "e1", title: "Fade · Andrés Gómez", start: at(14, 9), end: at(14, 10), tone: "primary", meta: "Con Mateo" },
  { id: "e2", title: "Corte · Santiago Pérez", start: at(14, 11), end: at(14, 12), tone: "primary", meta: "Con Mateo" },
  { id: "e3", title: "Turno de mañana", start: at(15, 9), end: at(15, 11), tone: "info" },
  { id: "e4", title: "Corte + barba · Julián Ríos", start: at(15, 10), end: at(15, 11, 30), tone: "primary" },
  { id: "e5", title: "Capacitación de fade", start: at(16, 14), end: at(16, 16), tone: "positive" },
  { id: "e6", title: "Cierre de caja", start: at(17, 16), end: at(17, 17), tone: "warning" },
  { id: "e7", title: "Afeitado · Felipe Cano", start: at(18, 10), end: at(18, 11), tone: "positive" },
];

/** Un día apretado: la vista de día es la que respira peor y la que hay que mirar. */
const DAY_EVENTS: readonly CalendarEvent[] = [
  { id: "d0", title: "Daniela de vacaciones", start: at(15), allDay: true, tone: "warning" },
  { id: "d1", title: "Corte + barba · Andrés Gómez", start: at(15, 8), end: at(15, 9, 30), tone: "primary", location: "Silla 1", meta: "Con Mateo" },
  { id: "d2", title: "Apertura de caja", start: at(15, 9, 30), end: at(15, 10), tone: "neutral", location: "Recepción" },
  { id: "d3", title: "Capacitación de fade", start: at(15, 10, 30), end: at(15, 12, 30), tone: "info", location: "Silla 3" },
  { id: "d4", title: "Fade · Julián Ríos", start: at(15, 13), end: at(15, 14), tone: "primary", location: "Silla 2" },
  { id: "d5", title: "Afeitado · Carlos Pérez", start: at(15, 14), end: at(15, 15, 30), tone: "positive", location: "Silla 1" },
  { id: "d6", title: "Cierre de caja", start: at(15, 17), end: at(15, 18), tone: "negative", location: "Recepción" },
];

function PlaygroundDemo({
  view,
  dayStart,
  dayEnd,
  withEvents,
}: {
  view: string;
  dayStart: number;
  dayEnd: number;
  withEvents: boolean;
}) {
  const [last, setLast] = React.useState("—");
  return (
    <div className="w-full space-y-3">
      <EventCalendar
        view={view as CalendarView}
        date={BASE}
        now={BASE}
        dayStart={dayStart}
        dayEnd={dayEnd}
        events={withEvents ? MONTH_EVENTS : []}
        onEventClick={(event) => setLast(event.title)}
        onSlotClick={(date) => setLast(`Hueco: ${date.toLocaleString("es-CO")}`)}
      />
      <ValueReadout label="Último clic" value={last} />
    </div>
  );
}

function MonthAgendaDemo() {
  const [view, setView] = React.useState<CalendarView>("month");
  const [date, setDate] = React.useState<Date>(BASE);
  return (
    <EventCalendar
      events={MONTH_EVENTS}
      view={view}
      onViewChange={setView}
      date={date}
      onDateChange={setDate}
      now={BASE}
    />
  );
}

function WeekAppointmentsDemo() {
  return (
    <EventCalendar
      events={WEEK_EVENTS}
      defaultView="week"
      defaultDate={BASE}
      now={at(15, 11, 20)}
      dayStart={8}
      dayEnd={18}
    />
  );
}

function BusyDayDemo() {
  return (
    <EventCalendar
      events={DAY_EVENTS}
      defaultView="day"
      defaultDate={BASE}
      now={at(15, 11, 20)}
      dayStart={8}
      dayEnd={19}
    />
  );
}

function EmptyDemo() {
  return <EventCalendar events={[]} defaultDate={BASE} now={BASE} />;
}

export const eventCalendarEntry = defineEntry({
  id: "event-calendar",
  name: "EventCalendar",
  group: "date",
  description:
    "La agenda del producto en una rejilla: citas, turnos y cierres del local, en vista de mes, semana o día. Los pickers eligen una fecha; este componente muestra qué pasa en ella.",
  importPath: 'import { EventCalendar } from "@/components/date"',
  sourcePath: "src/components/date/EventCalendar.tsx",
  status: "beta",
  tags: ["date-fns", "agenda", "teclado"],
  playground: definePlayground({
    layout: "stretch",
    controls: {
      view: { type: "select", options: ["month", "week", "day"], default: "month" },
      dayStart: { type: "number", label: "Hora inicial", default: 7, min: 0, max: 22, step: 1 },
      dayEnd: { type: "number", label: "Hora final", default: 20, min: 1, max: 24, step: 1 },
      withEvents: { type: "boolean", label: "Con eventos", default: true },
    },
    render: ({ view, dayStart, dayEnd, withEvents }) => (
      <PlaygroundDemo view={view} dayStart={dayStart} dayEnd={dayEnd} withEvents={withEvents} />
    ),
    code: ({ view, dayStart, dayEnd, withEvents }) =>
      `<EventCalendar
  events={${withEvents ? "eventos" : "[]"}}
  view="${view}"
  date={fecha}
  dayStart={${dayStart}}
  dayEnd={${dayEnd}}
  onEventClick={(evento) => abrirDetalle(evento)}
  onSlotClick={(fecha) => crearCita(fecha)}
/>`,
  }),
  examples: [
    {
      id: "month-agenda",
      title: "Agenda del mes",
      description:
        "La vista por defecto. Hasta tres eventos por día; el cuarto y los siguientes se recogen en «+N más», que abre la lista completa del día en un popover.",
      layout: "stretch",
      frameClassName: MONTH_FRAME,
      code: `const [view, setView] = React.useState<CalendarView>("month");
const [date, setDate] = React.useState(new Date(2026, 8, 15));

<EventCalendar
  events={citas}
  view={view}
  onViewChange={setView}
  date={date}
  onDateChange={setDate}
/>`,
      render: () => <MonthAgendaDemo />,
    },
    {
      id: "week-interviews",
      title: "Semana de citas de un barbero",
      description:
        "Con `dayStart` y `dayEnd` la franja se recorta a la jornada real. Dos bloques a la misma hora se reparten el ancho de la columna. La línea roja marca «ahora» si hoy cae dentro de la semana.",
      layout: "stretch",
      frameClassName: TIME_FRAME,
      code: `<EventCalendar
  events={citasDeLaSemana}
  defaultView="week"
  defaultDate={new Date(2026, 8, 15)}
  dayStart={8}
  dayEnd={18}
/>`,
      render: () => <WeekAppointmentsDemo />,
    },
    {
      id: "busy-day",
      title: "Día con franjas ocupadas",
      description:
        "La misma franja horaria a una sola columna: al haber sitio, cada bloque suma ubicación y contexto. Los eventos de todo el día suben a la tira superior en vez de ocupar una hora falsa.",
      layout: "stretch",
      frameClassName: TIME_FRAME,
      code: `<EventCalendar
  events={jornada}
  defaultView="day"
  defaultDate={new Date(2026, 8, 15)}
  dayStart={8}
  dayEnd={19}
/>`,
      render: () => <BusyDayDemo />,
    },
    {
      id: "empty",
      title: "Periodo sin nada agendado",
      description:
        "Cuando el periodo visible no tiene eventos, el calendario cede el sitio al `EmptyState` del sistema. La cabecera se queda para cambiar de mes o de vista.",
      layout: "stretch",
      frameClassName: "min-h-[360px] items-start",
      code: `<EventCalendar events={[]} defaultDate={new Date(2026, 8, 15)} />`,
      render: () => <EmptyDemo />,
    },
  ],
  props: [
    { name: "events", type: "readonly CalendarEvent[]", description: "Los eventos a pintar: `id`, `title`, `start`, y opcionalmente `end`, `allDay`, `tone`, `location` y `meta`." },
    { name: "view", type: '"month" | "week" | "day"', description: "Vista controlada. Sin ella el componente lleva su propio estado." },
    { name: "defaultView", type: '"month" | "week" | "day"', default: '"month"', description: "Vista inicial cuando el componente no está controlado." },
    { name: "onViewChange", type: "(view: CalendarView) => void", description: "Se dispara al usar el conmutador de la cabecera." },
    { name: "date", type: "Date", description: "Día o mes visible, controlado." },
    { name: "defaultDate", type: "Date", default: "hoy", description: "Periodo inicial cuando el componente no está controlado." },
    { name: "onDateChange", type: "(date: Date) => void", description: "Se dispara con anterior, siguiente, «Hoy» y al navegar con el teclado fuera del mes." },
    { name: "onEventClick", type: "(event: CalendarEvent) => void", description: "Clic en un chip o bloque de evento." },
    { name: "onSlotClick", type: "(date: Date) => void", description: "Clic en un hueco libre: el día en la vista de mes, el día y la hora en semana y día." },
    { name: "dayStart", type: "number", default: "7", description: "Primera hora visible en semana y día." },
    { name: "dayEnd", type: "number", default: "20", description: "Última hora visible en semana y día." },
    { name: "locale", type: "Locale", default: "es", description: "Locale de date-fns para los nombres de mes y día." },
    { name: "now", type: "Date", default: "new Date()", description: "El «ahora» de la línea roja. Fíjalo en pruebas y documentación para que el resultado no cambie cada día." },
    { name: "className", type: "string", description: "Clases del contenedor externo (ancho, márgenes)." },
  ],
  choose: {
    when: ["Hay que ver qué pasa en cada día: citas, turnos y cierres, por mes, semana o día."],
    instead: [
      { need: "Solo se elige una fecha", use: "date-picker" },
      { need: "Es la agenda de un día, con una columna por barbero", use: "resource-day-grid" },
      { need: "Importa qué tan lleno está cada día, no qué hay dentro", use: "month-occupancy-grid" },
    ],
  },
  guidelines: {
    do: [
      "Usa el tono para decir qué es cada cosa. `primary` para citas, `positive` para lo confirmado, `warning` y `negative` para cierres que se acercan o vencen.",
      "Pasa `onSlotClick` cuando se pueda crear algo: el hueco vacío es el sitio natural para empezar.",
      "Recorta la franja con `dayStart` y `dayEnd` a la jornada real; catorce horas vacías no informan de nada.",
      "Fija `now` y las fechas de ejemplo en pruebas y documentación para que el resultado no dependa del día.",
    ],
    dont: [
      "No metas más de una línea de texto en `title`: el chip trunca y la etiqueta accesible ya lleva la hora completa.",
      "No uses la vista de mes para agendas con decenas de eventos diarios; ahí la semana o el día leen mejor.",
      "No dependas solo del color para distinguir tipos de evento: el título tiene que decirlo también.",
      "No pases `end` anterior a `start`; el bloque se asume de una hora y la duración queda mal.",
    ],
  },
  visual: eventCalendarVisual,
  related: ["date-picker", "date-range-picker", "period-selector", "empty-state"],
});
