import * as React from "react";
import {
  DayStrip,
  MonthOccupancyGrid,
  ResourceDayGrid,
  SCHEDULE_DENSITIES,
  TimeSlotGroups,
  TimeSlotPicker,
  findConflicts,
  isWorkingAt,
  minutesOfDay,
  type MonthOccupancyDay,
  type ScheduleEvent,
  type ScheduleResource,
  type TimeSlotGroup,
} from "@/components/scheduling";
import { DatePicker } from "@/components/date";
import { Avatar, AvatarFallback, AvatarGroup } from "@/components/ui/avatar";
import { ThemaIcon } from "@/icons";
import type { DocRuleCase, DocVisual } from "../types";
import { CARD, MOLD_HISTORY, Mini, Pinned, Zoomed } from "../date/visuals/kit";

/**
 * Las fichas de la agenda (DayStrip, TimeSlotGroups, TimeSlotPicker, MonthOccupancyGrid y
 * ResourceDayGrid). Todo cuelga del viernes 25 de septiembre de 2026 a las 11:20.
 */

const at = (day: number, hour = 0, minute = 0) => new Date(2026, 8, day, hour, minute);
const DAY = at(25);
const NOW = at(25, 11, 20);
const noop = () => undefined;
const dayKey = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
const longDay = (date: Date) => date.toLocaleDateString("es-CO", { weekday: "long", day: "numeric", month: "long" });

/* ── Datos de la sede ──────────────────────────────────────────────────────────────────── */

const BARBERS: readonly ScheduleResource[] = [
  { id: "mateo", name: "Mateo", subtitle: "09:00–19:00 · 4 citas", workingHours: [{ start: "09:00", end: "19:00" }], progress: 0.62 },
  { id: "daniela", name: "Daniela", subtitle: "10:00–18:00 · 3 citas", workingHours: [{ start: "10:00", end: "13:00" }, { start: "14:00", end: "18:00" }], progress: 0.45 },
  { id: "camilo", name: "Camilo", subtitle: "08:00–16:00 · 2 citas", workingHours: [{ start: "08:00", end: "16:00" }], progress: 0.3 },
  { id: "sebastian", name: "Sebastián", subtitle: "No trabaja", workingHours: [] },
];

const EVENTS: readonly ScheduleEvent[] = [
  { id: "c1", resourceId: "mateo", start: at(25, 9), end: at(25, 9, 30), title: "Santiago Pérez", subtitle: "Corte clásico · $ 35.000", tone: "positive", status: { label: "Cobrada", tone: "positive" }, locked: true },
  { id: "c2", resourceId: "mateo", start: at(25, 10), end: at(25, 11), title: "Julián Torres", subtitle: "Corte + barba · $ 55.000", tone: "warning", status: { label: "Por cobrar", tone: "warning" }, action: { label: "Cobrar", onClick: noop } },
  { id: "c3", resourceId: "mateo", start: at(25, 11, 30), end: at(25, 12, 15), title: "Andrés Gómez", subtitle: "Fade · $ 40.000", tone: "primary", status: { label: "Agendada", tone: "neutral" }, action: { label: "Ingresar", onClick: noop }, badge: { label: "Nuevo", tone: "info" } },
  { id: "c4", resourceId: "mateo", start: at(25, 13), end: at(25, 14), title: "Almuerzo", kind: "block", locked: true },
  { id: "c5", resourceId: "daniela", start: at(25, 10, 30), end: at(25, 11, 30), title: "Felipe Ruiz", subtitle: "Ritual premium · $ 95.000", tone: "info", status: { label: "Ya ingresó", tone: "info" }, action: { label: "Sentar", onClick: noop } },
  { id: "c6", resourceId: "daniela", start: at(25, 12), end: at(25, 12, 30), title: "Nicolás Herrera", subtitle: "Arreglo de barba · $ 25.000", tone: "primary", status: { label: "12 min tarde", tone: "negative" }, flexible: true },
  { id: "c7", resourceId: "camilo", start: at(25, 9), end: at(25, 9, 45), title: "Mateo Rojas", subtitle: "Afeitado clásico · $ 45.000", tone: "positive", status: { label: "Cobrada", tone: "positive" }, locked: true },
  { id: "c8", resourceId: "camilo", start: at(25, 10), end: at(25, 10, 30), title: "Tomás Rojas (niño)", subtitle: "Corte niño · $ 25.000", tone: "primary", status: { label: "Agendada", tone: "neutral" } },
];

const PROPOSAL: ScheduleEvent = { id: "p1", resourceId: "camilo", start: at(25, 11), end: at(25, 11, 45), title: "Hueco para Andrés Gómez", note: "Camilo está libre y es 15 min antes", badge: { label: "Sugerido", tone: "primary" }, ghost: true };

function Faces({ initials }: { initials: readonly string[] }) {
  return (
    <AvatarGroup aria-hidden>
      {initials.map((item) => (
        <Avatar key={item} size="sm">
          <AvatarFallback>{item}</AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  );
}

/* ── DayStrip ──────────────────────────────────────────────────────────────────────────── */

const MARKED = new Set([dayKey(at(27)), dayKey(at(30))]);

const DAY_STRIP_RULES: DocRuleCase[] = [
  {
    title: "Empieza en el primer día reservable",
    bad: { note: "Arranca el lunes: cuatro días que ya pasaron empujan el de hoy.", render: () => <DayStrip className="w-[280px]" first={at(21)} count={10} value={DAY} onChange={noop} /> },
    good: { note: "first es hoy (o mañana si hoy ya cerró).", render: () => <DayStrip className="w-[280px]" first={DAY} count={10} value={DAY} onChange={noop} /> },
  },
  {
    title: "Grande para el dedo",
    bad: { note: "En el kiosco, días de tamaño web: el pulgar toca el de al lado.", render: () => <div className="flex flex-col gap-2"><p className="text-xs text-text-muted">Kiosco · Sede Centro</p><DayStrip className="w-[280px]" first={DAY} count={7} value={DAY} onChange={noop} /></div> },
    good: { note: "size=\"lg\" en tablet y kiosco.", render: () => <div className="flex flex-col gap-2"><p className="text-xs text-text-muted">Kiosco · Sede Centro</p><DayStrip className="w-[280px]" first={DAY} count={7} value={DAY} onChange={noop} size="lg" /></div> },
  },
];

export const dayStripVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Una fila de días que se desliza. Toca uno.",
    items: [
      { id: "default", label: "Dos semanas", note: "La tira de la reserva: 14 días desde el primero reservable.", code: "<DayStrip first={primerDia} count={14} value={day} onChange={setDay} />", render: () => <DayStrip className="w-[360px]" first={DAY} count={14} value={DAY} onChange={noop} /> },
      { id: "marked", label: "Con puntos", note: "marked: los días que ya tienen una cita en el carrito.", code: "<DayStrip marked={new Set([\"2026-09-27\"])} … />", render: () => <DayStrip className="w-[360px]" first={DAY} count={14} value={at(27)} onChange={noop} marked={MARKED} /> },
      { id: "lg", label: "Para el dedo", note: "size=\"lg\" en tablet y kiosco.", code: '<DayStrip size="lg" … />', render: () => <DayStrip className="w-[360px]" first={DAY} count={14} value={DAY} onChange={noop} size="lg" /> },
    ],
  },
  anatomy: {
    lead: "Cada día es un radio: el día de la semana arriba, el número grande y, si aplica, un punto.",
    render: () => (
      <Pinned className="w-[380px] max-w-full pt-4" pins={[{ n: 1, at: "left-6 -top-2" }, { n: 2, at: "-left-6 top-12" }, { n: 3, at: "left-[150px] -top-2" }, { n: 4, at: "left-[210px] bottom-[-14px]" }]}>
        <DayStrip first={DAY} count={10} value={at(27)} onChange={noop} marked={new Set([dayKey(at(28))])} />
      </Pinned>
    ),
    marks: [
      "El día de la semana abreviado; el de hoy se llama «Hoy».",
      "El número grande: lo que se lee de lejos.",
      "El elegido va relleno (role=\"radio\" con aria-checked).",
      "El punto: ese día ya tiene algo apartado.",
    ],
  },
  sizes: {
    items: [
      { id: "default", label: "default", note: "Celular y web", render: () => <DayStrip className="w-[260px]" first={DAY} count={7} value={DAY} onChange={noop} /> },
      { id: "lg", label: "lg", note: "Tablet y kiosco", render: () => <DayStrip className="w-[260px]" first={DAY} count={7} value={DAY} onChange={noop} size="lg" /> },
    ],
  },
  states: {
    items: [
      { id: "first", label: "Primer día", render: () => <DayStrip className="w-[340px]" first={DAY} count={10} value={DAY} onChange={noop} /> },
      { id: "other", label: "Otro día", note: "Al elegir, la tira lo trae a la vista.", render: () => <DayStrip className="w-[340px]" first={DAY} count={10} value={at(29)} onChange={noop} /> },
      { id: "marked", label: "Con cita apartada", render: () => <DayStrip className="w-[340px]" first={DAY} count={10} value={at(27)} onChange={noop} marked={MARKED} /> },
    ],
  },
  inAction: { lead: "Elegir el día en la reserva: debajo cambian las horas libres de ese día.", hint: "Toca otro día", render: () => <BookingDay /> },
  keyboard: [
    { key: "Tab", does: "pasa de un día al siguiente (cada día es su propia parada)" },
    { key: "Enter / Espacio", does: "elige el día enfocado" },
  ],
  rules: DAY_STRIP_RULES,
  checks: [
    { id: "first", title: "Empieza en el primer día reservable", detail: "Si hoy ya cerró, first es mañana.", code: "first={hoyCerrado ? manana : hoy}" },
    { id: "below", title: "Lo de debajo depende del día", detail: "Recarga las horas al cambiar y di que están cargando.", code: "onChange={(d) => { setDay(d); refetch() }}" },
    { id: "name", title: "El grupo tiene nombre", detail: "ariaLabel si «Elige el día» no basta.", code: 'ariaLabel="Día de la cita"' },
    { id: "arrows", title: "Un Tab y luego flechas", detail: "Tab entra por el día elegido; ← → recorren los demás y la elección sigue al foco.", code: "onKeyDown={moveInRadioGroup}" },
    { id: "nested", title: "Sin scroll dentro de scroll", detail: "No la metas en otra tira horizontal.", code: "<DayStrip /> suelta en su fila" },
  ],
  history: [MOLD_HISTORY, { date: "24 dic 2026", title: "Un solo estado para el lector", body: "Cada día dice si está elegido con `aria-checked`; antes repetía `aria-pressed`, que una opción no admite." }, { date: "15 oct 2026", title: "Pasa al sistema", body: "La tira de días de la reserva se vuelve pieza genérica de agenda." }],
};

const HOURS_BY_DAY: Record<number, TimeSlotGroup[]> = {
  25: [{ id: "tarde", label: "Tarde", options: [{ time: "15:00", label: "3:00 p. m." }, { time: "16:30", label: "4:30 p. m." }] }],
  26: [
    { id: "manana", label: "Mañana", options: [{ time: "09:00", label: "9:00 a. m." }, { time: "09:30", label: "9:30 a. m." }, { time: "11:00", label: "11:00 a. m." }] },
    { id: "tarde", label: "Tarde", options: [{ time: "14:00", label: "2:00 p. m." }] },
  ],
};
const FALLBACK_HOURS: TimeSlotGroup[] = [
  { id: "manana", label: "Mañana", options: [{ time: "10:00", label: "10:00 a. m." }, { time: "10:30", label: "10:30 a. m." }] },
  { id: "tarde", label: "Tarde", options: [{ time: "14:30", label: "2:30 p. m." }, { time: "17:00", label: "5:00 p. m." }] },
];

function BookingDay() {
  const [day, setDay] = React.useState(DAY);
  const [time, setTime] = React.useState<string | null>(null);
  const groups = (HOURS_BY_DAY[day.getDate()] ?? FALLBACK_HOURS).map((group) => ({ ...group, options: group.options.map((option) => ({ ...option, selected: option.time === time })) }));
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Corte + barba con Mateo</p>
      <DayStrip
        className="mt-3"
        first={DAY}
        count={14}
        value={day}
        onChange={(next) => {
          setDay(next);
          setTime(null);
        }}
      />
      <div key={day.getDate()} className="dos-rise mt-4">
        <TimeSlotGroups groups={groups} onPick={setTime} />
      </div>
      <p className="mt-3 text-xs text-text-muted">{time ? `${longDay(day)} a las ${time}` : "Elige una hora"}</p>
    </div>
  );
}

/* ── TimeSlotGroups ────────────────────────────────────────────────────────────────────── */

function slotGroups({ faces = false, picked = null as string | null, allTaken = false } = {}): TimeSlotGroup[] {
  const groups: TimeSlotGroup[] = [
    {
      id: "manana",
      label: "Mañana",
      options: [
        { time: "09:00", label: "9:00 a. m.", trailing: faces ? <Faces initials={["MA", "CA"]} /> : undefined, ariaLabel: faces ? "9:00 a. m. con Mateo o Camilo" : undefined },
        { time: "09:30", label: "9:30 a. m.", trailing: faces ? <Faces initials={["MA"]} /> : undefined, ariaLabel: faces ? "9:30 a. m. con Mateo" : undefined },
        { time: "10:00", label: "10:00 a. m.", disabled: true },
      ],
    },
    {
      id: "tarde",
      label: "Tarde",
      options: [
        { time: "14:00", label: "2:00 p. m.", trailing: faces ? <Faces initials={["DA"]} /> : undefined, ariaLabel: faces ? "2:00 p. m. con Daniela" : undefined },
        { time: "15:30", label: "3:30 p. m.", trailing: faces ? <Faces initials={["MA", "DA", "CA"]} /> : undefined, ariaLabel: faces ? "3:30 p. m. con Mateo, Daniela o Camilo" : undefined },
      ],
    },
  ];
  return groups.map((group) => ({ ...group, options: group.options.map((option) => ({ ...option, selected: option.time === picked, disabled: allTaken || option.disabled })) }));
}

function PickWithBarbers() {
  const [picked, setPicked] = React.useState<string | null>("09:30");
  const option = slotGroups({ faces: true }).flatMap((group) => group.options).find((item) => item.time === picked);
  return (
    <div className={CARD}>
      <p className="text-sm font-semibold text-text-primary">Fade · viernes 25</p>
      <p className="mt-0.5 text-xs text-text-muted">Cualquier barbero disponible</p>
      <TimeSlotGroups className="mt-4" groups={slotGroups({ faces: true, picked })} onPick={setPicked} />
      <p key={picked ?? ""} className="dos-rise mt-4 text-sm text-text-secondary">{option?.ariaLabel ?? "Elige una hora"}</p>
    </div>
  );
}

/** Las mismas horas con el «con quién» escrito en trailing: lo que no se debe hacer. */
function wordyGroups(): TimeSlotGroup[] {
  return slotGroups({ faces: true }).map((group) => ({
    ...group,
    options: group.options.map((option) => ({ ...option, trailing: option.ariaLabel ? <span className="text-xs">{option.ariaLabel.replace(option.label, "").trim()}</span> : undefined })),
  }));
}

const DAY_PILLS: TimeSlotGroup[] = [{ id: "dias", label: "Días", options: [25, 26, 27, 28].map((day) => ({ time: String(day), label: at(day).toLocaleDateString("es-CO", { weekday: "short", day: "numeric" }), selected: day === 25 })) }];

const TIME_SLOT_GROUPS_RULES: DocRuleCase[] = [
  {
    title: "trailing corto",
    bad: { note: "Texto en trailing: las pastillas crecen y la hora se pierde.", render: () => <TimeSlotGroups className="w-[300px]" groups={wordyGroups()} onPick={noop} /> },
    good: { note: "Caras pequeñas; el «con quién» va en ariaLabel.", render: () => <TimeSlotGroups className="w-[300px]" groups={slotGroups({ faces: true })} onPick={noop} /> },
  },
  {
    title: "Horas, no días",
    bad: { note: "Días metidos como pastillas de hora: sin «Hoy» ni puntos de lo apartado.", render: () => <TimeSlotGroups className="w-[300px]" groups={DAY_PILLS} onPick={noop} /> },
    good: { note: "El día va en DayStrip; las horas, debajo.", render: () => <DayStrip className="w-[300px]" first={DAY} count={7} value={DAY} onChange={noop} /> },
  },
];

export const timeSlotGroupsVisual: DocVisual = {
  variants: {
    layout: "wide",
    lead: "Horas en pastillas, agrupadas por franja. Toca uno.",
    items: [
      { id: "plain", label: "Solo horas", note: "La pastilla es solo la hora.", code: "<TimeSlotGroups groups={franjas} onPick={setHora} />", render: () => <TimeSlotGroups className="w-[340px]" groups={slotGroups({ picked: "09:30" })} onPick={noop} /> },
      { id: "faces", label: "Con barberos", note: "trailing con las caras de quien puede atender.", code: "{ time: \"09:00\", label: \"9:00 a. m.\", trailing: <Caras /> }", render: () => <TimeSlotGroups className="w-[340px]" groups={slotGroups({ faces: true, picked: "09:30" })} onPick={noop} /> },
      { id: "lg", label: "Para el dedo", note: "size=\"lg\" en tablet y kiosco.", code: '<TimeSlotGroups size="lg" … />', render: () => <TimeSlotGroups className="w-[340px]" groups={slotGroups({ picked: "14:00" })} onPick={noop} size="lg" /> },
    ],
  },
  anatomy: {
    lead: "Cada franja con su título y, debajo, sus horas; la elegida lleva check.",
    render: () => (
      <Pinned className="w-[360px] max-w-full" pins={[{ n: 1, at: "-left-6 top-0" }, { n: 2, at: "-left-6 top-8" }, { n: 3, at: "left-[150px] -top-3" }, { n: 4, at: "-right-6 top-8" }]}>
        <TimeSlotGroups groups={slotGroups({ faces: true, picked: "09:30" })} onPick={noop} />
      </Pinned>
    ),
    marks: [
      "El título de la franja (Mañana, Tarde, Noche); una franja vacía no se dibuja.",
      "La pastilla de la hora: un botón con aria-pressed.",
      "La elegida, rellena y con su check.",
      "trailing: algo pequeño a la derecha, como las caras de quien atiende.",
    ],
  },
  sizes: {
    items: [
      { id: "default", label: "default", note: "Celular y web", render: () => <TimeSlotGroups className="w-[260px]" groups={slotGroups().slice(1)} onPick={noop} /> },
      { id: "lg", label: "lg", note: "Tablet y kiosco", render: () => <TimeSlotGroups className="w-[260px]" groups={slotGroups().slice(1)} onPick={noop} size="lg" /> },
    ],
  },
  states: {
    items: [
      { id: "none", label: "Sin elegir", render: () => <TimeSlotGroups className="w-[320px]" groups={slotGroups()} onPick={noop} /> },
      { id: "picked", label: "Elegida", render: () => <TimeSlotGroups className="w-[320px]" groups={slotGroups({ picked: "14:00" })} onPick={noop} /> },
      { id: "taken", label: "Ocupadas", note: "disabled: la hora se ve pero no se toca.", render: () => <TimeSlotGroups className="w-[320px]" groups={slotGroups({ allTaken: true })} onPick={noop} /> },
    ],
  },
  inAction: { lead: "Elegir hora con cualquier barbero: las caras dicen quién está libre a esa hora.", hint: "Toca una hora", render: () => <PickWithBarbers /> },
  keyboard: [
    { key: "Tab", does: "pasa de una hora a la siguiente; las ocupadas se saltan" },
    { key: "Enter / Espacio", does: "elige la hora enfocada" },
  ],
  rules: TIME_SLOT_GROUPS_RULES,
  checks: [
    { id: "aria", title: "La hora con su contexto", detail: "Con caras, ariaLabel dice con quién: las caras van aria-hidden.", code: 'ariaLabel="9:00 a. m. con Mateo o Camilo"' },
    { id: "empty", title: "Sin franjas vacías", detail: "Pasa solo las franjas que tienen horas.", code: "groups.filter((g) => g.options.length)" },
    { id: "selected", title: "Una sola elegida", detail: "selected viene de tu estado; el componente no lo guarda.", code: "selected: option.time === picked" },
    { id: "trailing", title: "trailing corto", detail: "Caras o un icono, nunca texto largo.", code: "trailing={<Caras />}" },
  ],
  history: [
    MOLD_HISTORY,
    { date: "21 oct 2026", title: "Botones planos", body: "Las pastillas siguen el estilo plano de los botones, con estados de color." },
    { date: "15 oct 2026", title: "Pasa al sistema", body: "Las horas por franja de la reserva se vuelven pieza genérica." },
  ],
};

/* ── TimeSlotPicker ────────────────────────────────────────────────────────────────────── */

const WORKING = [{ start: "09:00", end: "13:00" }, { start: "14:00", end: "19:00" }];
const TAKEN = [at(25, 10), at(25, 10, 30), at(25, 15)];
const busy = (date: Date) => !isWorkingAt(WORKING, minutesOfDay(date)) || TAKEN.some((taken) => taken.getTime() === date.getTime());

function SamplePicker(props: Partial<React.ComponentProps<typeof TimeSlotPicker>>) {
  return <TimeSlotPicker value={null} onChange={noop} startDate={DAY} startHour={9} endHour={14} isSlotDisabled={busy} {...props} />;
}

function MiniPicker(props: Partial<React.ComponentProps<typeof TimeSlotPicker>>) {
  return (
    <Mini width={480} scale={0.42}>
      <SamplePicker {...props} />
    </Mini>
  );
}

/** Para «Tamaños»: la caja se encoge con la pieza, así las dos caben en un teléfono sin cortarse. */
function SizedPicker({ size }: Pick<React.ComponentProps<typeof TimeSlotPicker>, "size">) {
  return (
    <Zoomed width={480} scale={0.5}>
      <SamplePicker size={size} />
    </Zoomed>
  );
}

function ClientBooking() {
  const [value, setValue] = React.useState<Date | null>(null);
  const [day, setDay] = React.useState(DAY);
  return (
    <div className="w-full max-w-lg rounded-3xl border border-border/60 bg-surface p-5 shadow-premium">
      <p className="mb-3 text-sm font-semibold text-text-primary">Reserva · Corte clásico con Mateo</p>
      <TimeSlotPicker
        value={value}
        onChange={setValue}
        startDate={DAY}
        startHour={9}
        endHour={19}
        day={day}
        onDayChange={setDay}
        hideUnavailable
        isDayDisabled={(date) => date.getDay() === 0}
        isSlotDisabled={busy}
        emptyDay={<p className="text-sm text-text-muted">Mateo no tiene horas ese día. Prueba con Camilo o entra en la lista de espera.</p>}
      />
      <p key={value?.getTime() ?? 0} className="dos-rise mt-3 text-xs text-text-muted">{value ? value.toLocaleString("es-CO", { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" }) : "Elige día y hora"}</p>
    </div>
  );
}

/** El selector a un tamaño que se lee en el comparador. */
function RulePicker(props: Partial<React.ComponentProps<typeof TimeSlotPicker>>) {
  return (
    <Zoomed width={480} scale={0.62}>
      <TimeSlotPicker value={null} onChange={noop} startDate={DAY} startHour={9} endHour={13} isSlotDisabled={busy} {...props} />
    </Zoomed>
  );
}

const TIME_SLOT_PICKER_RULES: DocRuleCase[] = [
  {
    title: "La jornada, no el día entero",
    bad: { note: "De 6 a 22: filas de horas tachadas antes de llegar a una libre.", render: () => <RulePicker startHour={6} endHour={22} slotMinutes={60} /> },
    good: { note: "startHour y endHour a lo que abre la barbería.", render: () => <RulePicker startHour={9} endHour={13} slotMinutes={60} /> },
  },
  {
    title: "Al cliente, solo lo libre",
    bad: { note: "En la reserva, lo ocupado tachado distrae: el cliente no necesita saber por qué.", render: () => <RulePicker /> },
    good: { note: "hideUnavailable y size=\"lg\": lo que se puede tocar, grande.", render: () => <RulePicker hideUnavailable size="lg" /> },
  },
  {
    title: "Un día vacío se explica",
    bad: { note: "Sin emptyDay, un día sin horas queda en blanco.", render: () => <RulePicker hideUnavailable isSlotDisabled={() => true} /> },
    good: { note: "emptyDay dice por qué y propone otra salida.", render: () => <RulePicker hideUnavailable isSlotDisabled={() => true} emptyDay={<p className="text-sm text-text-muted">Mateo no tiene horas ese día. Prueba con Camilo o entra en la lista de espera.</p>} /> },
  },
];

export const timeSlotPickerVisual: DocVisual = {
  variants: {
    lead: "Días arriba, horas debajo. Lo que cambia es para quién es. Toca uno.",
    items: [
      { id: "desk", label: "Recepción", note: "Lo ocupado se ve tachado: así se entiende por qué no hay hora.", code: "<TimeSlotPicker isSlotDisabled={ocupada} … />", render: () => <MiniPicker value={at(25, 11)} /> },
      { id: "client", label: "Cliente", note: "hideUnavailable y size=\"lg\": solo lo libre y grande para el dedo.", code: '<TimeSlotPicker hideUnavailable size="lg" … />', render: () => <MiniPicker hideUnavailable size="lg" /> },
      { id: "step", label: "Cada 15 min", note: "slotMinutes sigue al catálogo de servicios.", code: "<TimeSlotPicker slotMinutes={15} … />", render: () => <MiniPicker slotMinutes={15} endHour={12} /> },
    ],
  },
  anatomy: {
    lead: "Una semana de días para elegir y, debajo, las horas de ese día por franja.",
    render: () => (
      <Pinned className="w-[440px] max-w-full" pins={[{ n: 1, at: "-left-6 top-2" }, { n: 2, at: "-left-6 top-[88px]" }, { n: 3, at: "-right-6 top-[110px]" }, { n: 4, at: "-right-6 top-[150px]" }]}>
        <TimeSlotPicker value={at(25, 11)} onChange={noop} startDate={DAY} startHour={9} endHour={13} isSlotDisabled={busy} />
      </Pinned>
    ),
    marks: [
      "Los días (radiogroup «Elige el día»); los que no se pueden elegir salen apagados.",
      "El título de cada franja.",
      "Una hora ocupada o fuera de horario: tachada y sin foco.",
      "La elegida, rellena.",
    ],
  },
  sizes: {
    items: [
      { id: "default", label: "default", note: "Recepción y web", render: () => <SizedPicker /> },
      { id: "lg", label: "lg", note: "Tablet y kiosco", render: () => <SizedPicker size="lg" /> },
    ],
  },
  states: {
    items: [
      { id: "empty", label: "Sin elegir", render: () => <MiniPicker /> },
      { id: "picked", label: "Hora elegida", render: () => <MiniPicker value={at(25, 11, 30)} /> },
      { id: "loading", label: "Cargando", note: "loading pone chips de carga mientras llegan las horas del día.", render: () => <MiniPicker loading /> },
      { id: "emptyDay", label: "Día sin horas", note: "Con hideUnavailable, emptyDay dice por qué y qué hacer.", render: () => <MiniPicker hideUnavailable isSlotDisabled={() => true} emptyDay={<p className="text-sm text-text-muted">Mateo no tiene horas ese día. Prueba con Camilo.</p>} /> },
    ],
  },
  inAction: { lead: "La reserva del cliente: solo lo libre, los domingos cerrados y un día sin horas propone otra salida.", hint: "Elige día y hora", render: () => <ClientBooking /> },
  keyboard: [
    { key: "Tab", does: "recorre los días y luego las horas libres" },
    { key: "Enter / Espacio", does: "elige el día o la hora enfocada" },
  ],
  rules: TIME_SLOT_PICKER_RULES,
  checks: [
    { id: "past", title: "Sin horas pasadas", detail: "Apaga lo que ya pasó hoy y lo que cae fuera del horario de quien atiende.", code: "isSlotDisabled={(d) => d < ahora || !trabaja(d)}" },
    { id: "audience", title: "Según quién lo usa", detail: "Cliente: hideUnavailable + lg. Recepción: lo ocupado tachado.", code: 'hideUnavailable size="lg"' },
    { id: "empty", title: "Un día vacío se explica", detail: "emptyDay con el porqué y otra salida (otro barbero, lista de espera).", code: "emptyDay={<SinHoras />}" },
    { id: "loading", title: "Se nota que carga", detail: "loading al pedir la disponibilidad de otro día.", code: "loading={isFetching}" },
    { id: "field", title: "Error del formulario", detail: "Envuélvelo en un Field con error si la hora es obligatoria.", code: '<Field error="Elige una hora">' },
  ],
  history: [
    MOLD_HISTORY,
    { date: "8 oct 2026", title: "Día sin horas", body: "emptyDay propone otros barberos y la lista de espera." },
    { date: "7 oct 2026", title: "Para la reserva online", body: "day/onDayChange, isDayDisabled, hideUnavailable, loading y size lg." },
    { date: "29 sep 2026", title: "Nace TimeSlotPicker", body: "Tira de días y horas por franja para agendar." },
  ],
};

/* ── MonthOccupancyGrid ────────────────────────────────────────────────────────────────── */

function buildMonth(load: number, withMarkers = false): MonthOccupancyDay[] {
  return Array.from({ length: 30 }, (_, index) => {
    const date = at(index + 1);
    const weekday = date.getDay();
    if (weekday === 0) return { date, occupancy: null, count: 0 };
    const occupancy = Math.min(1, Math.max(0.05, (0.4 + 0.25 * Math.sin(index / 2.5) + (weekday === 6 ? 0.3 : 0)) * load));
    const marker = withMarkers && occupancy >= 0.9 ? <ThemaIcon name="bolt" className="size-3 text-warning-text" aria-label="Día pesado" /> : undefined;
    return { date, occupancy, count: Math.round(occupancy * 14), marker };
  });
}

function MiniMonth({ load = 1, selected = DAY as Date | null, markers = false }: { load?: number; selected?: Date | null; markers?: boolean }) {
  return (
    <Mini width={620} scale={0.3}>
      <MonthOccupancyGrid month={DAY} days={buildMonth(load, markers)} selected={selected} today={DAY} />
    </Mini>
  );
}

function PickDayFromMonth() {
  const days = React.useMemo(() => buildMonth(1), []);
  const [selected, setSelected] = React.useState<Date>(DAY);
  const info = days.find((day) => day.date.getDate() === selected.getDate());
  return (
    <div className="w-full max-w-2xl space-y-3">
      <MonthOccupancyGrid month={DAY} days={days} selected={selected} today={DAY} onSelectDay={setSelected} />
      <p key={selected.getDate()} className="dos-rise text-sm text-text-secondary">
        <span className="font-semibold capitalize text-text-primary">{longDay(selected)}</span> · {info?.occupancy == null ? "Mateo no trabaja" : `${Math.round(info.occupancy * 100)} % reservado, ${info.count} citas`}
      </p>
    </div>
  );
}

/** El mes a un tamaño que se lee en el comparador. */
function RuleMonth({ days }: { days: readonly MonthOccupancyDay[] }) {
  return (
    <Zoomed width={620} scale={0.5}>
      <MonthOccupancyGrid month={DAY} days={days} selected={null} today={DAY} />
    </Zoomed>
  );
}

const sundaysAsZero = (): MonthOccupancyDay[] => buildMonth(1).map((day) => (day.occupancy === null ? { ...day, occupancy: 0 } : day));

const MONTH_OCCUPANCY_RULES: DocRuleCase[] = [
  {
    title: "null no es 0",
    bad: { note: "Domingos en 0 %: parecen días libres para agendar.", render: () => <RuleMonth days={sundaysAsZero()} /> },
    good: { note: "occupancy: null y el día se atenúa como «no trabaja».", render: () => <RuleMonth days={buildMonth(1)} /> },
  },
  {
    title: "No es un selector de fecha",
    bad: { note: "Para agendar, el mes de ocupación obliga a leer porcentajes.", render: () => <div className="flex w-[280px] flex-col gap-2"><p className="text-sm font-semibold text-text-primary">Fecha de la cita</p><Zoomed width={560} scale={0.5}><MonthOccupancyGrid month={DAY} days={buildMonth(1)} selected={DAY} today={DAY} /></Zoomed></div> },
    good: { note: "Para elegir un día, DatePicker; el mes de ocupación es para planear.", render: () => <DatePicker className="w-64" label="Fecha de la cita" value={DAY} locale="es-ES" /> },
  },
];

export const monthOccupancyGridVisual: DocVisual = {
  variants: {
    lead: "El mes día por día con cuánto está lleno. Toca uno.",
    items: [
      { id: "normal", label: "Mes normal", note: "Los sábados van más llenos; los domingos no hay jornada.", code: "<MonthOccupancyGrid month={mes} days={dias} />", render: () => <MiniMonth /> },
      { id: "full", label: "Temporada alta", note: "Desde el 80 % el porcentaje avisa en naranja.", code: "occupancy: reservado / jornada", render: () => <MiniMonth load={1.5} /> },
      { id: "markers", label: "Con marcas", note: "marker: una marca pequeña, como «día pesado».", code: "{ date, occupancy, count, marker: <ThemaIcon name=\"bolt\" /> }", render: () => <MiniMonth load={1.3} markers /> },
      { id: "calm", label: "Mes tranquilo", code: "occupancy bajo", render: () => <MiniMonth load={0.5} selected={null} /> },
    ],
  },
  anatomy: {
    lead: "Una rejilla (role=\"grid\") de siete columnas; cada día es un botón con su porcentaje y su barra.",
    render: () => (
      <Pinned className="w-full max-w-xl" pins={[{ n: 1, at: "-left-3 top-1.5" }, { n: 2, at: "-left-3 top-12" }, { n: 3, at: "left-[54%] top-[96px]" }, { n: 4, at: "-right-3 top-12" }]}>
        <MonthOccupancyGrid month={DAY} days={buildMonth(1)} selected={DAY} today={DAY} />
      </Pinned>
    ),
    marks: [
      "Los días de la semana (columnheader).",
      "Cada día: número, porcentaje reservado, barra y número de citas; el de hoy en círculo.",
      "El elegido, con aria-pressed y borde.",
      "Un día sin jornada (occupancy: null) se atenúa y lo dice.",
    ],
  },
  states: {
    items: [
      { id: "selected", label: "Día elegido", render: () => <MiniMonth /> },
      { id: "none", label: "Sin elegir", render: () => <MiniMonth selected={null} /> },
      { id: "off", label: "Sin jornada", note: "Un mes de vacaciones: todo en null, nada en 0 %.", render: () => <Mini width={620} scale={0.3}><MonthOccupancyGrid month={DAY} days={buildMonth(1).map((day) => ({ ...day, occupancy: null, count: 0 }))} today={DAY} /></Mini> },
    ],
  },
  inAction: { lead: "El mes de Mateo: tocar un día dice cuánto tiene y, en la agenda, abre ese día.", hint: "Toca un día", render: () => <PickDayFromMonth /> },
  keyboard: [
    { key: "Tab", does: "pasa de un día al siguiente" },
    { key: "Enter / Espacio", does: "elige el día (onSelectDay)" },
  ],
  rules: MONTH_OCCUPANCY_RULES,
  checks: [
    { id: "ratio", title: "Sobre la jornada", detail: "Minutos reservados sobre minutos de jornada, no sobre 24 horas.", code: "occupancy: reservado / jornada" },
    { id: "null", title: "null no es 0", detail: "Un día sin jornada va en null; 0 % se lee como «libre».", code: "occupancy: null" },
    { id: "color", title: "No solo color", detail: "El porcentaje va escrito; el naranja lo refuerza.", code: "82 %" },
    { id: "today", title: "today inyectable", detail: "Fíjalo en doc y pruebas.", code: "today={new Date(2026, 8, 25)}" },
    { id: "open", title: "Abrir el día", detail: "Al tocar, pasa a la vista Día en esa fecha.", code: "onSelectDay={(d) => abrirDia(d)}" },
  ],
  history: [
    { date: "29 dic 2026", title: "Llena la pantalla y cuenta lo filtrado", body: "`fill` reparte el alto entre las semanas y `edgeToEdge` quita la caja. Solo salen las semanas que tocan el mes. Con `figure`, cada día dice cuántas citas cumplen un filtro en lugar del porcentaje. En una celda estrecha los datos van en una ficha separada de las líneas, más intensa cuanto más lleno está el día." },
    { date: "28 dic 2026", title: "Días en alerta", body: "`alert` pone el porcentaje en rojo con su icono cuando el día pide atención; lo decide quien trae los datos." },
    MOLD_HISTORY,
    { date: "23 dic 2026", title: "Cabe a 320 px", body: "En una celda estrecha quedan el día y cuánto está lleno. Las citas van en el panel del día y en el nombre del botón." },
    { date: "18 dic 2026", title: "Cabe en un teléfono", body: "Por debajo de 480 px de ancho la celda aprovecha todo su espacio y centra las cifras: «No trabaja» ya no se sale del borde." },
    { date: "19 oct 2026", title: "Marcas por día", body: "marker para «día pesado» o «día suave» según el historial." },
    { date: "29 sep 2026", title: "Nace MonthOccupancyGrid", body: "La ocupación del mes de un barbero, día por día." },
  ],
};

/* ── ResourceDayGrid ───────────────────────────────────────────────────────────────────── */

function MiniGrid(props: Partial<React.ComponentProps<typeof ResourceDayGrid>>) {
  return (
    <Mini width={760} scale={0.3}>
      <ResourceDayGrid date={DAY} resources={BARBERS} events={EVENTS} now={NOW} startHour={9} endHour={14} height="26rem" {...props} />
    </Mini>
  );
}

const WEEK: readonly ScheduleResource[] = Array.from({ length: 5 }, (_, index) => ({ id: `d${index}`, name: at(21 + index).toLocaleDateString("es", { weekday: "long", day: "numeric" }), date: at(21 + index), workingHours: [{ start: "09:00", end: "19:00" }] }));
const WEEK_EVENTS: readonly ScheduleEvent[] = [
  { id: "w1", resourceId: "d0", start: at(21, 9), end: at(21, 9, 45), title: "Santiago Pérez", subtitle: "Corte clásico" },
  { id: "w2", resourceId: "d2", start: at(23, 10), end: at(23, 11), title: "Julián Torres", subtitle: "Corte + barba" },
  { id: "w3", resourceId: "d4", start: at(25, 11, 30), end: at(25, 12, 15), title: "Andrés Gómez", subtitle: "Fade" },
];

function DragWithRules() {
  const [events, setEvents] = React.useState<readonly ScheduleEvent[]>(EVENTS);
  const [last, setLast] = React.useState("Arrastra una cita a otro barbero u otra hora");
  return (
    <div className="w-full space-y-3">
      <ResourceDayGrid
        date={DAY}
        resources={BARBERS.slice(0, 3)}
        events={events}
        now={NOW}
        startHour={9}
        endHour={15}
        height="26rem"
        onEventClick={(event) => setLast(`Abrir: ${event.title}`)}
        onSlotClick={(slot) => setLast(`Nueva cita · ${slot.resourceId} a las ${slot.start.toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" })}${slot.isWorking ? "" : " (fuera de horario)"}`)}
        validateDrop={(event, drop) => {
          const clash = findConflicts(events, drop.resourceId, drop.start, drop.end, event.id)[0];
          return clash ? `Se pisa con ${clash.title}` : null;
        }}
        onDropRejected={(_event, _drop, reason) => setLast(`No se movió: ${reason}`)}
        onEventMove={(event, drop) => {
          setEvents((current) => current.map((item) => (item.id === event.id ? { ...item, resourceId: drop.resourceId, start: drop.start, end: drop.end } : item)));
          setLast(`Movida: ${event.title}`);
        }}
      />
      <p key={last} className="dos-rise font-mono text-[11px] text-text-muted">{last}</p>
    </div>
  );
}

/** La rejilla a un tamaño que se lee en el comparador. */
function RuleGrid(props: Partial<React.ComponentProps<typeof ResourceDayGrid>>) {
  return (
    <Zoomed width={560} scale={0.55}>
      <ResourceDayGrid date={DAY} resources={BARBERS.slice(0, 2)} events={EVENTS} now={NOW} startHour={9} endHour={12} height="18rem" {...props} />
    </Zoomed>
  );
}

const BARE_EVENTS: readonly ScheduleEvent[] = EVENTS.map((event) => ({ ...event, subtitle: undefined, status: undefined, action: undefined, badge: undefined }));

const RESOURCE_DAY_GRID_RULES: DocRuleCase[] = [
  {
    title: "Nadie desaparece",
    bad: { note: "Sebastián no trabaja y no sale: recepción lo busca y cree que es un error.", render: () => <RuleGrid resources={BARBERS.slice(0, 2)} /> },
    good: { note: "Su columna sale sombreada y dice «No trabaja».", render: () => <RuleGrid resources={[BARBERS[0], BARBERS[1], BARBERS[3]]} /> },
  },
  {
    title: "El estado va escrito",
    bad: { note: "Solo color: ¿la naranja está por cobrar o llegó tarde?", render: () => <RuleGrid events={BARE_EVENTS} /> },
    good: { note: "status con label, servicio y la acción siguiente.", render: () => <RuleGrid /> },
  },
];

export const resourceDayGridVisual: DocVisual = {
  variants: {
    lead: "Un día por horas con una columna por recurso. Toca uno.",
    items: [
      { id: "team", label: "Día del equipo", note: "Una columna por barbero, con su horario sombreado.", code: "<ResourceDayGrid date={dia} resources={barberos} events={citas} />", render: () => <MiniGrid /> },
      { id: "week", label: "Semana de uno", note: "Con resource.date, cada columna es un día de la misma persona.", code: "resources={dias.map((d) => ({ id, name, date: d }))}", render: () => <MiniGrid resources={WEEK} events={WEEK_EVENTS} /> },
      { id: "proposal", label: "Con propuesta", note: "ghost: una cita sugerida translúcida; tocarla la acepta.", code: "{ …cita, ghost: true, note: \"…\" }", render: () => <MiniGrid events={[...EVENTS, PROPOSAL]} /> },
      { id: "compact", label: "Compacta", note: "slotHeight={SCHEDULE_DENSITIES.compact}: más horas a la vista.", code: "slotHeight={SCHEDULE_DENSITIES.compact}", render: () => <MiniGrid slotHeight={SCHEDULE_DENSITIES.compact} endHour={17} /> },
    ],
  },
  anatomy: {
    lead: "Cabecera por recurso, la regla de horas a la izquierda y las tarjetas en su franja.",
    render: () => (
      <Pinned className="w-full max-w-2xl" pins={[{ n: 1, at: "left-[22%] -top-3" }, { n: 2, at: "-left-3 top-24" }, { n: 3, at: "left-[30%] top-32" }, { n: 4, at: "-right-3 top-[150px]" }, { n: 5, at: "right-[20%] top-24" }]}>
        <ResourceDayGrid date={DAY} resources={BARBERS.slice(0, 3)} events={EVENTS} now={NOW} startHour={9} endHour={13} height="20rem" />
      </Pinned>
    ),
    marks: [
      "La cabecera del recurso: nombre, subtítulo, barra de ocupación y, si hay, su aviso.",
      "La regla de horas; cada franja mide slotMinutes.",
      "La tarjeta de la cita: cliente, servicio, estado y su acción siguiente.",
      "La línea roja del ahora; lo que ya pasó se atenúa.",
      "Fuera de horario, la franja va sombreada; un bloque (kind: \"block\") va tachado.",
    ],
  },
  sizes: {
    lead: "La densidad es slotHeight: el alto de cada franja.",
    items: [
      { id: "compact", label: "compact", note: "40 px", render: () => <Mini width={520} scale={0.3}><ResourceDayGrid date={DAY} resources={BARBERS.slice(0, 2)} events={EVENTS} now={NOW} startHour={9} endHour={12} height="12rem" slotHeight={SCHEDULE_DENSITIES.compact} /></Mini> },
      { id: "normal", label: "normal", note: "56 px", render: () => <Mini width={520} scale={0.3}><ResourceDayGrid date={DAY} resources={BARBERS.slice(0, 2)} events={EVENTS} now={NOW} startHour={9} endHour={12} height="16rem" slotHeight={SCHEDULE_DENSITIES.normal} /></Mini> },
      { id: "wide", label: "wide", note: "72 px", render: () => <Mini width={520} scale={0.3}><ResourceDayGrid date={DAY} resources={BARBERS.slice(0, 2)} events={EVENTS} now={NOW} startHour={9} endHour={12} height="20rem" slotHeight={SCHEDULE_DENSITIES.wide} /></Mini> },
    ],
  },
  states: {
    items: [
      { id: "day", label: "Día normal", render: () => <MiniGrid /> },
      { id: "alert", label: "Con aviso", note: "resource.alert: un chip bajo el nombre (un hueco con gente esperando).", render: () => <MiniGrid resources={BARBERS.map((barber) => (barber.id === "camilo" ? { ...barber, alert: { label: "Hueco 11:00 · 2 en espera", tone: "warning" } } : barber))} /> },
      { id: "nobody", label: "Nadie trabaja", note: "La columna se sombrea entera y lo dice.", render: () => <MiniGrid resources={[BARBERS[3]]} events={[]} /> },
    ],
  },
  inAction: { lead: "Reacomodar la mañana: arrastrar una cita a otro barbero; si se pisa con otra, no se mueve y lo dice.", hint: "Arrastra una cita o toca un hueco", render: () => <DragWithRules /> },
  keyboard: [
    { key: "Tab", does: "recorre las cabeceras y las tarjetas que se pueden abrir" },
    { key: "Enter / Espacio", does: "abre la tarjeta enfocada (onEventClick) o el menú del recurso" },
    { key: "← →", does: "en el asa de una cabecera (onColumnResize), ensancha o estrecha la columna; con Mayús, de 64 en 64" },
    { key: "Escape", does: "suelta el asa sin cambiar el ancho" },
  ],
  rules: RESOURCE_DAY_GRID_RULES,
  checks: [
    { id: "now", title: "now fijo en doc y pruebas", detail: "En producto déjalo vacío para que siga al reloj.", code: "now={new Date(2026, 8, 25, 11, 20)}" },
    { id: "drag", title: "Arrastrar tiene alternativa", detail: "Mover con el ratón no llega al teclado: ofrece «Reagendar» en el panel de la cita.", code: "eventActions={(e) => [{ id: \"move\", label: \"Reagendar\" }]}" },
    { id: "validate", title: "El destino se valida", detail: "validateDrop devuelve el motivo y se enseña mientras se arrastra.", code: "validateDrop={(e, d) => choque ? `Se pisa con ${choque.title}` : null}" },
    { id: "server", title: "El servidor decide", detail: "Acepta el drop en el servidor y revierte si dice que no.", code: "onEventMove={(e, d) => mutate(d, { onError: revertir })}" },
    { id: "status", title: "El estado va escrito", detail: "status con label: el tono de la tarjeta no basta.", code: 'status: { label: "Por cobrar", tone: "warning" }' },
    { id: "hidden", title: "Nadie desaparece", detail: "Muestra sombreado a quien no trabaja en vez de ocultarlo.", code: "workingHours: []" },
  ],
  history: [
    { date: "30 dic 2026", title: "Un color propio", body: "El `color` de una cita o de un tramo admite `#RRGGBB`, además del índice de la paleta. Así se pinta el color que se le puso a cada servicio." },
    { date: "29 dic 2026", title: "Todo, también con el dedo", body: "Dejar pulsada una tarjeta abre las acciones del clic derecho, con «Cambiar duración» para sacar las asas; las cobradas también las abren. En la app se mueven los bloqueos, se pasa de columna arrastrando de lado, se estira con `onEventResize`, la agenda corre sola en los bordes, `resourceActions` da acciones a cada persona y `offHours` deja agendar fuera de la jornada." },
    { date: "29 dic 2026", title: "Todo el equipo en el teléfono", body: "`minColumnWidth` angosta las columnas para ver a más de una persona y recorrerlas de lado. En la app, `sideBySide` hace lo mismo y `presets` suma «Trabajando» y «Todo el equipo» a la tira." },
    { date: "28 dic 2026", title: "La cabecera se toca", body: "`onResourceClick` abre lo que representa una columna sin menú: en la semana de una persona, ese día." },
    { date: "28 dic 2026", title: "Recibe lo que viene de fuera", body: "Con `useScheduleCarry` se lleva a alguien de una lista hasta un hueco (`onEventDropIn`, `dropInRef`); y la zona de fuera se marca con `data-schedule-over` mientras se le lleva una tarjeta encima." },
    { date: "28 dic 2026", title: "De a 15 minutos y con el dedo", body: "Las tarjetas se mueven y se estiran de a 15 minutos (`dragMinutes`), también desde arriba y con el dedo. Los bloqueos se arrastran igual, `onEventDropOut` avisa si se sueltan fuera y hay marcas para quien no eligió barbero, la actitud y el bloqueo." },
    MOLD_HISTORY,
    { date: "23 dic 2026", title: "De borde a borde en el teléfono", body: "edgeToEdge quita la caja, estrecha la columna de horas y deja el alto del botón redondo. En la app, deslizar pasa de día (onDayStep) y la persona se elige en la tira. Con la letra del sistema más grande, la franja crece con ella." },
    { date: "24 dic 2026", title: "El puntero de siempre", body: "En un espacio libre sale la mano del sistema: las tijeras se retiran.", breaking: "`intent` y la clase `cursor-book` ya no existen: quítalos." },
    { date: "18 dic 2026", title: "El puntero avisa", body: "Tijeras en el espacio libre, mano abierta solo en lo que se mueve, prohibido donde no cabe; una propuesta que abre cita lleva las tijeras con `intent`." },
    { date: "22 oct 2026", title: "Semana de un barbero", body: "resource.date: cada columna un día; se arrastra y estira igual." },
    { date: "20 oct 2026", title: "La última columna se estira", body: "Cuando todas las columnas tienen ancho fijo, la última ocupa lo que sobra." },
    { date: "29 sep 2026", title: "Nace ResourceDayGrid", body: "La rejilla del día con una columna por barbero." },
  ],
};
